import { beforeAll, describe, expect, it } from "vitest";
import { CommunityService, validateReview } from "@/modules/community/service";
import { CatalogService } from "@/modules/catalog/service";
import { freshDb, makeUser } from "./helpers";
import type { Db } from "@/lib/db";

let db: Db;
let svc: CommunityService;
let gameId: number;
beforeAll(async () => {
  db = await freshDb();
  svc = new CommunityService(db);
  gameId = (await new CatalogService(db).search({ q: "celeste" })).games[0].id;
});

describe("리뷰·커뮤니티 (F-41 ~ F-44, NFR-03)", () => {
  it("리뷰를 쓰고 같은 게임에 두 번 쓰면 409", async () => {
    const u = await makeUser(db, "c1");
    const r = await svc.create(u.id, { gameId, score: 5, oneLiner: "인생 플랫포머", body: "정상에서 울었다", spoiler: true, playHours: 30 });
    expect(r).toMatchObject({ score: 5, spoiler: true, playHours: 30, nickname: "c1" });
    await expect(svc.create(u.id, { gameId, score: 4, oneLiner: "다시" })).rejects.toMatchObject({ status: 409 });
  });

  it("작성자만 수정·삭제할 수 있다", async () => {
    const owner = await makeUser(db, "c2");
    const other = await makeUser(db, "c3");
    const g2 = (await new CatalogService(db).search({ q: "cuphead" })).games[0].id;
    const r = await svc.create(owner.id, { gameId: g2, score: 3, oneLiner: "어려워요" });
    await expect(svc.update(other.id, r.id, { score: 1 })).rejects.toMatchObject({ status: 403 });
    await expect(svc.remove(other.id, r.id)).rejects.toMatchObject({ status: 403 });
    expect((await svc.update(owner.id, r.id, { score: 4 })).score).toBe(4);
    await svc.remove(owner.id, r.id);
    await expect(svc.get(r.id)).rejects.toMatchObject({ status: 404 });
  });

  it("좋아요 토글과 인기순 피드", async () => {
    const a = await makeUser(db, "c4");
    const b = await makeUser(db, "c5");
    const g3 = (await new CatalogService(db).search({ q: "inside" })).games[0].id;
    const r = await svc.create(a.id, { gameId: g3, score: 4, oneLiner: "분위기 최고" });
    expect(await svc.toggleLike(b.id, r.id)).toEqual({ liked: true, likes: 1 });
    expect(await svc.toggleLike(b.id, r.id)).toEqual({ liked: false, likes: 0 });
    await svc.toggleLike(b.id, r.id);
    const popular = await svc.feed({ tab: "popular", viewerId: b.id });
    expect(popular[0].id).toBe(r.id);
    expect(popular[0].likedByMe).toBe(true);
    expect((await svc.feed({ userId: a.id })).every((x) => x.userId === a.id)).toBe(true);
    expect((await svc.feed({ gameId: g3 })).length).toBe(1);
  });

  it("입력 검증", () => {
    expect(() => validateReview({ score: 0, oneLiner: "좋아요" })).toThrow("별점");
    expect(() => validateReview({ score: 3, oneLiner: "a" })).toThrow("한줄평");
    expect(() => validateReview({ score: 3, oneLiner: "좋아요", body: "x".repeat(2001) })).toThrow("본문");
    expect(validateReview({ score: 3, oneLiner: "좋아요", playHours: -5 }).playHours).toBe(0);
  });
});
