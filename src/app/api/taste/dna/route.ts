import { handle, requireUser, body } from "@/lib/http";
import { services } from "@/lib/services";
import { AXES, AXIS_LABEL } from "@/modules/catalog/axes";

export async function GET() {
  return handle(async () => {
    const uid = await requireUser();
    const { taste } = await services();
    return { ...(await taste.analyze(uid)), axes: AXES.map((a) => ({ key: a, label: AXIS_LABEL[a] })) };
  });
}
