import { beforeAll, describe, expect, it } from "vitest";
import { MemberService, validateSignup } from "@/modules/member/service";
import { freshDb } from "./helpers";
import type { Db } from "@/lib/db";

let db: Db;
beforeAll(async () => { db = await freshDb(); });

describe("회원 관리 (F-11 ~ F-14, NFR-03)", () => {
  it("가입하면 비밀번호는 해시로만 저장된다", async () => {
    const m = new MemberService(db);
    const u = await m.signup({ email: "A@Test.com", password: "password123", nickname: "에이" });
    expect(u.email).toBe("a@test.com");
    const [row] = await db.query<{ password_hash: string }>("SELECT password_hash FROM users WHERE id=$1", [u.id]);
    expect(row.password_hash).not.toContain("password123");
    expect(row.password_hash.startsWith("$2")).toBe(true);
  });
  it("이메일·닉네임 중복은 409 (A1)", async () => {
    const m = new MemberService(db);
    await expect(m.signup({ email: "a@test.com", password: "password123", nickname: "다른" })).rejects.toMatchObject({ status: 409, code: "DUP_EMAIL" });
    await expect(m.signup({ email: "b@test.com", password: "password123", nickname: "에이" })).rejects.toMatchObject({ code: "DUP_NICKNAME" });
  });
  it("입력 검증", () => {
    expect(() => validateSignup({ email: "x", password: "password123", nickname: "ab" })).toThrow("이메일");
    expect(() => validateSignup({ email: "x@y.z", password: "short", nickname: "ab" })).toThrow("8자");
    expect(() => validateSignup({ email: "x@y.z", password: "password123", nickname: "a" })).toThrow("닉네임");
  });
  it("로그인 성공·실패", async () => {
    const m = new MemberService(db);
    expect((await m.login("a@test.com", "password123")).nickname).toBe("에이");
    await expect(m.login("a@test.com", "wrong-pass")).rejects.toMatchObject({ status: 401 });
    await expect(m.login("none@test.com", "x")).rejects.toMatchObject({ status: 401 });
  });
  it("5회 연속 실패하면 10분 잠기고, 10분 뒤 풀린다 (F-12 A1)", async () => {
    let now = new Date("2026-12-01T00:00:00Z");
    const m = new MemberService(db, () => now);
    await m.signup({ email: "lock@test.com", password: "password123", nickname: "잠금" });
    for (let i = 0; i < 5; i++) await expect(m.login("lock@test.com", "bad")).rejects.toMatchObject({ status: 401 });
    await expect(m.login("lock@test.com", "password123")).rejects.toMatchObject({ status: 423 });
    now = new Date(now.getTime() + 11 * 60_000);
    expect((await m.login("lock@test.com", "password123")).nickname).toBe("잠금");
  });
  it("프로필·개발자 모드 변경", async () => {
    const m = new MemberService(db);
    const u = await m.signup({ email: "p@test.com", password: "password123", nickname: "프로필" });
    const up = await m.updateProfile(u.id, { bio: "안녕", mainPlatform: "콘솔", devMode: true });
    expect(up).toMatchObject({ bio: "안녕", mainPlatform: "콘솔", devMode: true });
    await expect(m.updateProfile(u.id, { mainPlatform: "냉장고" })).rejects.toMatchObject({ status: 400 });
    await expect(m.updateProfile(u.id, { nickname: "에이" })).rejects.toMatchObject({ status: 409 });
    await expect(m.get(9999)).rejects.toMatchObject({ status: 404 });
  });
});
