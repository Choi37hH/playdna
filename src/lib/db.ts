/**
 * Data 계층의 공통 DB 접근 모듈.
 * - 운영: DATABASE_URL(또는 POSTGRES_URL)이 있으면 PostgreSQL(Neon/Supabase)에 TCP 드라이버로 접속
 * - 개발·테스트: 없으면 프로세스 안의 PGlite(WASM PostgreSQL)를 사용
 * 서비스 계층은 Db 인터페이스만 알고, 어떤 DB인지 모른다(정보 은닉).
 */
import { SCHEMA_SQL } from "./schema";
import { seedGames } from "@/modules/catalog/seed";

export interface Db {
  query<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T[]>;
}

let instance: Promise<Db> | null = null;

export function connectionString(): string | undefined {
  return process.env.DATABASE_URL || process.env.POSTGRES_URL || undefined;
}

async function createPostgres(url: string): Promise<Db> {
  const { default: postgres } = await import("postgres");
  const sql = postgres(url, { max: 3, idle_timeout: 20, prepare: false });
  return {
    async query<T>(text: string, params: unknown[] = []) {
      const rows = await sql.unsafe(text, params as never[]);
      return rows as unknown as T[];
    },
  };
}

export async function createMemoryDb(): Promise<Db> {
  const { PGlite } = await import("@electric-sql/pglite");
  const pg = new PGlite();
  return {
    async query<T>(text: string, params: unknown[] = []) {
      const res = await pg.query(text, params);
      return res.rows as T[];
    },
  };
}

/** 스키마 생성(멱등)과 게임 시드 데이터 적재 */
export async function migrate(db: Db): Promise<void> {
  for (const stmt of SCHEMA_SQL.split(";").map((s) => s.trim()).filter(Boolean)) {
    await db.query(stmt);
  }
  await seedGames(db);
}

export function getDb(): Promise<Db> {
  if (!instance) {
    instance = (async () => {
      const url = connectionString();
      const db = url ? await createPostgres(url) : await createMemoryDb();
      await migrate(db);
      return db;
    })().catch((e) => {
      instance = null;
      throw e;
    });
  }
  return instance;
}
