import { handle } from "@/lib/http";
import { services } from "@/lib/services";

export async function GET(req: Request) {
  return handle(async () => {
    const tags = (new URL(req.url).searchParams.get("tags") ?? "").split(",").filter(Boolean);
    const { reference } = await services();
    return reference.search(tags);
  });
}
