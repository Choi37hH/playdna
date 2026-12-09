import { handle, body } from "@/lib/http";
import { services } from "@/lib/services";

export async function POST(req: Request) {
  return handle(async () => {
    const { text } = await body<{ text: string }>(req);
    const { reference } = await services();
    return reference.fromKeywords(text);
  });
}
