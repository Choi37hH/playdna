import { handle, requireUser, body } from "@/lib/http";
import { services } from "@/lib/services";

type Ctx = { params: Promise<{ code: string }> };

export async function PUT(req: Request, ctx: Ctx) {
  return handle(async () => {
    const uid = await requireUser();
    const { reference } = await services();
    const { gameId, memo } = await body<{ gameId: number; memo: string }>(req);
    return { board: await reference.addItem(uid, (await ctx.params).code, Number(gameId), memo ?? "") };
  });
}

export async function DELETE(req: Request, ctx: Ctx) {
  return handle(async () => {
    const uid = await requireUser();
    const { reference } = await services();
    return { board: await reference.removeItem(uid, (await ctx.params).code, Number(new URL(req.url).searchParams.get("gameId"))) };
  });
}
