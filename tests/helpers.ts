import { createMemoryDb, migrate, type Db } from "@/lib/db";
import { MemberService } from "@/modules/member/service";

/** 테스트마다 깨끗한 인메모리 PostgreSQL(PGlite)을 만든다 */
export async function freshDb(): Promise<Db> {
  const db = await createMemoryDb();
  await migrate(db);
  return db;
}

export async function makeUser(db: Db, name = "tester") {
  return new MemberService(db).signup({ email: `${name}@test.com`, password: "password123", nickname: name });
}
