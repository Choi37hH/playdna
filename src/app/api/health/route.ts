import { handle } from "@/lib/http";
import { getDb, connectionString } from "@/lib/db";

/** 운영 모니터링용 헬스체크: DB 연결과 게임 수 확인 */
export async function GET() {
  return handle(async () => {
    const db = await getDb();
    const [r] = await db.query<{ n: number }>("SELECT COUNT(*)::int AS n FROM games");
    return { status: "ok", db: connectionString() ? "postgres" : "pglite", games: Number(r.n), time: new Date().toISOString() };
  });
}
