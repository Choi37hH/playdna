"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, GamePicker, RequireLogin, Stars, type Game } from "../../components/ui";

function Rate() {
  const [games, setGames] = useState<Game[]>([]);
  const [ratings, setRatings] = useState<Record<number, number>>({});
  useEffect(() => {
    api<{ games: Game[] }>("/api/games?popular=1&limit=24").then((d) => setGames(d.games));
    api<{ ratings: { gameId: number; score: number }[] }>("/api/taste/ratings").then((d) =>
      setRatings(Object.fromEntries(d.ratings.map((r) => [r.gameId, r.score]))));
  }, []);
  const rate = async (g: Game, score: number) => {
    setRatings((r) => ({ ...r, [g.id]: score }));
    await api("/api/taste/ratings", { method: "PUT", body: { gameId: g.id, score } });
  };
  const count = Object.values(ratings).filter((v) => v > 0).length;
  return (
    <div>
      <h1>해 본 게임에 별점을 주세요</h1>
      <p className="sub">최소 5개를 평가하면 추천이 정확해져요. 안 해 본 게임은 넘어가세요.</p>
      <div className="progress" style={{ margin: "8px 0" }}><div style={{ width: `${Math.min(100, (count / 5) * 100)}%` }} /></div>
      <div className="between"><span className="ok">{count}개 평가</span>
        <Link className="btn primary" href="/dna" onClick={(e) => { if (count < 5 && !confirm(`${count}개만 평가했어요. 추천 정확도가 낮을 수 있는데 계속할까요?`)) e.preventDefault(); }}>결과 보기 →</Link>
      </div>
      <div style={{ margin: "12px 0" }}><GamePicker placeholder="목록에 없으면 검색해서 추가" onPick={(g) => setGames((gs) => gs.some((x) => x.id === g.id) ? gs : [g, ...gs])} /></div>
      <div className="grid">
        {games.map((g) => (
          <div key={g.id} className="card" style={{ padding: 10 }}>
            <b style={{ fontSize: 14 }}>{g.title}</b>
            <div className="sub">{g.genre}</div>
            <Stars value={ratings[g.id] ?? 0} onChange={(v) => rate(g, v)} />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Page() {
  return <RequireLogin>{() => <Rate />}</RequireLogin>;
}
