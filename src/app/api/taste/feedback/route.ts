import { handle, requireUser, body } from "@/lib/http";
import { services } from "@/lib/services";

export async function POST(req: Request) {
  return handle(async () => {
    const uid = await requireUser();
    const { taste } = await services();
    const { gameId, kind } = await body<{ gameId: number; kind: "wish" | "pass" }>(req);
    await taste.feedback(uid, Number(gameId), kind);
    return { recommendations: await taste.recommendations(uid) };
  });
}

export async function DELETE(req: Request) {
  return handle(async () => {
    const uid = await requireUser();
    const { taste } = await services();
    await taste.undoFeedback(uid, Number(new URL(req.url).searchParams.get("gameId")));
    return { recommendations: await taste.recommendations(uid) };
  });
}
