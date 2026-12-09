"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, Radar, RequireLogin } from "../components/ui";

interface Dna { scores: Record<string, number>; typeName: string; answered: number; rated: number; axes: { key: string; label: string }[] }

function DnaView() {
  const [d, setD] = useState<Dna | null>(null);
  const [copied, setCopied] = useState(false);
  useEffect(() => { api<Dna>("/api/taste/dna").then(setD); }, []);
  if (!d) return <p className="sub">분석 중…</p>;
  const sorted = [...d.axes].sort((a, b) => d.scores[b.key] - d.scores[a.key]);
  const share = async () => {
    const text = `나의 플레이DNA는 '${d.typeName}' (${sorted.slice(0, 3).map((a) => `${a.label} ${d.scores[a.key]}`).join(" · ")}) ${location.origin}`;
    await navigator.clipboard?.writeText(text);
    setCopied(true);
  };
  return (
    <div>
      <div className="card" style={{ textAlign: "center", background: "linear-gradient(160deg,#2e1065,#0b1020)" }}>
        <div className="sub">나의 플레이 DNA</div>
        <h1 style={{ fontSize: 28, margin: "4px 0" }}>{d.typeName}</h1>
        <Radar scores={d.scores} labels={d.axes} size={260} />
        <div className="sub">성향 테스트 {d.answered}/12 · 평가한 게임 {d.rated}개 기준</div>
      </div>
      <h2>축별 점수</h2>
      {sorted.map((a) => (
        <div key={a.key} style={{ marginBottom: 8 }}>
          <div className="between"><span>{a.label}</span><b>{d.scores[a.key]}</b></div>
          <div className="progress"><div style={{ width: `${d.scores[a.key]}%` }} /></div>
        </div>
      ))}
      <div className="row" style={{ marginTop: 16 }}>
        <Link className="btn primary" href="/">추천 보러 가기</Link>
        <button className="btn" onClick={share}>{copied ? "복사됨!" : "결과 공유 문구 복사"}</button>
        <Link className="btn ghost" href="/onboarding">테스트 다시 하기</Link>
      </div>
    </div>
  );
}

export default function Page() {
  return <RequireLogin>{() => <DnaView />}</RequireLogin>;
}
