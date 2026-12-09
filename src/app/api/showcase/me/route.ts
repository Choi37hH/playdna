import { handle, requireUser, body } from "@/lib/http";
import { services } from "@/lib/services";

export async function GET() {
  return handle(async () => {
    const uid = await requireUser();
    const { showcase } = await services();
    return { showcase: await showcase.mine(uid) };
  });
}

export async function PATCH(req: Request) {
  return handle(async () => {
    const uid = await requireUser();
    const { showcase } = await services();
    return { showcase: await showcase.update(uid, await body(req)) };
  });
}
