import { describe, expect, it } from "vitest";
import { keywordsToTags } from "@/modules/reference/keywords";
import { tagSearch, similarGames, rankByTags } from "@/modules/reference/service";
import { SEED_GAMES } from "@/modules/catalog/seed";
import { ALL_TAGS, categoryOf } from "@/modules/catalog/tags";
import type { Game } from "@/modules/catalog/repository";
import { AXES } from "@/modules/catalog/axes";

const games: Game[] = SEED_GAMES.map((s, i) => ({
  id: i + 1, slug: s.slug, title: s.title, titleKo: s.titleKo, genre: s.genre, platforms: s.platforms.split(","),
  year: s.year, tags: s.tags.split(","), dna: Object.fromEntries(AXES.map((a, k) => [a, s.dna[k]])) as Game["dna"], popularity: s.popularity,
}));

describe("시드 데이터 품질", () => {
  it("모든 게임 태그는 태그 사전에 있다", () => {
    for (const g of games) for (const t of g.tags) expect(ALL_TAGS, `${g.title}:${t}`).toContain(t);
  });
  it("DNA 6축 값은 0~10", () => {
    for (const s of SEED_GAMES) {
      expect(s.dna).toHaveLength(6);
      s.dna.forEach((v) => expect(v).toBeGreaterThanOrEqual(0));
      s.dna.forEach((v) => expect(v).toBeLessThanOrEqual(10));
    }
  });
  it("slug는 중복되지 않는다", () => {
    expect(new Set(SEED_GAMES.map((s) => s.slug)).size).toBe(SEED_GAMES.length);
  });
  it("태그 분류를 찾는다", () => {
    expect(categoryOf("픽셀아트")).toBe("아트스타일");
    expect(categoryOf("없는태그")).toBeUndefined();
  });
});

describe("개발자 레퍼런스 (F-61 ~ F-63)", () => {
  it("키워드 문장을 태그로 바꾼다", () => {
    const tags = keywordsToTags("픽셀 아트 로그라이크 덱빌딩");
    expect(tags).toEqual(expect.arrayContaining(["픽셀아트", "로그라이크", "덱빌딩"]));
  });
  it("인식된 태그가 없으면 빈 배열", () => {
    expect(keywordsToTags("asdf qwer")).toEqual([]);
  });
  it("태그를 모두 가진 게임만 찾는다", () => {
    const r = tagSearch(games, ["로그라이크", "덱빌딩"]);
    expect(r.games.map((g) => g.slug).sort()).toEqual(["balatro", "slay-the-spire"]);
  });
  it("결과가 없으면 태그 하나씩 빼 보기를 제안한다 (A1)", () => {
    const r = tagSearch(games, ["덱빌딩", "MOBA"]);
    expect(r.games).toHaveLength(0);
    expect(r.relax.map((x) => x.without)).toEqual(expect.arrayContaining(["덱빌딩", "MOBA"]));
  });
  it("사전에 없는 태그는 무시한다", () => {
    expect(tagSearch(games, ["없는태그"]).games).toHaveLength(games.length);
  });
  it("비슷한 게임은 겹치는 태그가 많은 순", () => {
    const base = games.find((g) => g.slug === "slay-the-spire")!;
    const sim = similarGames(base, games);
    expect(sim[0].game.slug).toBe("balatro");
    expect(sim.every((s) => s.game.id !== base.id)).toBe(true);
  });
  it("키워드 태그와 많이 겹치는 순으로 정렬한다", () => {
    const r = rankByTags(games, ["픽셀아트", "로그라이크", "덱빌딩"]);
    expect(r[0].game.slug).toBe("balatro");
    expect(r[0].matched).toHaveLength(3);
  });
});
