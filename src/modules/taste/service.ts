/**
 * SS3 취향 분석·추천 서비스: 성향 테스트(F-31), 게임 평가(F-32), 플레이 DNA(F-33), 추천(F-34), 피드백(F-35).
 * 게임 정보는 SS2(CatalogService), 인생작 목록은 SS5(ShowcaseService)의 조회 기능만 사용한다.
 */
import type { Db } from "@/lib/db";
import { badRequest } from "@/lib/errors";
import { type AxisScores } from "@/modules/catalog/axes";
import { CatalogService, type Game } from "@/modules/catalog/service";
import { ShowcaseService } from "@/modules/showcase/service";
import { computeDna, typeName } from "./dna";
import { recommend, cosine, type Recommendation } from "./recommender";
import { QUESTIONS } from "./survey";

export const MIN_RATINGS = 5;

export interface TasteProfile { scores: AxisScores; typeName: string; answered: number; rated: number }

export class TasteService {
  private catalog: CatalogService;
  private showcase: ShowcaseService;
  constructor(private db: Db) {
    this.catalog = new CatalogService(db);
    this.showcase = new ShowcaseService(db);
  }

  async answers(userId: number): Promise<Record<number, number>> {
    const rows = await this.db.query<{ question_no: number; choice: number }>(
      "SELECT question_no, choice FROM survey_answers WHERE user_id = $1", [userId]);
    return Object.fromEntries(rows.map((r) => [Number(r.question_no), Number(r.choice)]));
  }

  /** 문항별 저장(중간 이탈 시 이어하기, F-31 A1) */
  async saveAnswers(userId: number, answers: Record<string, number>): Promise<{ answered: number }> {
    for (const [k, v] of Object.entries(answers)) {
      const no = Number(k);
      const q = QUESTIONS.find((x) => x.no === no);
      if (!q || !Number.isInteger(v) || v < 0 || v >= q.choices.length) throw badRequest("INVALID_ANSWER", `${k}번 응답이 올바르지 않습니다.`);
      await this.db.query(
        `INSERT INTO survey_answers (user_id, question_no, choice) VALUES ($1,$2,$3)
         ON CONFLICT (user_id, question_no) DO UPDATE SET choice = EXCLUDED.choice`, [userId, no, v]);
    }
    return { answered: Object.keys(await this.answers(userId)).length };
  }

  async ratings(userId: number): Promise<{ gameId: number; score: number }[]> {
    const rows = await this.db.query<{ game_id: number; score: number }>(
      "SELECT game_id, score FROM ratings WHERE user_id = $1", [userId]);
    return rows.map((r) => ({ gameId: Number(r.game_id), score: Number(r.score) }));
  }

  async rate(userId: number, gameId: number, score: number): Promise<{ rated: number; enough: boolean }> {
    if (!Number.isInteger(score) || score < 0 || score > 5) throw badRequest("INVALID_SCORE", "별점은 1~5점입니다.");
    await this.catalog.get(gameId);
    if (score === 0) {
      await this.db.query("DELETE FROM ratings WHERE user_id=$1 AND game_id=$2", [userId, gameId]);
    } else {
      await this.db.query(
        `INSERT INTO ratings (user_id, game_id, score) VALUES ($1,$2,$3)
         ON CONFLICT (user_id, game_id) DO UPDATE SET score = EXCLUDED.score`, [userId, gameId, score]);
    }
    const rated = (await this.ratings(userId)).length;
    return { rated, enough: rated >= MIN_RATINGS };
  }

  /** 플레이 DNA 계산 후 저장 */
  async analyze(userId: number): Promise<TasteProfile> {
    const answers = await this.answers(userId);
    const ratings = await this.ratings(userId);
    const lifeIds = await this.showcase.lifeGameIds(userId);
    const games = await this.catalog.getMany([...new Set([...ratings.map((r) => r.gameId), ...lifeIds])]);
    const byId = new Map(games.map((g) => [g.id, g]));
    const scores = computeDna({
      answers,
      rated: ratings.filter((r) => byId.has(r.gameId)).map((r) => ({ dna: byId.get(r.gameId)!.dna, score: r.score })),
      showcase: lifeIds.filter((id) => byId.has(id)).map((id) => ({ dna: byId.get(id)!.dna })),
    });
    const name = typeName(scores);
    await this.db.query(
      `INSERT INTO taste_profiles (user_id, scores, type_name, updated_at) VALUES ($1,$2::jsonb,$3,now())
       ON CONFLICT (user_id) DO UPDATE SET scores = EXCLUDED.scores, type_name = EXCLUDED.type_name, updated_at = now()`,
      [userId, JSON.stringify(scores), name]);
    return { scores, typeName: name, answered: Object.keys(answers).length, rated: ratings.length };
  }

  async feedback(userId: number, gameId: number, kind: "wish" | "pass"): Promise<void> {
    if (kind !== "wish" && kind !== "pass") throw badRequest("INVALID_KIND", "피드백 종류가 올바르지 않습니다.");
    await this.catalog.get(gameId);
    await this.db.query(
      `INSERT INTO feedbacks (user_id, game_id, kind) VALUES ($1,$2,$3)
       ON CONFLICT (user_id, game_id) DO UPDATE SET kind = EXCLUDED.kind, created_at = now()`, [userId, gameId, kind]);
  }

  /** 되돌리기(F-35 A1) */
  async undoFeedback(userId: number, gameId: number): Promise<void> {
    await this.db.query("DELETE FROM feedbacks WHERE user_id=$1 AND game_id=$2", [userId, gameId]);
  }

  async wishlist(userId: number): Promise<Game[]> {
    const rows = await this.db.query<{ game_id: number }>(
      "SELECT game_id FROM feedbacks WHERE user_id=$1 AND kind='wish' ORDER BY created_at DESC", [userId]);
    const games = await this.catalog.getMany(rows.map((r) => Number(r.game_id)));
    return rows.map((r) => games.find((g) => g.id === Number(r.game_id))!).filter(Boolean);
  }

  async recommendations(userId: number, limit = 10): Promise<Recommendation[]> {
    const profile = await this.analyze(userId);
    const games = await this.catalog.listAll();
    const ratings = await this.ratings(userId);
    const fb = await this.db.query<{ game_id: number; kind: string }>("SELECT game_id, kind FROM feedbacks WHERE user_id=$1", [userId]);
    const lifeIds = await this.showcase.lifeGameIds(userId);
    const exclude = new Set<number>([...ratings.map((r) => r.gameId), ...fb.map((f) => Number(f.game_id)), ...lifeIds]);
    const likedIds = new Set<number>([
      ...lifeIds, ...fb.filter((f) => f.kind === "wish").map((f) => Number(f.game_id)),
      ...ratings.filter((r) => r.score >= 4).map((r) => r.gameId),
    ]);
    const enough = profile.answered > 0 || profile.rated > 0;
    return recommend({
      profile: enough ? profile.scores : null,
      games,
      excludeIds: exclude,
      liked: games.filter((g) => likedIds.has(g.id)),
      limit,
    });
  }

  async profiles(userIds: number[]): Promise<Map<number, AxisScores>> {
    if (userIds.length === 0) return new Map();
    const rows = await this.db.query<{ user_id: number; scores: AxisScores | string }>(
      "SELECT user_id, scores FROM taste_profiles WHERE user_id = ANY($1::int[])", [userIds]);
    return new Map(rows.map((r) => [Number(r.user_id), typeof r.scores === "string" ? JSON.parse(r.scores) : r.scores]));
  }

  /** 나와 비슷한 취향순 정렬용 유사도 */
  async similarityTo(userId: number, others: number[]): Promise<Map<number, number>> {
    const map = await this.profiles([userId, ...others]);
    const me = map.get(userId);
    return new Map(others.map((o) => [o, me && map.get(o) ? cosine(me, map.get(o)!) : 0]));
  }
}
