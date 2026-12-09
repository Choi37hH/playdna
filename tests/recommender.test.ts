import { describe, expect, it } from "vitest";
import { cosine, recommend, sharedTags } from "@/modules/taste/recommender";
import { zeroScores, type AxisScores } from "@/modules/catalog/axes";
import type { Game } from "@/modules/catalog/repository";

const g = (id: number, dna: Partial<AxisScores>, tags: string[], popularity = 50): Game => ({
  id, slug: `g${id}`, title: `Game${id}`, titleKo: `게임${id}`, genre: "테스트", platforms: ["PC"], year: 2020,
  tags, dna: { ...zeroScores(), ...dna }, popularity,
});

const games = [
  g(1, { explore: 10 }, ["오픈월드", "탐험"], 90),
  g(2, { compete: 10 }, ["PvP", "FPS"], 99),
  g(3, { explore: 8, story: 6 }, ["오픈월드", "스토리중심"], 60),
  g(4, { create: 10 }, ["건설"], 70),
];

describe("맞춤 추천 (F-34, F-35)", () => {
  it("코사인 유사도: 같은 방향 1, 직교 0, 영벡터 0", () => {
    const a = { ...zeroScores(), explore: 5 };
    expect(cosine(a, a)).toBeCloseTo(1);
    expect(cosine(a, { ...zeroScores(), compete: 5 })).toBe(0);
    expect(cosine(zeroScores(), a)).toBe(0);
  });

  it("성향과 가장 비슷한 게임이 먼저 나온다", () => {
    const profile = { ...zeroScores(), explore: 90, story: 30 };
    const r = recommend({ profile, games, excludeIds: new Set(), liked: [] });
    expect(r[0].game.id).toBe(1);
    expect(r[0].match).toBeGreaterThan(90);
    expect(r[0].reason).toContain("탐험");
  });

  it("평가했거나 관심 없음을 누른 게임은 제외한다", () => {
    const profile = { ...zeroScores(), explore: 90 };
    const r = recommend({ profile, games, excludeIds: new Set([1, 3]), liked: [] });
    expect(r.map((x) => x.game.id)).not.toContain(1);
    expect(r.map((x) => x.game.id)).not.toContain(3);
  });

  it("성향 데이터가 없으면 인기순으로 보충한다 (F-34 A1)", () => {
    const r = recommend({ profile: null, games, excludeIds: new Set(), liked: [] });
    expect(r[0].game.id).toBe(2);
    expect(r[0].reason).toContain("인기");
    const r2 = recommend({ profile: zeroScores(), games, excludeIds: new Set(), liked: [] });
    expect(r2[0].game.id).toBe(2);
  });

  it("찜한 게임과 태그가 2개 이상 겹치면 이유에 표시한다", () => {
    const profile = { ...zeroScores(), explore: 80, story: 60 };
    const liked = [g(9, { explore: 9 }, ["오픈월드", "스토리중심", "탐험"])];
    const r = recommend({ profile, games, excludeIds: new Set(), liked });
    const three = r.find((x) => x.game.id === 3)!;
    expect(three.reason).toContain("태그 2개 일치");
    expect(sharedTags(games[2], liked[0])).toEqual(["오픈월드", "스토리중심"]);
  });

  it("limit 개수만큼만 돌려준다", () => {
    expect(recommend({ profile: null, games, excludeIds: new Set(), liked: [], limit: 2 })).toHaveLength(2);
  });
});
