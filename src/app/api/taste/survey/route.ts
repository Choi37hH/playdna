import { handle, requireUser, body } from "@/lib/http";
import { services } from "@/lib/services";
import { QUESTIONS } from "@/modules/taste/survey";

export async function GET() {
  return handle(async () => {
    const uid = await requireUser();
    const { taste } = await services();
    return { questions: QUESTIONS.map((q) => ({ no: q.no, text: q.text, choices: q.choices.map((c) => c.label) })), answers: await taste.answers(uid) };
  });
}

export async function PUT(req: Request) {
  return handle(async () => {
    const uid = await requireUser();
    const { taste } = await services();
    const { answers } = await body<{ answers: Record<string, number> }>(req);
    return taste.saveAnswers(uid, answers ?? {});
  });
}
