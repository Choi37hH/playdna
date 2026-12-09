/**
 * 맞춤 추천(F-34)·피드백 반영(F-35). 규칙 기반(C-03):
 *  점수 = 성향-게임 DNA 코사인 유사도 + 찜한 게임과 겹치는 태그 보너스 + 인기도 보정
 *  이미 평가했거나 찜·관심 없음을 누른 게임은 제외한다.
 */
import { AXES, AXIS_LABEL, type AxisScores } from "@/modules/catalog/axes";
import type { Game } from "@/modules/catalog/repository";
import { TAG_CATEGORIES } from "@/modules/catalog/tags";

/** 수익모델 태그는 취향과 무관하므로 추천 이유·보너스에서 뺀다 */
const IGNORED: readonly string[] = TAG_CATEGORIES.수익모델;

export interface Recommendation {
  game: Game;
  match: number; // 0~100 일치율
  reason: string;
}

export function cosine(a: AxisScores, b: AxisScores): number {
  let dot = 0, na = 0, nb = 0;
  for (const k of AXES) {
    dot += a[k] * b[k];
    na += a[k] * a[k];
    nb += b[k] * b[k];
  }
  return na === 0 || nb === 0 ? 0 : dot / Math.sqrt(na * nb);
}

export function sharedTags(a: Game, b: Game): string[] {
  return a.tags.filter((t) => b.tags.includes(t) && !IGNORED.includes(t));
}

export interface RecommendInput {
  profile: AxisScores | null;
  games: Game[];
  excludeIds: Set<number>;
  liked: Game[]; // 찜·인생작·높은 별점 게임(이유 설명과 태그 보너스용)
  limit?: number;
}

export function recommend({ profile, games, excludeIds, liked, limit = 10 }: RecommendInput): Recommendation[] {
  const candidates = games.filter((g) => !excludeIds.has(g.id));
  // 평가 데이터 부족(F-34 A1) → 인기 게임으로 보충
  if (!profile || AXES.every((a) => profile[a] === 0)) {
    return [...candidates]
      .sort((a, b) => b.popularity - a.popularity)
      .slice(0, limit)
      .map((game) => ({ game, match: 0, reason: "인기 게임 · 성향 테스트를 하면 맞춤 추천으로 바뀌어요" }));
  }
  const scored = candidates.map((game) => {
    const sim = cosine(profile, game.dna);
    let best: { g: Game; tags: string[] } | null = null;
    for (const l of liked) {
      const tags = sharedTags(game, l);
      if (!best || tags.length > best.tags.length) best = { g: l, tags };
    }
    const tagBonus = best ? Math.min(best.tags.length, 4) * 0.02 : 0;
    const score = sim + tagBonus + game.popularity / 10000;
    const axis = [...AXES].sort((a, b) => profile[b] * game.dna[b] - profile[a] * game.dna[a])[0];
    let reason = `${AXIS_LABEL[axis]} 성향 ${profile[axis]}과 잘 맞아요`;
    if (best && best.tags.length >= 2) {
      reason += ` · '${best.g.titleKo}'와 태그 ${best.tags.length}개 일치(${best.tags.slice(0, 3).join(", ")})`;
    }
    return { game, score, match: Math.round(Math.min(1, sim) * 100), reason };
  });
  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ game, match, reason }) => ({ game, match, reason }));
}
