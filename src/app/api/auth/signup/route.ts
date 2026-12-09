import { handle, requireUser, body } from "@/lib/http";
import { services } from "@/lib/services";
import { setSessionCookie } from "@/lib/session";

export async function POST(req: Request) {
  return handle(async () => {
    const { member } = await services();
    const user = await member.signup(await body(req));
    await setSessionCookie(user.id);
    return { user };
  });
}
