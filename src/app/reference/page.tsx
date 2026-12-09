"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, GamePicker, RequireLogin, type Game } from "../components/ui";

interface Board { name: string; shareCode: string; items: { game: Game; memo: string }[] }

function AddToBoard({ game, boards }: { game: Game; boards: Board[] }) {
  const [code, setCode] = useState("");
  const [memo, setMemo] = useState("");
  const [done, setDone] = useState("");
  if (!boards.length) return <Link className="sub" href="/reference/boards">보드를 만들면 스크랩할 수 있어요</Link>;
  return (
    <div className="row" style={{ marginTop: 6 }}>
      <select className="select" style={{ width: "auto" }} value={code} onChange={(e) => setCode(e.target.value)}>
        <option value="">보드 선택</option>
        {boards.map((b) => <option key={b.shareCode} value={b.shareCode}>{b.name}</option>)}
      </select>
      <input className="input" style={{ width: 160 }} value={memo} onChange={(e) => setMemo(e.target.value)} placeholder="메모 (예: UI 참고)" />
      <button className="btn small" disabled={!code} onClick={async () => { await api(`/api/reference/boards/${code}/items`, { method: "PUT", body: { gameId: game.id, memo } }); setDone("스크랩!"); }}>스크랩</button>
      {done && <span className="ok">{done}</span>}
    </div>
  );
}

function GameRow({ game, extra, boards }: { game: Game; extra?: React.ReactNode; boards: Board[] }) {
  return (
    <li className="card">
      <Link href={`/games/${game.id}`}><b>{game.title}</b> <span className="sub">{game.genre} · {game.year}</span></Link>
      <div className="sub">{extra ?? game.tags.join(" · ")}</div>
      <AddToBoard game={game} boards={boards} />
    </li>
  );
}

function Reference() {
  const [cats, setCats] = useState<Record<string, string[]>>({});
  const [sel, setSel] = useState<string[]>([]);
  const [res, setRes] = useState<{ games: Game[]; relax: { without: string; count: number }[] } | null>(null);
  const [kw, setKw] = useState("");
  const [kwRes, setKwRes] = useState<{ tags: string[]; results: { game: Game; matched: string[] }[]; hint: string | null } | null>(null);
  const [sim, setSim] = useState<{ base: Game; similar: { game: Game; shared: string[] }[] } | null>(null);
  const [boards, setBoards] = useState<Board[]>([]);
  useEffect(() => {
    api("/api/reference/tags").then((d) => setCats(d.categories));
    api("/api/reference/boards").then((d) => setBoards(d.boards));
  }, []);
  useEffect(() => {
    if (!sel.length) { setRes(null); return; }
    api(`/api/reference/search?tags=${encodeURIComponent(sel.join(","))}`).then(setRes);
  }, [sel]);
  const toggle = (t: string) => setSel(sel.includes(t) ? sel.filter((x) => x !== t) : [...sel, t]);
  return (
    <div>
      <div className="between"><h1>개발자 레퍼런스</h1><Link className="btn small primary" href="/reference/boards">내 보드 {boards.length}</Link></div>
      <h2>프로젝트 키워드로 찾기</h2>
      <form className="row" onSubmit={async (e) => { e.preventDefault(); setKwRes(await api("/api/reference/keywords", { body: { text: kw } })); }}>
        <input className="input" style={{ flex: 1 }} value={kw} onChange={(e) => setKw(e.target.value)} placeholder="예: 픽셀 아트 로그라이크 덱빌딩" />
        <button className="btn primary">추천</button>
      </form>
      {kwRes && (
        <div style={{ marginTop: 8 }}>
          {kwRes.hint ? <p className="sub">{kwRes.hint}</p> : <p className="sub">인식된 태그: {kwRes.tags.map((t) => <span key={t} className="chip" onClick={() => toggle(t)} style={{ marginRight: 4 }}>{t}</span>)}</p>}
          <ul className="list-plain">{kwRes.results.map((r) => <GameRow key={r.game.id} game={r.game} boards={boards} extra={`겹치는 태그 ${r.matched.length}개: ${r.matched.join(", ")}`} />)}</ul>
        </div>
      )}
      <h2>태그 조합으로 찾기</h2>
      {Object.entries(cats).map(([c, tags]) => (
        <div key={c} style={{ marginBottom: 8 }}>
          <div className="sub">{c}</div>
          <div className="row">{tags.map((t) => <span key={t} className={`chip ${sel.includes(t) ? "on" : ""}`} onClick={() => toggle(t)}>{t}</span>)}</div>
        </div>
      ))}
      {res && (
        <div>
          <p className="sub">{sel.join(" + ")} → {res.games.length}개</p>
          {res.games.length === 0 && res.relax.length > 0 && (
            <div className="card">결과가 없어요. 태그를 하나 빼 볼까요?
              <div className="row" style={{ marginTop: 6 }}>{res.relax.map((r) => <span key={r.without} className="chip" onClick={() => toggle(r.without)}>'{r.without}' 빼기 ({r.count}개)</span>)}</div>
            </div>
          )}
          <ul className="list-plain">{res.games.map((g) => <GameRow key={g.id} game={g} boards={boards} />)}</ul>
        </div>
      )}
      <h2>비슷한 게임 찾기</h2>
      <GamePicker onPick={async (g) => setSim(await api(`/api/reference/similar?gameId=${g.id}`))} placeholder="기준 게임을 고르세요" />
      {sim && (
        <div style={{ marginTop: 8 }}>
          <p className="sub">'{sim.base.title}'와 태그가 많이 겹치는 순</p>
          <ul className="list-plain">{sim.similar.map((s) => <GameRow key={s.game.id} game={s.game} boards={boards} extra={`겹치는 태그: ${s.shared.join(", ")}`} />)}</ul>
        </div>
      )}
    </div>
  );
}

export default function Page() {
  return <RequireLogin>{() => <Reference />}</RequireLogin>;
}
