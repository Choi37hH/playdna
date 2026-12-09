import { handle } from "@/lib/http";
import { services } from "@/lib/services";

export async function GET(req: Request) {
  return handle(async () => {
    const { reference } = await services();
    return reference.similar(Number(new URL(req.url).searchParams.get("gameId")));
  });
}
