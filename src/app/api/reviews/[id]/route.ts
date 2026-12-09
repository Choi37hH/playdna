import { handle, requireUser, body } from "@/lib/http";
import { services } from "@/lib/services";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, ctx: Ctx) {
  return handle(async () => {
    const uid = await requireUser();
    const { community } = await services();
    return { review: await community.update(uid, Number((await ctx.params).id), await body(req)) };
  });
}

export async function DELETE(_req: Request, ctx: Ctx) {
  return handle(async () => {
    const uid = await requireUser();
    const { community } = await services();
    await community.remove(uid, Number((await ctx.params).id));
  });
}
