"use client";
import { use, useCallback, useEffect, useState } from "react";
import { api, GameTile, ReviewCard, Stars, useMe, type Game, type Review } from "../../components/ui";

interface Detail { game: Game; avgScore: number | null; reviewCount: number; showcaseCount: number; reviews: Review[]; myRating: number }

function ReviewForm({ gameId, mine, onSaved }: { gameId: number; mine?: Review; onSaved: () => void }) {
  const [f, setF] = useState({ score: mine?.score ?? 0, oneLiner: mine?.oneLiner ?? "", body: mine?.body ?? "", playHours: mine?.playHours ?? 0, spoiler: mine?.spoiler ?? false });
  const [err, setErr] = useState("");
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    try {
      if (mine) await api(`/api/reviews/${mine.id}`, { method: "PATCH", body: f });
      else await api("/api/reviews", { body: { ...f, gameId } });
      onSaved();
    } catch (e) { setErr((e as Error).message); }
  };
  return (
    <form className="card" id="review" onSubmit={save}>
      <h3>{mine ? "내 리뷰 수정" : "리뷰 쓰기"}</h3>
      <Stars value={f.score} onChange={(v) => setF({ ...f, score: v })} />
      <label className="f">한줄평</label>
      <input className="input" maxLength={60} value={f.oneLiner} onChange={(e) => setF({ ...f, oneLiner: e.target.value })} placeholder="이 게임을 한 줄로" />
      <label className="f">본문 (선택)</label>
      <textarea className="input" rows={4} value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} />
      <div className="row" style={{ marginTop: 8 }}>
        <label className="sub">플레이 시간 <input className="input" style={{ width: 90, display: "inline-block" }} type="number" min={0} value={f.playHours} onChange={(e) => setF({ ...f, playHours: Number(e.target.value) })} /> 시간</label>
        <label className="sub"><input type="checkbox" checked={f.spoiler} onChange={(e) => setF({ ...f, spoiler: e.target.checked })} /> 스포일러 포함</label>
      </div>
      {err && <div className="err">{err}</div>}
      <button className="btn primary" style={{ marginTop: 10 }}>{mine ? "수정 저장" : "리뷰 등록"}</button>
    </form>
  );
}

export default function GameDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const me = useMe();
  const [d, setD] = useState<Detail | null>(null);
  const [msg, setMsg] = useState("");
  const [story, setStory] = useState("");
  const load = useCallback(() => api<Detail>(`/api/games/${id}`).then(setD), [id]);
  useEffect(() => { load(); }, [load]);
  if (!d) return <p className="sub">불러오는 중…</p>;
  const g = d.game;
  const mine = me ? d.reviews.find((r) => r.userId === me.id) : undefined;
  const rate = async (v: number) => {
    await api("/api/taste/ratings", { method: "PUT", body: { gameId: g.id, score: v } });
    setD({ ...d, myRating: v });
  };
  const toShowcase = async () => {
    try {
      await api("/api/showcase/me/items", { method: "PUT", body: { gameId: g.id, story } });
      setMsg("인생작 전시대에 걸었어요!");
    } catch (e) { setMsg((e as Error).message); }
  };
  const wish = async () => {
    await api("/api/taste/feedback", { body: { gameId: g.id, kind: "wish" } });
    setMsg("찜 목록에 담았어요.");
  };
  return (
    <div>
      <GameTile game={g} big />
      <div className="card" style={{ marginTop: 10 }}>
        <div className="row">
          <span style={{ color: "var(--star)", fontWeight: 800 }}>★ {d.avgScore ?? "-"}</span>
          <span className="sub">리뷰 {d.reviewCount}개 · 인생작으로 꼽은 사람 {d.showcaseCount}명</span>
        </div>
        <div className="sub" style={{ marginTop: 6 }}>플랫폼: {g.platforms.join(", ")}</div>
        <div className="row" style={{ marginTop: 6 }}>{g.tags.map((t) => <span key={t} className="chip">{t}</span>)}</div>
      </div>
      {me && (
        <div className="card">
          <div className="between"><span>내 별점</span><Stars value={d.myRating} onChange={rate} /></div>
          <label className="f">인생작 사연 (50자, 선택)</label>
          <input className="input" maxLength={50} value={story} onChange={(e) => setStory(e.target.value)} placeholder="이 게임이 인생작인 이유" />
          <div className="row" style={{ marginTop: 8 }}>
            <button className="btn primary" onClick={toShowcase}>▦ 인생작 전시대에 걸기</button>
            <button className="btn" onClick={wish}>♡ 찜</button>
          </div>
          {msg && <div className="ok" style={{ marginTop: 6 }}>{msg}</div>}
        </div>
      )}
      {me && <ReviewForm key={mine?.id ?? "new"} gameId={g.id} mine={mine} onSaved={load} />}
      <h2>리뷰 {d.reviewCount}</h2>
      {d.reviews.length === 0 && <p className="sub">아직 리뷰가 없어요. 첫 리뷰를 남겨 주세요.</p>}
      {d.reviews.map((r) => <ReviewCard key={r.id + ":" + r.likes} review={r} meId={me?.id} onChange={load} showGame={false} />)}
    </div>
  );
}
