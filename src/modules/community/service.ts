/**
 * SS4 리뷰·커뮤니티: 리뷰 작성·수정·삭제(F-41), 스포일러(F-42), 리뷰 피드(F-43), 좋아요(F-44).
 * 리뷰는 작성자만 수정·삭제할 수 있다(NFR-03).
 */
import type { Db } from "@/lib/db";
import { badRequest, conflict, forbidden, notFound } from "@/lib/errors";
import { CatalogService } from "@/modules/catalog/service";

export interface Review {
  id: number; userId: number; nickname: string; gameId: number; gameTitle: string; gameTitleKo: string;
  score: number; oneLiner: string; body: string; playHours: number; spoiler: boolean;
  likes: number; likedByMe: boolean; createdAt: string;
}

export interface ReviewInput { gameId?: number; score?: number; oneLiner?: string; body?: string; playHours?: number; spoiler?: boolean }

export function validateReview(i: ReviewInput) {
  const score = Number(i.score);
  if (!Number.isInteger(score) || score < 1 || score > 5) throw badRequest("INVALID_SCORE", "별점은 1~5점입니다.");
  const oneLiner = (i.oneLiner ?? "").trim();
  if (oneLiner.length < 2 || oneLiner.length > 60) throw badRequest("INVALID_ONELINER", "한줄평은 2~60자입니다.");
  const body = (i.body ?? "").trim();
  if (body.length > 2000) throw badRequest("BODY_TOO_LONG", "본문은 2000자 이내입니다.");
  const playHours = Math.max(0, Math.min(9999, Math.floor(Number(i.playHours ?? 0)) || 0));
  return { score, oneLiner, body, playHours, spoiler: Boolean(i.spoiler) };
}

const SELECT = `
  SELECT r.*, u.nickname, g.title AS game_title, g.title_ko AS game_title_ko,
    (SELECT COUNT(*)::int FROM review_likes l WHERE l.review_id = r.id) AS likes,
    EXISTS (SELECT 1 FROM review_likes l WHERE l.review_id = r.id AND l.user_id = $1) AS liked_by_me
  FROM reviews r JOIN users u ON u.id = r.user_id JOIN games g ON g.id = r.game_id`;

interface Row {
  id: number; user_id: number; nickname: string; game_id: number; game_title: string; game_title_ko: string;
  score: number; one_liner: string; body: string; play_hours: number; spoiler: boolean; likes: number; liked_by_me: boolean; created_at: Date | string;
}

const toReview = (r: Row): Review => ({
  id: Number(r.id), userId: Number(r.user_id), nickname: r.nickname, gameId: Number(r.game_id), gameTitle: r.game_title,
  gameTitleKo: r.game_title_ko, score: Number(r.score), oneLiner: r.one_liner, body: r.body, playHours: Number(r.play_hours),
  spoiler: r.spoiler, likes: Number(r.likes), likedByMe: r.liked_by_me, createdAt: new Date(r.created_at).toISOString(),
});

export class CommunityService {
  private catalog: CatalogService;
  constructor(private db: Db) {
    this.catalog = new CatalogService(db);
  }

  async get(id: number, viewerId = 0): Promise<Review> {
    const [r] = await this.db.query<Row>(`${SELECT} WHERE r.id = $2`, [viewerId, id]);
    if (!r) throw notFound("리뷰를 찾을 수 없습니다.");
    return toReview(r);
  }

  async create(userId: number, input: ReviewInput): Promise<Review> {
    const gameId = Number(input.gameId);
    await this.catalog.get(gameId);
    const v = validateReview(input);
    const dup = await this.db.query<{ id: number }>("SELECT id FROM reviews WHERE user_id=$1 AND game_id=$2", [userId, gameId]);
    if (dup.length) throw conflict("ALREADY_REVIEWED", `이미 리뷰를 썼어요. 수정해 주세요.#${dup[0].id}`);
    const [row] = await this.db.query<{ id: number }>(
      `INSERT INTO reviews (user_id, game_id, score, one_liner, body, play_hours, spoiler)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id`, [userId, gameId, v.score, v.oneLiner, v.body, v.playHours, v.spoiler]);
    return this.get(Number(row.id), userId);
  }

  private async own(userId: number, id: number) {
    const r = await this.get(id, userId);
    if (r.userId !== userId) throw forbidden("작성자만 수정·삭제할 수 있습니다.");
    return r;
  }

  async update(userId: number, id: number, input: ReviewInput): Promise<Review> {
    const cur = await this.own(userId, id);
    const v = validateReview({ ...cur, ...input });
    await this.db.query(
      "UPDATE reviews SET score=$2, one_liner=$3, body=$4, play_hours=$5, spoiler=$6, updated_at=now() WHERE id=$1",
      [id, v.score, v.oneLiner, v.body, v.playHours, v.spoiler]);
    return this.get(id, userId);
  }

  async remove(userId: number, id: number): Promise<void> {
    await this.own(userId, id);
    await this.db.query("DELETE FROM reviews WHERE id=$1", [id]);
  }

  async feed(opts: { tab?: "latest" | "popular"; gameId?: number; userId?: number; viewerId?: number; limit?: number; offset?: number }): Promise<Review[]> {
    const where: string[] = [];
    const params: unknown[] = [opts.viewerId ?? 0];
    if (opts.gameId) { params.push(opts.gameId); where.push(`r.game_id = $${params.length}`); }
    if (opts.userId) { params.push(opts.userId); where.push(`r.user_id = $${params.length}`); }
    params.push(Math.min(opts.limit ?? 20, 50), opts.offset ?? 0);
    const order = opts.tab === "popular" ? "likes DESC, r.created_at DESC" : "r.created_at DESC, r.id DESC";
    const rows = await this.db.query<Row>(
      `${SELECT} ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY ${order} LIMIT $${params.length - 1} OFFSET $${params.length}`, params);
    return rows.map(toReview);
  }

  async toggleLike(userId: number, reviewId: number): Promise<{ liked: boolean; likes: number }> {
    await this.get(reviewId);
    const del = await this.db.query("DELETE FROM review_likes WHERE review_id=$1 AND user_id=$2 RETURNING 1", [reviewId, userId]);
    if (del.length === 0) await this.db.query("INSERT INTO review_likes (review_id, user_id) VALUES ($1,$2)", [reviewId, userId]);
    const r = await this.get(reviewId, userId);
    return { liked: r.likedByMe, likes: r.likes };
  }
}
