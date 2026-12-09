"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, useMe } from "../components/ui";
import type { ShowcaseT } from "../showcase/page";

export default function Browse() {
  const me = useMe();
  const [sort, setSort] = useState<"popular" | "similar">("popular");
  const [d, setD] = useState<{ showcases: ShowcaseT[]; similarity: Record<number, number> } | null>(null);
  useEffect(() => { api(`/api/showcases?sort=${sort}`).then(setD); }, [sort]);
  return (
    <div>
      <div className="between"><h1>인생작 전시대</h1>{me && <Link className="btn small primary" href="/showcase">내 전시대</Link>}</div>
      <div className="row" style={{ marginBottom: 10 }}>
        <span className={`chip ${sort === "popular" ? "on" : ""}`} onClick={() => setSort("popular")}>인기순</span>
        {me && <span className={`chip ${sort === "similar" ? "on" : ""}`} onClick={() => setSort("similar")}>나와 비슷한 취향순</span>}
      </div>
      {d && d.showcases.length === 0 && <p className="sub">아직 공개된 전시대가 없어요. 첫 전시대를 만들어 보세요!</p>}
      {d?.showcases.map((s) => (
        <Link key={s.id} href={`/s/${s.shareCode}`} className={`card theme-${s.theme}`} style={{ display: "block" }}>
          <div className="between"><b>{s.title}</b><span className="sub">♥ {s.likes}{me && d.similarity[s.userId] ? ` · 취향 ${d.similarity[s.userId]}%` : ""}</span></div>
          <div className="sub">{s.nickname}</div>
          <ol style={{ margin: "8px 0 0", paddingLeft: 20 }}>{s.items.map((i) => <li key={i.slot}>{i.game.title}{i.story && <span className="sub"> — {i.story}</span>}</li>)}</ol>
        </Link>
      ))}
    </div>
  );
}
