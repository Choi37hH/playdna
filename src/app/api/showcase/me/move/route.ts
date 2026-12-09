import { handle, requireUser, body } from "@/lib/http";
import { services } from "@/lib/services";

export async function POST(req: Request) {
  return handle(async () => {
    const uid = await requireUser();
    const { showcase } = await services();
    const { slot, dir } = await body<{ slot: number; dir: number }>(req);
    return { showcase: await showcase.move(uid, Number(slot), dir < 0 ? -1 : 1) };
  });
}
