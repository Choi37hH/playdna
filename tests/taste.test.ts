import { beforeAll, describe, expect, it } from "vitest";
import { QUESTIONS } from "@/modules/taste/survey";
import { TasteService } from "@/modules/taste/service";
import { ShowcaseService } from "@/modules/showcase/service";
import { CatalogService } from "@/modules/catalog/service";
import { freshDb, makeUser } from "./helpers";
import type { Db } from "@/lib/db";

let db: Db;
let taste: TasteService;
let catalog: CatalogService;
beforeAll(async () => {
  db = await freshDb();
  taste = new TasteService(db);
  catalog = new CatalogService(db);
});

const id = async (q: string) => (await catalog.search({ q })).games[0].id;

describe("취향 분석·추천 통합 (F-31 ~ F-35)", () => {
  it("성향 테스트 응답을 문항별로 저장하고 이어서 할 수 있다", async () => {
    const u = await makeUser(db, "t1");
    expect(await taste.saveAnswers(u.id, { 1: 0, 2: 0 })).toEqual({ answered: 2 });
    expect(await taste.saveAnswers(u.id, { 2: 1 })).toEqual({ answered: 2 });
    expect(await taste.answers(u.id)).toEqual({ 1: 0, 2: 1 });
    await expect(taste.saveAnswers(u.id, { 13: 0 })).rejects.toMatchObject({ status: 400 });
    await expect(taste.saveAnswers(u.id, { 1: 7 })).rejects.toMatchObject({ status: 400 });
  });

  it("별점 5개 이상이면 enough, 0점은 평가 취소", async () => {
    const u = await makeUser(db, "t2");
    const games = await catalog.popular(6);
    let last = { rated: 0, enough: false };
    for (const g of games.slice(0, 5)) last = await taste.rate(u.id, g.id, 4);
    expect(last).toEqual({ rated: 5, enough: true });
    expect(await taste.rate(u.id, games[0].id, 0)).toEqual({ rated: 4, enough: false });
    await expect(taste.rate(u.id, games[0].id, 6)).rejects.toMatchObject({ status: 400 });
  });

  it("데이터가 없으면 인기 게임으로 추천한다", async () => {
    const u = await makeUser(db, "t3");
    const r = await taste.recommendations(u.id);
    expect(r).toHaveLength(10);
    expect(r[0].reason).toContain("인기");
  });

  it("탐험·이야기 성향이면 탐험형 게임을 추천하고, 평가한 게임은 뺀다", async () => {
    const u = await makeUser(db, "t4");
    await taste.saveAnswers(u.id, Object.fromEntries(QUESTIONS.map((q) => [q.no, q.choices.findIndex((c) => (c.weights.explore ?? 0) >= 2) >= 0 ? q.choices.findIndex((c) => (c.weights.explore ?? 0) >= 2) : 0])));
    const zelda = await id("젤다");
    await taste.rate(u.id, zelda, 5);
    const p = await taste.analyze(u.id);
    expect(p.typeName).toContain("탐험가");
    const r = await taste.recommendations(u.id);
    expect(r.map((x) => x.game.id)).not.toContain(zelda);
    expect(r[0].game.dna.explore).toBeGreaterThanOrEqual(8);
  });

  it("관심 없음 → 목록에서 빠지고, 되돌리면 다시 나온다 (F-35)", async () => {
    const u = await makeUser(db, "t5");
    await taste.saveAnswers(u.id, { 1: 0, 2: 0 });
    const first = (await taste.recommendations(u.id))[0].game.id;
    await taste.feedback(u.id, first, "pass");
    expect((await taste.recommendations(u.id)).map((x) => x.game.id)).not.toContain(first);
    await taste.undoFeedback(u.id, first);
    expect((await taste.recommendations(u.id))[0].game.id).toBe(first);
    await taste.feedback(u.id, first, "wish");
    expect((await taste.wishlist(u.id)).map((g) => g.id)).toEqual([first]);
    await expect(taste.feedback(u.id, first, "meh" as never)).rejects.toMatchObject({ status: 400 });
  });

  it("인생작이 DNA에 반영되고 비슷한 취향 유사도를 계산한다", async () => {
    const a = await makeUser(db, "t6");
    const b = await makeUser(db, "t7");
    await new ShowcaseService(db).putItem(a.id, { gameId: await id("minecraft") });
    const pa = await taste.analyze(a.id);
    expect(pa.scores.create).toBeGreaterThan(80);
    await taste.saveAnswers(b.id, { 1: 3 });
    await taste.analyze(b.id);
    const sim = await taste.similarityTo(a.id, [b.id, 9999]);
    expect(sim.get(b.id)).toBeGreaterThan(0);
    expect(sim.get(9999)).toBe(0);
    expect((await taste.profiles([])).size).toBe(0);
  });
});
