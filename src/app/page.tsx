"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { api, GameTile, Radar, useMe, useToast, type Game, type Me } from "./components/ui";

interface Rec { game: Game; match: number; reason: string }
interface Dna { scores: Record<string, number>; typeName: string; answered: number; rated: number; axes: { key: string; label: string }[] }

function Landing() {
  return (
    <div>
      <div className="card" style={{ background: "linear-gradient(135deg,#2e1065,#0c4a6e)", padding: 24 }}>
        <h1 style={{ fontSize: 26 }}>나의 게임 취향,<br />DNA로 읽어 드려요</h1>
        <p className="sub" style={{ color: "#cbd5ff" }}>12문항 성향 테스트와 해 본 게임 별점으로 6축 플레이 DNA를 만들고, 이유와 함께 다음 게임을 추천합니다. 인생작 전시대로 나를 소개하고, 리뷰로 이야기를 나눠 보세요.</p>
        <div className="row" style={{ marginTop: 12 }}>
          <Link className="btn primary" href="/signup">3분 만에 시작하기</Link>
          <Link className="btn" href="/login">로그인</Link>
        </div>
      </div>
      <h2>둘러보기</h2>
      <div className="row">
        <Link className="btn" href="/games">게임 탐색</Link>
        <Link className="btn" href="/showcases">인생작 전시대</Link>
        <Link className="btn" href="/feed">리뷰 피드</Link>
      </div>
    </div>
  );
}

function Home({ me }: { me: Me }) {
  const [dna, setDna] = useState<Dna | null>(null);
  const [recs, setRecs] = useState<Rec[] | null>(null);
  const [busy, setBusy] = useState(false);
  const { show, node } = useToast();

  const load = useCallback(async () => {
    const [d, r] = await Promise.all([api<Dna>("/api/taste/dna"), api<{ recommendations: Rec[] }>("/api/taste/recommendations")]);
    setDna(d);
    setRecs(r.recommendations);
  }, []);
  useEffect(() => { load(); }, [load]);

  const feedback = async (g: Game, kind: "wish" | "pass") => {
    setBusy(true);
    try {
      const r = await api<{ recommendations: Rec[] }>("/api/taste/feedback", { body: { gameId: g.id, kind } });
      setRecs(r.recommendations);
      show(kind === "wish" ? `'${g.title}' 찜했어요` : `'${g.title}' 관심 없음`, async () => {
        const u = await api<{ recommendations: Rec[] }>(`/api/taste/feedback?gameId=${g.id}`, { method: "DELETE" });
        setRecs(u.recommendations);
      });
    } finally { setBusy(false); }
  };

  if (!dna || !recs) return <p className="sub">추천을 만드는 중…</p>;
  const [top, ...rest] = recs;
  return (
    <div>
      {dna.answered === 0 ? (
        <div className="card" style={{ background: "linear-gradient(135deg,#2e1065,#151b31)" }}>
          <h3>{me.nickname}님, 플레이 DNA부터 만들어 볼까요?</h3>
          <p className="sub">성향 테스트 12문항 + 해 본 게임 별점 5개면 맞춤 추천이 시작돼요.</p>
          <Link className="btn primary" href="/onboarding">성향 테스트 시작</Link>
        </div>
      ) : (
        <Link href="/dna" className="card row" style={{ background: "linear-gradient(135deg,#2e1065,#151b31)", flexWrap: "nowrap" }}>
          <Radar scores={dna.scores} labels={dna.axes} size={96} showLabels={false} />
          <div>
            <div className="sub">나의 플레이 DNA</div>
            <div style={{ fontSize: 20, fontWeight: 800 }}>{dna.typeName}</div>
            <div className="row" style={{ marginTop: 6 }}>
              {[...dna.axes].sort((a, b) => dna.scores[b.key] - dna.scores[a.key]).slice(0, 2).map((a, i) => (
                <span key={a.key} className={`badge ${i ? "c" : "v"}`}>{a.label} {dna.scores[a.key]}</span>
              ))}
            </div>
            <div className="sub" style={{ marginTop: 4 }}>리포트 보기 ›{dna.rated < 5 && " · 별점 " + dna.rated + "/5"}</div>
          </div>
        </Link>
      )}
      <div className="between"><h2>오늘의 추천</h2><button className="btn small ghost" onClick={load}>↻ 새로고침</button></div>
      {top && (
        <div className="card hero-rec">
          <GameTile game={top.game} big badge={top.match ? <span className="badge c" style={{ background: "#04111acc" }}>일치 {top.match}%</span> : undefined} />
          <div className="reason"><b>추천 이유</b> · {top.reason}</div>
          <div className="row" style={{ marginTop: 10 }}>
            <button className="btn primary" style={{ flex: 1 }} disabled={busy} onClick={() => feedback(top.game, "wish")}>♡ 찜하기</button>
            <button className="btn" style={{ flex: 1 }} disabled={busy} onClick={() => feedback(top.game, "pass")}>관심 없음</button>
          </div>
        </div>
      )}
      <h2>이어서 추천</h2>
      <ul className="list-plain">
        {rest.map((r) => (
          <li key={r.game.id} className="card">
            <div className="between">
              <Link href={`/games/${r.game.id}`}><b>{r.game.title}</b> <span className="sub">{r.game.genre}</span></Link>
              {r.match > 0 && <span className="badge c">{r.match}%</span>}
            </div>
            <div className="sub">{r.reason}</div>
            <div className="row" style={{ marginTop: 6 }}>
              <button className="btn small" disabled={busy} onClick={() => feedback(r.game, "wish")}>♡ 찜</button>
              <button className="btn small ghost" disabled={busy} onClick={() => feedback(r.game, "pass")}>관심 없음</button>
            </div>
          </li>
        ))}
      </ul>
      {node}
    </div>
  );
}

export default function Page() {
  const me = useMe();
  if (me === undefined) return <p className="sub">불러오는 중…</p>;
  return me ? <Home me={me} /> : <Landing />;
}
