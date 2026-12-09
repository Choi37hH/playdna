import { handle } from "@/lib/http";
import { services } from "@/lib/services";
import { currentUserId } from "@/lib/session";

export async function GET(req: Request) {
  return handle(async () => {
    const sort = new URL(req.url).searchParams.get("sort");
    const s = await services();
    let list = await s.showcase.listPublic();
    const uid = await currentUserId();
    let similarity: Record<number, number> = {};
    if (uid) {
      const sim = await s.taste.similarityTo(uid, list.map((x) => x.userId));
      similarity = Object.fromEntries([...sim].map(([k, v]) => [k, Math.round(v * 100)]));
      if (sort === "similar") list = [...list].sort((a, b) => (similarity[b.userId] ?? 0) - (similarity[a.userId] ?? 0));
    }
    return { showcases: list, similarity };
  });
}
