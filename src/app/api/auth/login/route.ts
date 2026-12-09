import { handle, requireUser, body } from "@/lib/http";
import { services } from "@/lib/services";
import { setSessionCookie } from "@/lib/session";

export async function POST(req: Request) {
  return handle(async () => {
    const { email, password } = await body<{ email: string; password: string }>(req);
    const { member } = await services();
    const user = await member.login(email, password);
    await setSessionCookie(user.id);
    return { user };
  });
}
