"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, RequireLogin, type Game } from "../../components/ui";

interface Board { name: string; shareCode: string; items: { game: Game; memo: string }[] }

function Boards() {
  const [boards, setBoards] = useState<Board[]>([]);
  const [name, setName] = useState("");
  const [err, setErr] = useState("");
  const load = () => api<{ boards: Board[] }>("/api/reference/boards").then((d) => setBoards(d.boards));
  useEffect(() => { load(); }, []);
  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    try { await api("/api/reference/boards", { body: { name } }); setName(""); load(); } catch (e) { setErr((e as Error).message); }
  };
  return (
    <div>
      <h1>레퍼런스 보드</h1>
      <form className="row" onSubmit={create}>
        <input className="input" style={{ flex: 1 }} value={name} onChange={(e) => setName(e.target.value)} placeholder="새 보드 이름 (예: 전투 루프 참고)" />
        <button className="btn primary">만들기</button>
      </form>
      {err && <div className="err">{err}</div>}
      <ul className="list-plain" style={{ marginTop: 12 }}>
        {boards.map((b) => (
          <li key={b.shareCode} className="card"><Link href={`/b/${b.shareCode}`} className="between"><b>{b.name}</b><span className="sub">게임 {b.items.length}개 ›</span></Link></li>
        ))}
      </ul>
      <Link className="btn ghost" href="/reference">← 레퍼런스 탐색</Link>
    </div>
  );
}

export default function Page() {
  return <RequireLogin>{() => <Boards />}</RequireLogin>;
}
