import { handle, requireUser, body } from "@/lib/http";
import { services } from "@/lib/services";

export async function GET() {
  return handle(async () => {
    const uid = await requireUser();
    const { reference } = await services();
    return { boards: await reference.boards(uid) };
  });
}

export async function POST(req: Request) {
  return handle(async () => {
    const uid = await requireUser();
    const { reference } = await services();
    const { name } = await body<{ name: string }>(req);
    return { board: await reference.createBoard(uid, name) };
  });
}
