/**
 * SS2 게임 카탈로그 서비스: 게임 검색(F-22), 게임 상세(F-23).
 * 다른 기능군은 게임 정보를 이 모듈의 공개 함수로만 조회한다.
 */
import type { Db } from "@/lib/db";
import { notFound } from "@/lib/errors";
import { GameRepository, type Game } from "./repository";

export type { Game };

export interface SearchQuery { q?: string; genre?: string; platform?: string; limit?: number }

/** 검색어 정규화: 공백·대소문자 무시 */
export function normalize(s: string): string {
  return s.toLowerCase().replace(/[\s:·\-'’]/g, "");
}

/** 편집 거리(결과 없음 시 비슷한 이름 제안용, F-22 A1) */
export function editDistance(a: string, b: string): number {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[a.length][b.length];
}

export function matchGame(g: Game, q: SearchQuery): boolean {
  if (q.genre && !g.genre.includes(q.genre)) return false;
  if (q.platform && !g.platforms.includes(q.platform)) return false;
  if (q.q) {
    const nq = normalize(q.q);
    const hay = [g.title, g.titleKo, g.genre, ...g.tags].map(normalize);
    if (!hay.some((h) => h.includes(nq))) return false;
  }
  return true;
}

export class CatalogService {
  private repo: GameRepository;
  constructor(db: Db) {
    this.repo = new GameRepository(db);
  }

  listAll(): Promise<Game[]> {
    return this.repo.all();
  }

  getMany(ids: number[]): Promise<Game[]> {
    return this.repo.byIds(ids);
  }

  async search(q: SearchQuery): Promise<{ games: Game[]; suggestions: Game[] }> {
    const all = await this.repo.all();
    const games = all.filter((g) => matchGame(g, q)).slice(0, q.limit ?? 50);
    let suggestions: Game[] = [];
    if (games.length === 0 && q.q) {
      const nq = normalize(q.q);
      suggestions = all
        .map((g) => ({ g, d: Math.min(editDistance(nq, normalize(g.title)), editDistance(nq, normalize(g.titleKo))) }))
        .sort((a, b) => a.d - b.d)
        .slice(0, 3)
        .map((x) => x.g);
    }
    return { games, suggestions };
  }

  async popular(limit = 20): Promise<Game[]> {
    return (await this.repo.all()).slice(0, limit);
  }

  async get(id: number): Promise<Game> {
    const g = await this.repo.byId(id);
    if (!g) throw notFound("게임을 찾을 수 없습니다.");
    return g;
  }

  async detail(id: number) {
    const game = await this.get(id);
    const stats = await this.repo.stats(id);
    return { game, ...stats };
  }
}
