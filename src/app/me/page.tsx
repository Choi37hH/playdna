"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, refreshMe, RequireLogin, type Game, type Me } from "../components/ui";

function Profile({ me }: { me: Me }) {
  const [f, setF] = useState({ nickname: me.nickname, bio: me.bio, mainPlatform: me.mainPlatform, devMode: me.devMode });
  const [msg, setMsg] = useState("");
  const [wish, setWish] = useState<Game[]>([]);
  useEffect(() => { api<{ games: Game[] }>("/api/taste/wishlist").then((d) => setWish(d.games)); }, []);
  const save = async (patch: Partial<typeof f>) => {
    const next = { ...f, ...patch };
    setF(next);
    try {
      await api("/api/me", { method: "PATCH", body: next });
      refreshMe();
      setMsg("저장했어요.");
      if (patch.devMode !== undefined) location.reload();
    } catch (e) { setMsg((e as Error).message); }
  };
  const logout = async () => {
    await api("/api/auth/logout", { method: "POST" });
    refreshMe();
    location.href = "/";
  };
  return (
    <div>
      <h1>마이</h1>
      <div className="card">
        <div className="sub">{me.email}</div>
        <label className="f">닉네임</label>
        <input className="input" value={f.nickname} onChange={(e) => setF({ ...f, nickname: e.target.value })} />
        <label className="f">자기소개</label>
        <textarea className="input" rows={2} value={f.bio} onChange={(e) => setF({ ...f, bio: e.target.value })} />
        <label className="f">주 플랫폼</label>
        <div className="row">{["PC", "콘솔", "모바일"].map((p) => <span key={p} className={`chip ${f.mainPlatform === p ? "on" : ""}`} onClick={() => setF({ ...f, mainPlatform: p })}>{p}</span>)}</div>
        <button className="btn primary" style={{ marginTop: 12 }} onClick={() => save({})}>프로필 저장</button>
        {msg && <span className="ok" style={{ marginLeft: 10 }}>{msg}</span>}
      </div>
      <div className="card between">
        <div><b>개발자 모드</b><div className="sub">켜면 하단 메뉴에 '레퍼런스'가 생겨요.</div></div>
        <label><input type="checkbox" checked={f.devMode} onChange={(e) => save({ devMode: e.target.checked })} /> {f.devMode ? "켜짐" : "꺼짐"}</label>
      </div>
      <h2>바로가기</h2>
      <div className="row">
        <Link className="btn" href="/dna">내 플레이 DNA</Link>
        <Link className="btn" href="/showcase">내 전시대</Link>
        <Link className="btn" href="/onboarding/rate">게임 평가 더 하기</Link>
      </div>
      <h2>찜 목록 {wish.length}</h2>
      {wish.length === 0 ? <p className="sub">추천 화면에서 ♡를 누르면 여기에 모여요.</p> :
        <ul className="list-plain">{wish.map((g) => <li key={g.id} className="card"><Link href={`/games/${g.id}`}><b>{g.title}</b> <span className="sub">{g.genre}</span></Link></li>)}</ul>}
      <button className="btn ghost danger" style={{ marginTop: 20 }} onClick={logout}>로그아웃</button>
    </div>
  );
}

export default function Page() {
  return <RequireLogin>{(me) => <Profile me={me} />}</RequireLogin>;
}
