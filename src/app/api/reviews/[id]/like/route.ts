import { handle, requireUser, body } from "@/lib/http";
import { services } from "@/lib/services";

export async function POST(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const uid = await requireUser();
    const { community } = await services();
    return community.toggleLike(uid, Number((await ctx.params).id));
  });
}
