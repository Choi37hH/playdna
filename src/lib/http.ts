/** API 계층 공통 처리: 오류 → HTTP 상태, 로그인 확인 */
import { NextResponse } from "next/server";
import { AppError, unauthorized } from "./errors";
import { currentUserId } from "./session";

export function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status });
}

export async function handle(fn: () => Promise<unknown>) {
  try {
    const data = await fn();
    return json(data ?? { ok: true });
  } catch (e) {
    if (e instanceof AppError) return json({ error: e.code, message: e.message }, e.status);
    console.error("[api-error]", e);
    return json({ error: "INTERNAL", message: "서버 오류가 발생했습니다." }, 500);
  }
}

export async function requireUser(): Promise<number> {
  const uid = await currentUserId();
  if (!uid) throw unauthorized();
  return uid;
}

export async function body<T = Record<string, unknown>>(req: Request): Promise<T> {
  try {
    return (await req.json()) as T;
  } catch {
    return {} as T;
  }
}
