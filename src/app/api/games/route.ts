import { handle } from "@/lib/http";
import { services } from "@/lib/services";

export async function GET(req: Request) {
  return handle(async () => {
    const p = new URL(req.url).searchParams;
    const { catalog } = await services();
    if (p.get("popular")) return { games: await catalog.popular(Number(p.get("limit") ?? 20)) };
    return catalog.search({
      q: p.get("q") ?? undefined, genre: p.get("genre") ?? undefined, platform: p.get("platform") ?? undefined,
      limit: Number(p.get("limit") ?? 50),
    });
  });
}
