/**
 * SS1 회원 관리: 회원가입(F-11), 로그인·잠금(F-12), 프로필(F-13), 개발자 모드(F-14).
 * 비밀번호는 bcrypt 단방향 해시로만 저장한다(NFR-03).
 */
import bcrypt from "bcryptjs";
import type { Db } from "@/lib/db";
import { AppError, badRequest, conflict, notFound } from "@/lib/errors";

export const MAX_FAILED_LOGINS = 5;
export const LOCK_MINUTES = 10;

export interface User {
  id: number;
  email: string;
  nickname: string;
  bio: string;
  mainPlatform: string;
  devMode: boolean;
}

interface UserRow {
  id: number; email: string; password_hash: string; nickname: string; bio: string;
  main_platform: string; dev_mode: boolean; failed_logins: number; locked_until: Date | string | null;
}

const toUser = (r: UserRow): User => ({
  id: Number(r.id), email: r.email, nickname: r.nickname, bio: r.bio, mainPlatform: r.main_platform, devMode: r.dev_mode,
});

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PLATFORMS = ["PC", "콘솔", "모바일"] as const;

export function validateSignup(input: { email?: string; password?: string; nickname?: string }) {
  const email = (input.email ?? "").trim().toLowerCase();
  const nickname = (input.nickname ?? "").trim();
  const password = input.password ?? "";
  if (!EMAIL_RE.test(email)) throw badRequest("INVALID_EMAIL", "이메일 형식이 올바르지 않습니다.");
  if (password.length < 8) throw badRequest("WEAK_PASSWORD", "비밀번호는 8자 이상이어야 합니다.");
  if (nickname.length < 2 || nickname.length > 16) throw badRequest("INVALID_NICKNAME", "닉네임은 2~16자입니다.");
  return { email, nickname, password };
}

export class MemberService {
  constructor(private db: Db, private now: () => Date = () => new Date()) {}

  async signup(input: { email?: string; password?: string; nickname?: string }): Promise<User> {
    const { email, nickname, password } = validateSignup(input);
    const dup = await this.db.query<{ email: string; nickname: string }>(
      "SELECT email, nickname FROM users WHERE email = $1 OR nickname = $2", [email, nickname]);
    if (dup.some((d) => d.email === email)) throw conflict("DUP_EMAIL", "이미 가입된 이메일입니다.");
    if (dup.length) throw conflict("DUP_NICKNAME", "이미 사용 중인 닉네임입니다.");
    const hash = await bcrypt.hash(password, 10);
    const [row] = await this.db.query<UserRow>(
      "INSERT INTO users (email, password_hash, nickname) VALUES ($1,$2,$3) RETURNING *", [email, hash, nickname]);
    return toUser(row);
  }

  async login(emailRaw: string, password: string): Promise<User> {
    const email = (emailRaw ?? "").trim().toLowerCase();
    const [row] = await this.db.query<UserRow>("SELECT * FROM users WHERE email = $1", [email]);
    const fail = new AppError(401, "BAD_CREDENTIALS", "이메일 또는 비밀번호가 맞지 않습니다.");
    if (!row) throw fail;
    const now = this.now();
    if (row.locked_until && new Date(row.locked_until) > now) {
      throw new AppError(423, "LOCKED", `로그인 ${MAX_FAILED_LOGINS}회 실패로 ${LOCK_MINUTES}분간 잠겼습니다.`);
    }
    const ok = await bcrypt.compare(password ?? "", row.password_hash);
    if (!ok) {
      const failed = (row.locked_until ? 0 : row.failed_logins) + 1;
      const lockUntil = failed >= MAX_FAILED_LOGINS ? new Date(now.getTime() + LOCK_MINUTES * 60_000) : null;
      await this.db.query("UPDATE users SET failed_logins = $2, locked_until = $3 WHERE id = $1",
        [row.id, lockUntil ? 0 : failed, lockUntil]);
      throw fail;
    }
    await this.db.query("UPDATE users SET failed_logins = 0, locked_until = NULL WHERE id = $1", [row.id]);
    return toUser(row);
  }

  async get(id: number): Promise<User> {
    const [row] = await this.db.query<UserRow>("SELECT * FROM users WHERE id = $1", [id]);
    if (!row) throw notFound("사용자를 찾을 수 없습니다.");
    return toUser(row);
  }

  async updateProfile(id: number, patch: { nickname?: string; bio?: string; mainPlatform?: string; devMode?: boolean }): Promise<User> {
    const cur = await this.get(id);
    const nickname = patch.nickname?.trim() ?? cur.nickname;
    if (nickname.length < 2 || nickname.length > 16) throw badRequest("INVALID_NICKNAME", "닉네임은 2~16자입니다.");
    if (nickname !== cur.nickname) {
      const dup = await this.db.query("SELECT 1 FROM users WHERE nickname = $1 AND id <> $2", [nickname, id]);
      if (dup.length) throw conflict("DUP_NICKNAME", "이미 사용 중인 닉네임입니다.");
    }
    const bio = (patch.bio ?? cur.bio).slice(0, 200);
    const mainPlatform = patch.mainPlatform ?? cur.mainPlatform;
    if (!(PLATFORMS as readonly string[]).includes(mainPlatform)) throw badRequest("INVALID_PLATFORM", "주 플랫폼 값이 올바르지 않습니다.");
    const devMode = patch.devMode ?? cur.devMode;
    const [row] = await this.db.query<UserRow>(
      "UPDATE users SET nickname=$2, bio=$3, main_platform=$4, dev_mode=$5 WHERE id=$1 RETURNING *",
      [id, nickname, bio, mainPlatform, devMode]);
    return toUser(row);
  }
}
