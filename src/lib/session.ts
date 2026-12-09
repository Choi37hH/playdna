/** 로그인 세션: 서명된 JWT를 HttpOnly·Secure 쿠키에 담는다 (NFR-03) */
import { SignJWT, jwtVerify } from "jose";
import { createHash } from "node:crypto";
import { cookies } from "next/headers";
import { connectionString } from "./db";

export const SESSION_COOKIE = "playdna_session";

function secret(): Uint8Array {
  const raw = process.env.AUTH_SECRET || createHash("sha256").update("playdna:" + (connectionString() ?? "local-dev")).digest("hex");
  return new TextEncoder().encode(raw);
}

export async function signSession(userId: number): Promise<string> {
  return new SignJWT({ uid: userId }).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("14d").sign(secret());
}

export async function verifySession(token: string | undefined): Promise<number | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return typeof payload.uid === "number" ? payload.uid : null;
  } catch {
    return null;
  }
}

export async function currentUserId(): Promise<number | null> {
  const store = await cookies();
  return verifySession(store.get(SESSION_COOKIE)?.value);
}

export async function setSessionCookie(userId: number) {
  const store = await cookies();
  store.set(SESSION_COOKIE, await signSession(userId), {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 14,
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}
