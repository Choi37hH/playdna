import { handle, requireUser, body } from "@/lib/http";
import { services } from "@/lib/services";

export async function PUT(req: Request) {
  return handle(async () => {
    const uid = await requireUser();
    const { showcase } = await services();
    const b = await body<{ slot?: number; gameId: number; story?: string }>(req);
    return { showcase: await showcase.putItem(uid, { slot: b.slot ? Number(b.slot) : undefined, gameId: Number(b.gameId), story: b.story }) };
  });
}

export async function DELETE(req: Request) {
  return handle(async () => {
    const uid = await requireUser();
    const { showcase } = await services();
    return { showcase: await showcase.removeItem(uid, Number(new URL(req.url).searchParams.get("slot"))) };
  });
}
