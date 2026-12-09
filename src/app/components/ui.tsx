"use client";
/** UI 계층 공통 컴포넌트와 API 호출 도우미 */
import Link from "next/link";
import { useCallback, useEffect, useState, type ReactNode } from "react";

export interface Game { id: number; title: string; titleKo: string; genre: string; platforms: string[]; year: number; tags: string[]; dna: Record<string, number>; popularity: number }
export interface Me { id: number; email: string; nickname: string; bio: string; mainPlatform: string; devMode: boolean }
export interface Review { id: number; userId: number; nickname: string; gameId: number; gameTitle: string; gameTitleKo: string; score: number; oneLiner: string; body: string; playHours: number; spoiler: boolean; likes: number; likedByMe: boolean; createdAt: string }

export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string) { super(message); }
}

export async function api<T = any>(path: string, opts: { method?: string; body?: unknown } = {}): Promise<T> {
  const res = await fetch(path, {
    method: opts.method ?? (opts.body ? "POST" : "GET"),
    headers: opts.body ? { "Content-Type": "application/json" } : undefined,
    body: opts.body ? JSON.stringify(opts.body) : undefined,
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, data.error ?? "ERROR", data.message ?? "요청에 실패했습니다.");
  return data as T;
}

let meCache: Promise<Me | null> | null = null;
export function refreshMe() { meCache = null; }

export function useMe() {
  const [me, setMe] = useState<Me | null | undefined>(undefined);
  useEffect(() => {
    if (!meCache) meCache = api<{ user: Me | null }>("/api/me").then((d) => d.user).catch(() => null);
    meCache.then(setMe);
  }, []);
  return me;
}

/** 로그인이 필요한 화면 */
export function RequireLogin({ children }: { children: (me: Me) => ReactNode }) {
  const me = useMe();
  if (me === undefined) return <p className="sub">불러오는 중…</p>;
  if (!me) return (
    <div className="card">
      <h3>로그인이 필요해요</h3>
      <p className="sub">플레이DNA 계정으로 로그인하면 이용할 수 있어요.</p>
      <div className="row"><Link className="btn primary" href="/login">로그인</Link><Link className="btn" href="/signup">회원가입</Link></div>
    </div>
  );
  return <>{children(me)}</>;
}

function hue(s: string) {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 360;
  return h;
}

export function GameTile({ game, badge, children, big }: { game: Game; badge?: ReactNode; children?: ReactNode; big?: boolean }) {
  const h = hue(game.title);
  return (
    <Link href={`/games/${game.id}`} className="tile" style={{ background: `linear-gradient(160deg, hsl(${h} 60% 35%), hsl(${(h + 60) % 360} 50% 14%))`, minHeight: big ? 200 : undefined }}>
      {badge && <span style={{ position: "absolute", top: 10, right: 10 }}>{badge}</span>}
      <div className="t" style={{ fontSize: big ? 22 : 15 }}>{game.title}</div>
      <div className="m">{game.titleKo !== game.title ? game.titleKo + " · " : ""}{game.genre} · {game.year}</div>
      {children}
    </Link>
  );
}

export function Stars({ value, onChange, size = 22 }: { value: number; onChange?: (v: number) => void; size?: number }) {
  return (
    <span className="stars" role="radiogroup" aria-label="별점">
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" aria-label={`${n}점`} className={n <= value ? "on" : ""} style={{ fontSize: size, cursor: onChange ? "pointer" : "default" }}
          onClick={(e) => { e.preventDefault(); onChange?.(value === n ? 0 : n); }}>★</button>
      ))}
    </span>
  );
}

export function useToast() {
  const [toast, setToast] = useState<{ msg: string; undo?: () => void } | null>(null);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(t);
  }, [toast]);
  const node = toast ? (
    <div className="toast" role="status">{toast.msg}{toast.undo && <button onClick={() => { toast.undo!(); setToast(null); }}>되돌리기</button>}</div>
  ) : null;
  return { show: useCallback((msg: string, undo?: () => void) => setToast({ msg, undo }), []), node };
}

export function ReviewCard({ review, meId, onChange, showGame = true }: { review: Review; meId?: number; onChange?: () => void; showGame?: boolean }) {
  const [r, setR] = useState(review);
  const [reveal, setReveal] = useState(false);
  const [err, setErr] = useState("");
  const like = async () => {
    try {
      const d = await api<{ liked: boolean; likes: number }>(`/api/reviews/${r.id}/like`, { method: "POST" });
      setR({ ...r, likedByMe: d.liked, likes: d.likes });
    } catch (e) { setErr((e as Error).message); }
  };
  const del = async () => {
    if (!confirm("리뷰를 삭제할까요?")) return;
    await api(`/api/reviews/${r.id}`, { method: "DELETE" });
    onChange?.();
  };
  return (
    <div className="card">
      <div className="between">
        <div>
          <b>{r.nickname}</b>{showGame && <> · <Link href={`/games/${r.gameId}`}><b>{r.gameTitle}</b></Link></>}
          <div className="sub">{new Date(r.createdAt).toLocaleDateString("ko-KR")} · 플레이 {r.playHours}시간</div>
        </div>
        <span style={{ color: "var(--star)", fontWeight: 800 }}>★ {r.score}</span>
      </div>
      <p style={{ margin: "8px 0 4px", fontWeight: 700 }}>“{r.oneLiner}”</p>
      {r.body && (
        r.spoiler && !reveal
          ? <p className="spoiler" onClick={() => setReveal(true)} title="스포일러: 눌러서 보기">{r.body}</p>
          : <p style={{ margin: 0, whiteSpace: "pre-wrap" }}>{r.body}</p>
      )}
      {r.spoiler && !reveal && <div className="sub">⚠ 스포일러 포함 · 본문을 누르면 보여요</div>}
      <div className="row" style={{ marginTop: 8 }}>
        <button className="btn small" onClick={like} style={{ color: r.likedByMe ? "var(--pink)" : undefined }}>♥ {r.likes}</button>
        {meId === r.userId && <>
          <Link className="btn small" href={`/games/${r.gameId}#review`}>수정</Link>
          <button className="btn small danger" onClick={del}>삭제</button>
        </>}
      </div>
      {err && <div className="err">{err}</div>}
    </div>
  );
}

/** 6축 레이더 차트(SVG) */
export function Radar({ scores, labels, size = 220, showLabels = true }: { scores: Record<string, number>; labels: { key: string; label: string }[]; size?: number; showLabels?: boolean }) {
  const c = size / 2, R = size / 2 - (showLabels ? 30 : 6);
  const pt = (i: number, v: number) => {
    const ang = -Math.PI / 2 + (i * 2 * Math.PI) / labels.length;
    return [c + Math.cos(ang) * R * v, c + Math.sin(ang) * R * v];
  };
  const poly = (v: (i: number) => number) => labels.map((_, i) => pt(i, v(i)).join(",")).join(" ");
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label="플레이 DNA 레이더 차트">
      {[0.25, 0.5, 0.75, 1].map((k) => <polygon key={k} points={poly(() => k)} fill="none" stroke="#263055" />)}
      <polygon points={poly((i) => (scores[labels[i].key] ?? 0) / 100)} fill="rgba(139,92,246,.45)" stroke="#a78bfa" strokeWidth={2} />
      {showLabels && labels.map((l, i) => {
        const [x, y] = pt(i, 1.2);
        return <text key={l.key} x={x} y={y} fill="#e8ecff" fontSize={12} textAnchor="middle" dominantBaseline="middle">{l.label} {scores[l.key] ?? 0}</text>;
      })}
    </svg>
  );
}

/** 게임 검색 후 선택하는 입력 상자 */
export function GamePicker({ onPick, placeholder = "게임 이름으로 찾기" }: { onPick: (g: Game) => void; placeholder?: string }) {
  const [q, setQ] = useState("");
  const [res, setRes] = useState<Game[]>([]);
  useEffect(() => {
    if (!q.trim()) { setRes([]); return; }
    const t = setTimeout(() => {
      api<{ games: Game[]; suggestions: Game[] }>(`/api/games?q=${encodeURIComponent(q)}&limit=8`).then((d) => setRes(d.games.length ? d.games : d.suggestions));
    }, 200);
    return () => clearTimeout(t);
  }, [q]);
  return (
    <div>
      <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} />
      {res.length > 0 && (
        <div className="picker-results card" style={{ padding: 0 }}>
          {res.map((g) => <button key={g.id} onClick={() => { onPick(g); setQ(""); setRes([]); }}>{g.title} <span className="sub">{g.titleKo} · {g.genre}</span></button>)}
        </div>
      )}
    </div>
  );
}
