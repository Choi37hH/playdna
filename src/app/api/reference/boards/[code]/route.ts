import { handle, requireUser, body } from "@/lib/http";
import { services } from "@/lib/services";

type Ctx = { params: Promise<{ code: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  return handle(async () => {
    const { reference } = await services();
    return { board: await reference.byCode((await ctx.params).code) };
  });
}

export async function DELETE(_req: Request, ctx: Ctx) {
  return handle(async () => {
    const uid = await requireUser();
    const { reference } = await services();
    await reference.deleteBoard(uid, (await ctx.params).code);
  });
}
