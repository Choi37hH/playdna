"use client";
import Link from "next/link";
import { use, useEffect, useState } from "react";
import { api, useMe } from "../../components/ui";
import type { ShowcaseT } from "../../showcase/page";

export default function SharedShowcase({ params }: { params: Promise<{ code: string }> }) {
  const { code } = use(params);
  const me = useMe();
  const [s, setS] = useState<ShowcaseT | null>(null);
  const [err, setErr] = useState("");
  useEffect(() => { api<{ showcase: ShowcaseT }>(`/api/showcases/${code}`).then((d) => setS(d.showcase)).catch((e) => setErr(e.message)); }, [code]);
  if (err) return <p className="err">{err}</p>;
  if (!s) return <p className="sub">불러오는 중…</p>;
  const like = async () => {
    try {
      const r = await api<{ likes: number }>(`/api/showcases/${code}/like`, { method: "POST" });
      setS({ ...s, likes: r.likes });
    } catch (e) { setErr((e as Error).message); }
  };
  return (
    <div className={`card theme-${s.theme}`} style={{ padding: 24 }}>
      <div className="sub">{s.nickname}님의 인생작 전시대</div>
      <h1>{s.title}</h1>
      <ol className="list-plain">
        {s.items.map((i) => (
          <li key={i.slot} className="slot card" style={{ background: "rgba(11,16,32,.55)" }}>
            <span className="no">{i.slot}</span>
            <div><Link href={`/games/${i.game.id}`}><b>{i.game.title}</b></Link> <span className="sub">{i.game.genre}</span><div className="sub">{i.story}</div></div>
          </li>
        ))}
      </ol>
      <div className="row" style={{ marginTop: 12 }}>
        {me ? <button className="btn" onClick={like} style={{ color: "var(--pink)" }}>♥ {s.likes}</button> : <span className="sub">♥ {s.likes}</span>}
        <Link className="btn primary" href={me ? "/showcase" : "/signup"}>나도 전시대 만들기</Link>
      </div>
    </div>
  );
}
