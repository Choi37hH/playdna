import { handle, requireUser, body } from "@/lib/http";
import { services } from "@/lib/services";

export async function GET() {
  return handle(async () => {
    const uid = await requireUser();
    const { taste } = await services();
    return { ratings: await taste.ratings(uid) };
  });
}

export async function PUT(req: Request) {
  return handle(async () => {
    const uid = await requireUser();
    const { taste } = await services();
    const { gameId, score } = await body<{ gameId: number; score: number }>(req);
    return taste.rate(uid, Number(gameId), Number(score));
  });
}
