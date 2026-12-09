import { beforeAll, describe, expect, it } from "vitest";
import { CatalogService, editDistance, normalize } from "@/modules/catalog/service";
import { freshDb, makeUser } from "./helpers";
import { CommunityService } from "@/modules/community/service";
import type { Db } from "@/lib/db";

let db: Db;
let catalog: CatalogService;
beforeAll(async () => {
  db = await freshDb();
  catalog = new CatalogService(db);
});

describe("게임 카탈로그 (F-22, F-23)", () => {
  it("시드 48개가 적재되고 다시 실행해도 중복되지 않는다", async () => {
    const { migrate } = await import("@/lib/db");
    await migrate(db);
    expect(await catalog.listAll()).toHaveLength(48);
  });
  it("한글·영문 이름 모두로 검색된다", async () => {
    expect((await catalog.search({ q: "젤다" })).games[0].slug).toBe("zelda-botw");
    expect((await catalog.search({ q: "hollow knight" })).games[0].slug).toBe("hollow-knight");
  });
  it("플랫폼 필터", async () => {
    const r = await catalog.search({ platform: "Switch" });
    expect(r.games.every((g) => g.platforms.includes("Switch"))).toBe(true);
  });
  it("결과가 없으면 비슷한 이름을 제안한다 (A1)", async () => {
    const r = await catalog.search({ q: "Eldn Ring" });
    expect(r.games).toHaveLength(0);
    expect(r.suggestions[0].slug).toBe("elden-ring");
  });
  it("상세에 평균 별점과 리뷰 수가 나온다", async () => {
    const u = await makeUser(db, "cat1");
    const game = (await catalog.search({ q: "hades" })).games[0];
    await new CommunityService(db).create(u.id, { gameId: game.id, score: 4, oneLiner: "재밌어요" });
    const d = await catalog.detail(game.id);
    expect(d.avgScore).toBe(4);
    expect(d.reviewCount).toBe(1);
  });
  it("없는 게임은 404", async () => {
    await expect(catalog.get(99999)).rejects.toMatchObject({ status: 404 });
  });
  it("검색 유틸", () => {
    expect(normalize("The Witcher 3: Wild Hunt")).toBe("thewitcher3wildhunt");
    expect(editDistance("abc", "abd")).toBe(1);
  });
});
