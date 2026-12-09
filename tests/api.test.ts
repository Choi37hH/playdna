import { describe, expect, it, vi } from "vitest";

// next/headers 의 쿠키 저장소를 테스트용으로 대체
const jar = new Map<string, string>();
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (k: string) => (jar.has(k) ? { value: jar.get(k) } : undefined),
    set: (k: string, v: string) => jar.set(k, v),
    delete: (k: string) => jar.delete(k),
  }),
}));

import { signSession, verifySession, setSessionCookie, clearSessionCookie, currentUserId } from "@/lib/session";
import { handle, requireUser, body } from "@/lib/http";
import { forbidden } from "@/lib/errors";

describe("세션·API 공통 처리 (NFR-03)", () => {
  it("서명한 세션은 검증되고, 변조되면 거부된다", async () => {
    const t = await signSession(42);
    expect(await verifySession(t)).toBe(42);
    expect(await verifySession(t.slice(0, -2) + "xx")).toBeNull();
    expect(await verifySession(undefined)).toBeNull();
  });

  it("쿠키 기반 로그인 상태", async () => {
    await expect(requireUser()).rejects.toMatchObject({ status: 401 });
    await setSessionCookie(7);
    expect(await currentUserId()).toBe(7);
    expect(await requireUser()).toBe(7);
    await clearSessionCookie();
    expect(await currentUserId()).toBeNull();
  });

  it("업무 오류는 상태 코드로, 예상 못한 오류는 500으로 바꾼다", async () => {
    const r1 = await handle(async () => { throw forbidden(); });
    expect(r1.status).toBe(403);
    expect((await r1.json()).error).toBe("FORBIDDEN");
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const r2 = await handle(async () => { throw new Error("boom"); });
    expect(r2.status).toBe(500);
    spy.mockRestore();
    const r3 = await handle(async () => undefined);
    expect(await r3.json()).toEqual({ ok: true });
  });

  it("잘못된 JSON 본문은 빈 객체로 처리", async () => {
    expect(await body(new Request("http://x", { method: "POST", body: "not json" }))).toEqual({});
  });
});
