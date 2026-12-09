import { handle, requireUser, body } from "@/lib/http";
import { services } from "@/lib/services";

export async function GET() {
  return handle(async () => {
    const uid = await requireUser();
    const { taste } = await services();
    return { recommendations: await taste.recommendations(uid) };
  });
}
