import type { Db } from "@/lib/db";
import type { AxisScores } from "./axes";

export interface Game {
  id: number;
  slug: string;
  title: string;
  titleKo: string;
  genre: string;
  platforms: string[];
  year: number;
  tags: string[];
  dna: AxisScores;
  popularity: number;
}

interface GameRow {
  id: number; slug: string; title: string; title_ko: string; genre: string; platforms: string;
  release_year: number; tags: string; dna: AxisScores | string; popularity: number;
}

export function toGame(r: GameRow): Game {
  return {
    id: Number(r.id),
    slug: r.slug,
    title: r.title,
    titleKo: r.title_ko,
    genre: r.genre,
    platforms: r.platforms.split(","),
    year: Number(r.release_year),
    tags: r.tags.split(","),
    dna: typeof r.dna === "string" ? JSON.parse(r.dna) : r.dna,
    popularity: Number(r.popularity),
  };
}

/** SS2 게임 카탈로그의 Data 계층 */
export class GameRepository {
  constructor(private db: Db) {}

  async all(): Promise<Game[]> {
    const rows = await this.db.query<GameRow>("SELECT * FROM games ORDER BY popularity DESC, id");
    return rows.map(toGame);
  }

  async byId(id: number): Promise<Game | null> {
    const rows = await this.db.query<GameRow>("SELECT * FROM games WHERE id = $1", [id]);
    return rows[0] ? toGame(rows[0]) : null;
  }

  async byIds(ids: number[]): Promise<Game[]> {
    if (ids.length === 0) return [];
    const rows = await this.db.query<GameRow>("SELECT * FROM games WHERE id = ANY($1::int[])", [ids]);
    return rows.map(toGame);
  }

  async stats(id: number): Promise<{ avgScore: number | null; reviewCount: number; showcaseCount: number }> {
    const [r] = await this.db.query<{ avg: string | null; cnt: number }>(
      "SELECT AVG(score)::float AS avg, COUNT(*)::int AS cnt FROM reviews WHERE game_id = $1", [id]);
    const [s] = await this.db.query<{ cnt: number }>(
      "SELECT COUNT(DISTINCT showcase_id)::int AS cnt FROM showcase_items WHERE game_id = $1", [id]);
    return {
      avgScore: r.avg === null ? null : Math.round(Number(r.avg) * 10) / 10,
      reviewCount: Number(r.cnt),
      showcaseCount: Number(s.cnt),
    };
  }
}
