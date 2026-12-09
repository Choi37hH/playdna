import { handle, requireUser, body } from "@/lib/http";
import { services } from "@/lib/services";
import { currentUserId } from "@/lib/session";

export async function GET(req: Request) {
  return handle(async () => {
    const p = new URL(req.url).searchParams;
    const { community } = await services();
    const viewerId = (await currentUserId()) ?? 0;
    const mine = p.get("mine") === "1";
    return {
      reviews: await community.feed({
        tab: p.get("tab") === "popular" ? "popular" : "latest",
        gameId: p.get("gameId") ? Number(p.get("gameId")) : undefined,
        userId: mine ? viewerId || -1 : undefined,
        viewerId,
        offset: Number(p.get("offset") ?? 0),
      }),
    };
  });
}

export async function POST(req: Request) {
  return handle(async () => {
    const uid = await requireUser();
    const { community } = await services();
    return { review: await community.create(uid, await body(req)) };
  });
}
