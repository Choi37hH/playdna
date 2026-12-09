"use client";
import Link from "next/link";
import { use, useEffect, useState } from "react";
import { api, useMe, type Game } from "../../components/ui";

interface Board { userId: number; owner: string; name: string; shareCode: string; items: { game: Game; memo: string }[] }

export default function BoardView({ params }: { params: Promise<{ code: string }> }) {
  const { code } = use(params);
  const me = useMe();
  const [b, setB] = useState<Board | null>(null);
  const [err, setErr] = useState("");
  const [copied, setCopied] = useState(false);
  useEffect(() => { api<{ board: Board }>(`/api/reference/boards/${code}`).then((d) => setB(d.board)).catch((e) => setErr(e.message)); }, [code]);
  if (err) return <p className="err">{err}</p>;
  if (!b) return <p className="sub">불러오는 중…</p>;
  const owner = me?.id === b.userId;
  return (
    <div>
      <div className="sub">{b.owner}님의 레퍼런스 보드</div>
      <h1>{b.name}</h1>
      <button className="btn small" onClick={() => { navigator.clipboard?.writeText(location.href); setCopied(true); }}>{copied ? "복사됨" : "팀원에게 링크 공유"}</button>
      <ul className="list-plain" style={{ marginTop: 12 }}>
        {b.items.length === 0 && <p className="sub">레퍼런스 화면에서 게임을 스크랩해 보세요.</p>}
        {b.items.map((i) => (
          <li key={i.game.id} className="card between">
            <div><Link href={`/games/${i.game.id}`}><b>{i.game.title}</b></Link><div className="sub">{i.memo || "메모 없음"} · {i.game.tags.slice(0, 4).join(", ")}</div></div>
            {owner && <button className="btn small danger" onClick={async () => setB((await api<{ board: Board }>(`/api/reference/boards/${code}/items?gameId=${i.game.id}`, { method: "DELETE" })).board)}>빼기</button>}
          </li>
        ))}
      </ul>
      {owner && <Link className="btn ghost" href="/reference/boards">← 내 보드</Link>}
    </div>
  );
}
