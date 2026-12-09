/**
 * SS6 개발자 레퍼런스: 태그 기반 탐색(F-61), 비슷한 게임(F-62), 키워드 추천(F-63), 레퍼런스 보드(F-64).
 */
import type { Db } from "@/lib/db";
import { badRequest, forbidden, notFound } from "@/lib/errors";
import { shareCode } from "@/lib/util";
import { CatalogService, type Game } from "@/modules/catalog/service";
import { ALL_TAGS } from "@/modules/catalog/tags";
import { keywordsToTags } from "./keywords";

export interface TagSearchResult { games: Game[]; relax: { without: string; count: number }[] }
export interface SimilarGame { game: Game; shared: string[]; score: number }
export interface Board { id: number; userId: number; owner: string; name: string; shareCode: string; items: { game: Game; memo: string }[] }

export function filterByTags(games: Game[], tags: string[]): Game[] {
  return games.filter((g) => tags.every((t) => g.tags.includes(t)));
}

/** 결과가 없으면 태그를 하나씩 빼 본 결과 수를 제안(F-61 A1) */
export function tagSearch(games: Game[], tags: string[]): TagSearchResult {
  const valid = tags.filter((t) => ALL_TAGS.includes(t));
  const found = filterByTags(games, valid);
  const relax = found.length === 0 && valid.length > 1
    ? valid.map((t) => ({ without: t, count: filterByTags(games, valid.filter((x) => x !== t)).length })).filter((r) => r.count > 0)
    : [];
  return { games: found, relax };
}

/** 태그 Jaccard 유사도 순(F-62) */
export function similarGames(base: Game, games: Game[], limit = 10): SimilarGame[] {
  return games
    .filter((g) => g.id !== base.id)
    .map((g) => {
      const shared = g.tags.filter((t) => base.tags.includes(t));
      const union = new Set([...g.tags, ...base.tags]).size;
      return { game: g, shared, score: shared.length / union };
    })
    .filter((s) => s.shared.length > 0)
    .sort((a, b) => b.score - a.score || b.game.popularity - a.game.popularity)
    .slice(0, limit);
}

/** 키워드 태그와 많이 겹치는 순(F-63) */
export function rankByTags(games: Game[], tags: string[], limit = 10): { game: Game; matched: string[] }[] {
  return games
    .map((g) => ({ game: g, matched: tags.filter((t) => g.tags.includes(t)) }))
    .filter((x) => x.matched.length > 0)
    .sort((a, b) => b.matched.length - a.matched.length || b.game.popularity - a.game.popularity)
    .slice(0, limit);
}

export class ReferenceService {
  private catalog: CatalogService;
  constructor(private db: Db) {
    this.catalog = new CatalogService(db);
  }

  async search(tags: string[]) {
    return tagSearch(await this.catalog.listAll(), tags);
  }

  async similar(gameId: number) {
    const base = await this.catalog.get(gameId);
    return { base, similar: similarGames(base, await this.catalog.listAll()) };
  }

  async fromKeywords(text: string) {
    const tags = keywordsToTags(text ?? "");
    if (tags.length === 0) return { tags, results: [], hint: "인식된 태그가 없어요. 태그를 직접 골라 주세요." };
    return { tags, results: rankByTags(await this.catalog.listAll(), tags), hint: null };
  }

  private async loadBoard(where: string, param: unknown): Promise<Board | null> {
    const [b] = await this.db.query<{ id: number; user_id: number; nickname: string; name: string; share_code: string }>(
      `SELECT b.*, u.nickname FROM ref_boards b JOIN users u ON u.id = b.user_id WHERE ${where}`, [param]);
    if (!b) return null;
    const items = await this.db.query<{ game_id: number; memo: string }>(
      "SELECT game_id, memo FROM ref_items WHERE board_id=$1 ORDER BY created_at", [b.id]);
    const games = await this.catalog.getMany(items.map((i) => Number(i.game_id)));
    return {
      id: Number(b.id), userId: Number(b.user_id), owner: b.nickname, name: b.name, shareCode: b.share_code,
      items: items.map((i) => ({ memo: i.memo, game: games.find((g) => g.id === Number(i.game_id))! })),
    };
  }

  async boards(userId: number): Promise<Board[]> {
    const rows = await this.db.query<{ id: number }>("SELECT id FROM ref_boards WHERE user_id=$1 ORDER BY id", [userId]);
    const out: Board[] = [];
    for (const r of rows) out.push((await this.loadBoard("b.id = $1", r.id))!);
    return out;
  }

  async createBoard(userId: number, name: string): Promise<Board> {
    const n = (name ?? "").trim();
    if (n.length < 1 || n.length > 30) throw badRequest("INVALID_NAME", "보드 이름은 1~30자입니다.");
    const [r] = await this.db.query<{ id: number }>(
      "INSERT INTO ref_boards (user_id, name, share_code) VALUES ($1,$2,$3) RETURNING id", [userId, n, shareCode()]);
    return (await this.loadBoard("b.id = $1", r.id))!;
  }

  /** 공유 링크로 보기(링크를 가진 사람만 접근, NFR-03) */
  async byCode(code: string): Promise<Board> {
    const b = await this.loadBoard("b.share_code = $1", code);
    if (!b) throw notFound("보드를 찾을 수 없습니다.");
    return b;
  }

  private async own(userId: number, code: string): Promise<Board> {
    const b = await this.byCode(code);
    if (b.userId !== userId) throw forbidden("보드 주인만 수정할 수 있습니다.");
    return b;
  }

  async addItem(userId: number, code: string, gameId: number, memo: string): Promise<Board> {
    const b = await this.own(userId, code);
    await this.catalog.get(gameId);
    await this.db.query(
      `INSERT INTO ref_items (board_id, game_id, memo) VALUES ($1,$2,$3)
       ON CONFLICT (board_id, game_id) DO UPDATE SET memo = EXCLUDED.memo`, [b.id, gameId, (memo ?? "").slice(0, 100)]);
    return this.byCode(code);
  }

  async removeItem(userId: number, code: string, gameId: number): Promise<Board> {
    const b = await this.own(userId, code);
    await this.db.query("DELETE FROM ref_items WHERE board_id=$1 AND game_id=$2", [b.id, gameId]);
    return this.byCode(code);
  }

  async deleteBoard(userId: number, code: string): Promise<void> {
    const b = await this.own(userId, code);
    await this.db.query("DELETE FROM ref_boards WHERE id=$1", [b.id]);
  }
}
