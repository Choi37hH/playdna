import { handle } from "@/lib/http";
import { services } from "@/lib/services";

export async function GET(_req: Request, ctx: { params: Promise<{ code: string }> }) {
  return handle(async () => {
    const { showcase } = await services();
    return { showcase: await showcase.byCode((await ctx.params).code) };
  });
}
