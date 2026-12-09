"use client";
import { useEffect, useState } from "react";
import { api, GameTile, type Game } from "../components/ui";

const PLATFORMS = ["PC", "PS", "Xbox", "Switch", "모바일"];

export default function GamesPage() {
  const [q, setQ] = useState("");
  const [platform, setPlatform] = useState("");
  const [res, setRes] = useState<{ games: Game[]; suggestions: Game[] } | null>(null);
  useEffect(() => {
    const t = setTimeout(() => {
      const p = new URLSearchParams();
      if (q) p.set("q", q);
      if (platform) p.set("platform", platform);
      api(`/api/games?${p}`).then(setRes);
    }, 200); // 입력 중 자동 검색(F-22)
    return () => clearTimeout(t);
  }, [q, platform]);
  return (
    <div>
      <h1>게임 탐색</h1>
      <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="게임 이름, 장르, 태그 (예: 로그라이크, 젤다)" autoFocus />
      <div className="row" style={{ margin: "10px 0" }}>
        <span className={`chip ${platform === "" ? "on" : ""}`} onClick={() => setPlatform("")}>전체</span>
        {PLATFORMS.map((p) => <span key={p} className={`chip ${platform === p ? "on" : ""}`} onClick={() => setPlatform(p)}>{p}</span>)}
      </div>
      {res && res.games.length === 0 && (
        <div className="card">
          <p>검색 결과가 없어요.</p>
          {res.suggestions.length > 0 && <p className="sub">혹시 이 게임을 찾으세요? {res.suggestions.map((g) => <a key={g.id} href={`/games/${g.id}`} className="chip" style={{ marginRight: 6 }}>{g.title}</a>)}</p>}
        </div>
      )}
      <div className="grid">{res?.games.map((g) => <GameTile key={g.id} game={g} />)}</div>
    </div>
  );
}
