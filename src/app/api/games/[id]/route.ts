import { handle } from "@/lib/http";
import { services } from "@/lib/services";
import { currentUserId } from "@/lib/session";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const id = Number((await ctx.params).id);
    const uid = (await currentUserId()) ?? 0;
    const s = await services();
    const detail = await s.catalog.detail(id);
    const reviews = await s.community.feed({ gameId: id, viewerId: uid, limit: 30 });
    let myRating = 0;
    if (uid) myRating = (await s.taste.ratings(uid)).find((r) => r.gameId === id)?.score ?? 0;
    return { ...detail, reviews, myRating };
  });
}
