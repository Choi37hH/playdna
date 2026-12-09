import { handle, requireUser, body } from "@/lib/http";
import { services } from "@/lib/services";
import { currentUserId } from "@/lib/session";

export async function GET() {
  return handle(async () => {
    const uid = await currentUserId();
    if (!uid) return { user: null };
    const { member } = await services();
    try {
      return { user: await member.get(uid) };
    } catch {
      return { user: null };
    }
  });
}

export async function PATCH(req: Request) {
  return handle(async () => {
    const uid = await requireUser();
    const { member } = await services();
    return { user: await member.updateProfile(uid, await body(req)) };
  });
}
