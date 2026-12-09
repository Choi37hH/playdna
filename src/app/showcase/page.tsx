"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, GamePicker, RequireLogin, type Game } from "../components/ui";

export interface ShowcaseT { id: number; userId: number; nickname: string; title: string; theme: string; isPublic: boolean; shareCode: string; likes: number; items: { slot: number; story: string; game: Game }[] }
const THEMES = [{ v: "night", l: "나이트" }, { v: "neon", l: "네온" }, { v: "sunset", l: "선셋" }, { v: "forest", l: "포레스트" }];

function Editor() {
  const [s, setS] = useState<ShowcaseT | null>(null);
  const [err, setErr] = useState("");
  const [pending, setPending] = useState<Game | null>(null);
  const [story, setStory] = useState("");
  const [copied, setCopied] = useState(false);
  useEffect(() => { api<{ showcase: ShowcaseT }>("/api/showcase/me").then((d) => setS(d.showcase)); }, []);
  const run = async (p: Promise<{ showcase: ShowcaseT }>) => {
    setErr("");
    try { setS((await p).showcase); } catch (e) { setErr((e as Error).message); }
  };
  if (!s) return <p className="sub">불러오는 중…</p>;
  const full = s.items.length >= 5;
  const add = (slot?: number) => {
    if (!pending) return;
    run(api("/api/showcase/me/items", { method: "PUT", body: { gameId: pending.id, story, slot } })).then(() => { setPending(null); setStory(""); });
  };
  const link = typeof window !== "undefined" ? `${location.origin}/s/${s.shareCode}` : "";
  return (
    <div>
      <div className={`card theme-${s.theme}`}>
        <input className="input" style={{ fontSize: 18, fontWeight: 800, background: "transparent", border: 0, padding: 0 }} defaultValue={s.title}
          onBlur={(e) => e.target.value !== s.title && run(api("/api/showcase/me", { method: "PATCH", body: { title: e.target.value } }))} />
        <div className="sub">♥ {s.likes} · {s.isPublic ? "공개" : "비공개(링크로만 볼 수 있음)"}</div>
        <ul className="list-plain" style={{ marginTop: 10 }}>
          {[1, 2, 3, 4, 5].map((slot) => {
            const it = s.items.find((i) => i.slot === slot);
            return (
              <li key={slot} className="slot card" style={{ background: "rgba(11,16,32,.55)" }}>
                <span className="no">{slot}</span>
                <div style={{ flex: 1 }}>
                  {it ? <><Link href={`/games/${it.game.id}`}><b>{it.game.title}</b></Link><div className="sub">{it.story || "사연 없음"}</div></> : <span className="sub">빈 슬롯</span>}
                </div>
                {it && <div className="row">
                  <button className="btn small" aria-label="위로" onClick={() => run(api("/api/showcase/me/move", { body: { slot, dir: -1 } }))}>↑</button>
                  <button className="btn small" aria-label="아래로" onClick={() => run(api("/api/showcase/me/move", { body: { slot, dir: 1 } }))}>↓</button>
                  <button className="btn small danger" onClick={() => run(api(`/api/showcase/me/items?slot=${slot}`, { method: "DELETE" }))}>빼기</button>
                </div>}
                {!it && pending && <button className="btn small primary" onClick={() => add(slot)}>여기에</button>}
                {it && pending && full && <button className="btn small primary" onClick={() => add(slot)}>교체</button>}
              </li>
            );
          })}
        </ul>
      </div>
      <h2>인생작 추가</h2>
      {pending ? (
        <div className="card">
          <b>{pending.title}</b>
          <input className="input" style={{ marginTop: 8 }} maxLength={50} value={story} onChange={(e) => setStory(e.target.value)} placeholder="한 줄 사연 (50자)" />
          <div className="row" style={{ marginTop: 8 }}>
            {!full && <button className="btn primary" onClick={() => add()}>빈 슬롯에 걸기</button>}
            {full && <span className="sub">전시대가 가득 찼어요. 위에서 교체할 슬롯을 고르세요.</span>}
            <button className="btn ghost" onClick={() => setPending(null)}>취소</button>
          </div>
        </div>
      ) : <GamePicker onPick={setPending} placeholder="인생 게임을 검색하세요" />}
      {err && <div className="err">{err}</div>}
      <h2>꾸미기·공유</h2>
      <div className="card">
        <div className="row">{THEMES.map((t) => <span key={t.v} className={`chip ${s.theme === t.v ? "on" : ""}`} onClick={() => run(api("/api/showcase/me", { method: "PATCH", body: { theme: t.v } }))}>{t.l}</span>)}</div>
        <label className="sub" style={{ display: "block", marginTop: 10 }}>
          <input type="checkbox" checked={s.isPublic} onChange={(e) => run(api("/api/showcase/me", { method: "PATCH", body: { isPublic: e.target.checked } }))} /> 전시대 둘러보기에 공개
        </label>
        <div className="row" style={{ marginTop: 10 }}>
          <input className="input" readOnly value={link} style={{ flex: 1 }} />
          <button className="btn small" onClick={() => { navigator.clipboard?.writeText(link); setCopied(true); }}>{copied ? "복사됨" : "링크 복사"}</button>
        </div>
      </div>
    </div>
  );
}

export default function Page() {
  return (<><h1>내 인생작 전시대</h1><RequireLogin>{() => <Editor />}</RequireLogin></>);
}
