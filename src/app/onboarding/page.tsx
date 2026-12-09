"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, RequireLogin } from "../components/ui";

interface Q { no: number; text: string; choices: string[] }

function Survey() {
  const router = useRouter();
  const [qs, setQs] = useState<Q[]>([]);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [i, setI] = useState(0);
  useEffect(() => {
    api<{ questions: Q[]; answers: Record<number, number> }>("/api/taste/survey").then((d) => {
      setQs(d.questions);
      setAnswers(d.answers);
      // 중간에 나갔다면 첫 미응답 문항부터 이어하기(F-31 A1)
      const firstOpen = d.questions.findIndex((q) => d.answers[q.no] === undefined);
      setI(firstOpen === -1 ? 0 : firstOpen);
    });
  }, []);
  if (!qs.length) return <p className="sub">불러오는 중…</p>;
  const q = qs[i];
  const pick = async (c: number) => {
    setAnswers({ ...answers, [q.no]: c });
    await api("/api/taste/survey", { method: "PUT", body: { answers: { [q.no]: c } } });
    if (i < qs.length - 1) setI(i + 1);
    else router.push("/onboarding/rate");
  };
  return (
    <div>
      <div className="between"><span className="sub">성향 테스트</span><span className="sub">{i + 1} / {qs.length}</span></div>
      <div className="progress" style={{ margin: "8px 0 16px" }}><div style={{ width: `${((i + 1) / qs.length) * 100}%` }} /></div>
      <h1>Q{q.no}. {q.text}</h1>
      {q.choices.map((c, idx) => (
        <button key={idx} className={`choice ${answers[q.no] === idx ? "on" : ""}`} onClick={() => pick(idx)}>{c}</button>
      ))}
      <div className="row" style={{ marginTop: 16 }}>
        {i > 0 && <button className="btn small" onClick={() => setI(i - 1)}>← 이전</button>}
        <span className="sub">답할 때마다 저장돼요. 나갔다 와도 이어서 할 수 있어요.</span>
      </div>
    </div>
  );
}

export default function Page() {
  return <RequireLogin>{() => <Survey />}</RequireLogin>;
}
