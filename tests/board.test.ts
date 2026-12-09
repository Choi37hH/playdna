import { beforeAll, describe, expect, it } from "vitest";
import { ReferenceService } from "@/modules/reference/service";
import { CatalogService } from "@/modules/catalog/service";
import { freshDb, makeUser } from "./helpers";
import type { Db } from "@/lib/db";

let db: Db;
let svc: ReferenceService;
let gid: number;
beforeAll(async () => {
  db = await freshDb();
  svc = new ReferenceService(db);
  gid = (await new CatalogService(db).search({ q: "hades" })).games[0].id;
});

describe("레퍼런스 보드 (F-64, NFR-03)", () => {
  it("보드를 만들고 게임을 메모와 함께 스크랩한다", async () => {
    const u = await makeUser(db, "b1");
    const b = await svc.createBoard(u.id, "전투 루프 참고");
    const after = await svc.addItem(u.id, b.shareCode, gid, "대시 공격 손맛");
    expect(after.items[0]).toMatchObject({ memo: "대시 공격 손맛" });
    expect((await svc.boards(u.id))).toHaveLength(1);
    expect((await svc.removeItem(u.id, b.shareCode, gid)).items).toHaveLength(0);
    await expect(svc.createBoard(u.id, "  ")).rejects.toMatchObject({ status: 400 });
  });

  it("다른 사람은 링크로 볼 수만 있고 수정할 수 없다", async () => {
    const owner = await makeUser(db, "b2");
    const other = await makeUser(db, "b3");
    const b = await svc.createBoard(owner.id, "UI 참고");
    expect((await svc.byCode(b.shareCode)).name).toBe("UI 참고");
    await expect(svc.addItem(other.id, b.shareCode, gid, "x")).rejects.toMatchObject({ status: 403 });
    await expect(svc.deleteBoard(other.id, b.shareCode)).rejects.toMatchObject({ status: 403 });
    await svc.deleteBoard(owner.id, b.shareCode);
    await expect(svc.byCode(b.shareCode)).rejects.toMatchObject({ status: 404 });
  });

  it("서비스 경유 검색·유사·키워드", async () => {
    expect((await svc.search(["로그라이크"])).games.length).toBeGreaterThan(2);
    expect((await svc.similar(gid)).similar.length).toBeGreaterThan(0);
    expect((await svc.fromKeywords("픽셀 로그라이크")).tags).toContain("픽셀아트");
    expect((await svc.fromKeywords("무의미")).hint).not.toBeNull();
  });
});
