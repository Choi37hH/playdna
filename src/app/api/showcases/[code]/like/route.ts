import { handle, requireUser, body } from "@/lib/http";
import { services } from "@/lib/services";

export async function POST(_req: Request, ctx: { params: Promise<{ code: string }> }) {
  return handle(async () => {
    const uid = await requireUser();
    const { showcase } = await services();
    return showcase.toggleLike(uid, (await ctx.params).code);
  });
}
