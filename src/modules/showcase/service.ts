/**
 * SS5 인생작 전시대: 인생작 등록(F-51, 최대 5개), 꾸미기(F-52), 공개·공유(F-53), 둘러보기(F-54).
 * 수정은 본인 전시대만 가능하고(NFR-03), 공유 링크는 추측하기 어려운 코드로 만든다.
 */
import type { Db } from "@/lib/db";
import { badRequest, notFound } from "@/lib/errors";
import { shareCode } from "@/lib/util";
import { CatalogService, type Game } from "@/modules/catalog/service";

export const MAX_SLOTS = 5;
export const MAX_STORY = 50;
export const THEMES = ["night", "neon", "sunset", "forest"] as const;

export interface ShowcaseItem { slot: number; game: Game; story: string }
export interface Showcase {
  id: number; userId: number; nickname: string; title: string; theme: string; isPublic: boolean;
  shareCode: string; items: ShowcaseItem[]; likes: number;
}

interface Row { id: number; user_id: number; nickname: string; title: string; theme: string; is_public: boolean; share_code: string; likes: number }

/** 빈 슬롯 찾기. 가득 찼으면 null(F-51 A1: 교체할 슬롯을 고르게 함) */
export function firstEmptySlot(used: number[]): number | null {
  for (let s = 1; s <= MAX_SLOTS; s++) if (!used.includes(s)) return s;
  return null;
}

export class ShowcaseService {
  private catalog: CatalogService;
  constructor(private db: Db) {
    this.catalog = new CatalogService(db);
  }

  private async load(where: string, param: unknown): Promise<Showcase | null> {
    const [r] = await this.db.query<Row>(
      `SELECT s.*, u.nickname, (SELECT COUNT(*)::int FROM showcase_likes l WHERE l.showcase_id = s.id) AS likes
       FROM showcases s JOIN users u ON u.id = s.user_id WHERE ${where}`, [param]);
    if (!r) return null;
    const items = await this.db.query<{ slot: number; game_id: number; story: string }>(
      "SELECT slot, game_id, story FROM showcase_items WHERE showcase_id = $1 ORDER BY slot", [r.id]);
    const games = await this.catalog.getMany(items.map((i) => Number(i.game_id)));
    return {
      id: Number(r.id), userId: Number(r.user_id), nickname: r.nickname, title: r.title, theme: r.theme,
      isPublic: r.is_public, shareCode: r.share_code, likes: Number(r.likes),
      items: items.map((i) => ({ slot: Number(i.slot), story: i.story, game: games.find((g) => g.id === Number(i.game_id))! })),
    };
  }

  /** 내 전시대(없으면 만든다) */
  async mine(userId: number): Promise<Showcase> {
    const found = await this.load("s.user_id = $1", userId);
    if (found) return found;
    const [u] = await this.db.query<{ nickname: string }>("SELECT nickname FROM users WHERE id = $1", [userId]);
    if (!u) throw notFound("사용자를 찾을 수 없습니다.");
    await this.db.query(
      "INSERT INTO showcases (user_id, title, share_code) VALUES ($1,$2,$3) ON CONFLICT (user_id) DO NOTHING",
      [userId, `${u.nickname}의 인생작`, shareCode()]);
    return (await this.load("s.user_id = $1", userId))!;
  }

  /** 링크로 보기: 비공개여도 공유 코드를 가진 사람은 볼 수 있다 */
  async byCode(code: string): Promise<Showcase> {
    const s = await this.load("s.share_code = $1", code);
    if (!s) throw notFound("전시대를 찾을 수 없습니다.");
    return s;
  }

  async lifeGameIds(userId: number): Promise<number[]> {
    const rows = await this.db.query<{ game_id: number }>(
      "SELECT i.game_id FROM showcase_items i JOIN showcases s ON s.id = i.showcase_id WHERE s.user_id = $1", [userId]);
    return rows.map((r) => Number(r.game_id));
  }

  async putItem(userId: number, input: { slot?: number; gameId: number; story?: string }): Promise<Showcase> {
    const s = await this.mine(userId);
    await this.catalog.get(input.gameId);
    const story = (input.story ?? "").trim();
    if (story.length > MAX_STORY) throw badRequest("STORY_TOO_LONG", `사연은 ${MAX_STORY}자 이내로 적어 주세요.`);
    const existing = s.items.find((i) => i.game.id === input.gameId);
    let slot = input.slot ?? existing?.slot ?? firstEmptySlot(s.items.map((i) => i.slot));
    if (slot === null) throw badRequest("SHOWCASE_FULL", "전시대가 가득 찼어요. 교체할 슬롯을 골라 주세요.");
    if (slot < 1 || slot > MAX_SLOTS) throw badRequest("INVALID_SLOT", "슬롯은 1~5번입니다.");
    if (existing && existing.slot !== slot) {
      await this.db.query("DELETE FROM showcase_items WHERE showcase_id = $1 AND slot = $2", [s.id, existing.slot]);
    }
    await this.db.query(
      `INSERT INTO showcase_items (showcase_id, slot, game_id, story) VALUES ($1,$2,$3,$4)
       ON CONFLICT (showcase_id, slot) DO UPDATE SET game_id = EXCLUDED.game_id, story = EXCLUDED.story`,
      [s.id, slot, input.gameId, story]);
    return this.mine(userId);
  }

  async removeItem(userId: number, slot: number): Promise<Showcase> {
    const s = await this.mine(userId);
    await this.db.query("DELETE FROM showcase_items WHERE showcase_id = $1 AND slot = $2", [s.id, slot]);
    return this.mine(userId);
  }

  /** 순서 바꾸기(F-52): 이웃 슬롯과 자리 교환 */
  async move(userId: number, slot: number, dir: -1 | 1): Promise<Showcase> {
    const s = await this.mine(userId);
    const target = slot + dir;
    if (target < 1 || target > MAX_SLOTS) return s;
    const a = s.items.find((i) => i.slot === slot);
    if (!a) throw badRequest("EMPTY_SLOT", "빈 슬롯은 옮길 수 없습니다.");
    const b = s.items.find((i) => i.slot === target);
    await this.db.query("DELETE FROM showcase_items WHERE showcase_id = $1 AND slot IN ($2, $3)", [s.id, slot, target]);
    await this.db.query("INSERT INTO showcase_items (showcase_id, slot, game_id, story) VALUES ($1,$2,$3,$4)", [s.id, target, a.game.id, a.story]);
    if (b) await this.db.query("INSERT INTO showcase_items (showcase_id, slot, game_id, story) VALUES ($1,$2,$3,$4)", [s.id, slot, b.game.id, b.story]);
    return this.mine(userId);
  }

  async update(userId: number, patch: { title?: string; theme?: string; isPublic?: boolean }): Promise<Showcase> {
    const s = await this.mine(userId);
    const title = (patch.title ?? s.title).trim().slice(0, 30) || s.title;
    const theme = patch.theme ?? s.theme;
    if (!(THEMES as readonly string[]).includes(theme)) throw badRequest("INVALID_THEME", "테마 값이 올바르지 않습니다.");
    await this.db.query("UPDATE showcases SET title=$2, theme=$3, is_public=$4 WHERE id=$1",
      [s.id, title, theme, patch.isPublic ?? s.isPublic]);
    return this.mine(userId);
  }

  async toggleLike(userId: number, code: string): Promise<{ liked: boolean; likes: number }> {
    const s = await this.byCode(code);
    const del = await this.db.query("DELETE FROM showcase_likes WHERE showcase_id=$1 AND user_id=$2 RETURNING 1", [s.id, userId]);
    if (del.length === 0) await this.db.query("INSERT INTO showcase_likes (showcase_id, user_id) VALUES ($1,$2)", [s.id, userId]);
    const [c] = await this.db.query<{ n: number }>("SELECT COUNT(*)::int AS n FROM showcase_likes WHERE showcase_id=$1", [s.id]);
    return { liked: del.length === 0, likes: Number(c.n) };
  }

  /** 공개 전시대 목록(F-54). 비공개는 절대 포함하지 않는다. */
  async listPublic(limit = 30): Promise<Showcase[]> {
    const rows = await this.db.query<{ user_id: number }>(
      `SELECT s.user_id FROM showcases s
       WHERE s.is_public AND EXISTS (SELECT 1 FROM showcase_items i WHERE i.showcase_id = s.id)
       ORDER BY (SELECT COUNT(*) FROM showcase_likes l WHERE l.showcase_id = s.id) DESC, s.id DESC LIMIT $1`, [limit]);
    const out: Showcase[] = [];
    for (const r of rows) out.push((await this.load("s.user_id = $1", r.user_id))!);
    return out;
  }
}
