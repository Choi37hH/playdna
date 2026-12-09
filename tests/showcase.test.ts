import { beforeAll, describe, expect, it } from "vitest";
import { ShowcaseService, firstEmptySlot } from "@/modules/showcase/service";
import { CatalogService } from "@/modules/catalog/service";
import { freshDb, makeUser } from "./helpers";
import type { Db } from "@/lib/db";

let db: Db;
let svc: ShowcaseService;
let ids: number[];
beforeAll(async () => {
  db = await freshDb();
  svc = new ShowcaseService(db);
  ids = (await new CatalogService(db).popular(7)).map((g) => g.id);
});

describe("인생작 전시대 (F-51 ~ F-54, NFR-03)", () => {
  it("빈 슬롯 찾기", () => {
    expect(firstEmptySlot([])).toBe(1);
    expect(firstEmptySlot([1, 2, 4])).toBe(3);
    expect(firstEmptySlot([1, 2, 3, 4, 5])).toBeNull();
  });

  it("최대 5개까지 걸 수 있고, 6번째는 교체할 슬롯을 요구한다 (F-51 A1)", async () => {
    const u = await makeUser(db, "s1");
    for (const id of ids.slice(0, 5)) await svc.putItem(u.id, { gameId: id, story: "최고" });
    await expect(svc.putItem(u.id, { gameId: ids[5] })).rejects.toMatchObject({ code: "SHOWCASE_FULL" });
    const s = await svc.putItem(u.id, { gameId: ids[5], slot: 2, story: "교체" });
    expect(s.items.find((i) => i.slot === 2)!.game.id).toBe(ids[5]);
    expect(s.items).toHaveLength(5);
  });

  it("사연은 50자까지", async () => {
    const u = await makeUser(db, "s2");
    await expect(svc.putItem(u.id, { gameId: ids[0], story: "가".repeat(51) })).rejects.toMatchObject({ code: "STORY_TOO_LONG" });
    await expect(svc.putItem(u.id, { gameId: ids[0], slot: 6 })).rejects.toMatchObject({ code: "INVALID_SLOT" });
  });

  it("같은 게임을 다른 슬롯에 넣으면 옮겨진다", async () => {
    const u = await makeUser(db, "s3");
    await svc.putItem(u.id, { gameId: ids[0] });
    const s = await svc.putItem(u.id, { gameId: ids[0], slot: 4 });
    expect(s.items.map((i) => i.slot)).toEqual([4]);
  });

  it("순서 바꾸기·빼기·꾸미기", async () => {
    const u = await makeUser(db, "s4");
    await svc.putItem(u.id, { gameId: ids[0] });
    await svc.putItem(u.id, { gameId: ids[1] });
    let s = await svc.move(u.id, 1, 1);
    expect(s.items.find((i) => i.slot === 1)!.game.id).toBe(ids[1]);
    s = await svc.move(u.id, 1, -1); // 범위 밖이면 그대로
    expect(s.items).toHaveLength(2);
    s = await svc.move(u.id, 2, 1); // 빈 슬롯과 교환
    expect(s.items.map((i) => i.slot)).toEqual([1, 3]);
    await expect(svc.move(u.id, 5, -1)).rejects.toMatchObject({ code: "EMPTY_SLOT" });
    s = await svc.removeItem(u.id, 1);
    expect(s.items).toHaveLength(1);
    s = await svc.update(u.id, { title: "나의 명예의 전당", theme: "neon", isPublic: false });
    expect(s).toMatchObject({ title: "나의 명예의 전당", theme: "neon", isPublic: false });
    await expect(svc.update(u.id, { theme: "rainbow" })).rejects.toMatchObject({ status: 400 });
  });

  it("비공개 전시대는 둘러보기에 나오지 않지만 공유 링크로는 볼 수 있다", async () => {
    const pub = await makeUser(db, "s5");
    const priv = await makeUser(db, "s6");
    await svc.putItem(pub.id, { gameId: ids[0] });
    await svc.putItem(priv.id, { gameId: ids[1] });
    const p = await svc.update(priv.id, { isPublic: false });
    const list = await svc.listPublic();
    expect(list.some((x) => x.userId === pub.id)).toBe(true);
    expect(list.some((x) => x.userId === priv.id)).toBe(false);
    expect((await svc.byCode(p.shareCode)).userId).toBe(priv.id);
    expect(p.shareCode).toMatch(/^[a-z2-9]{10}$/);
    await expect(svc.byCode("nope")).rejects.toMatchObject({ status: 404 });
  });

  it("좋아요 토글", async () => {
    const a = await makeUser(db, "s7");
    const b = await makeUser(db, "s8");
    const s = await svc.putItem(a.id, { gameId: ids[2] });
    expect(await svc.toggleLike(b.id, s.shareCode)).toEqual({ liked: true, likes: 1 });
    expect(await svc.toggleLike(b.id, s.shareCode)).toEqual({ liked: false, likes: 0 });
  });
});
