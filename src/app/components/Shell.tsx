"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMe } from "./ui";

/** 하단 탭바: 위치·순서 고정, 개발자 모드 탭은 맨 끝(과제3 설계 원리 8. 공간 기억) */
export default function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const me = useMe();
  const tabs = [
    { href: "/", label: "홈", ic: "◆" },
    { href: "/games", label: "탐색", ic: "⌕" },
    { href: "/feed", label: "커뮤니티", ic: "✎" },
    { href: "/showcases", label: "전시대", ic: "▦" },
    { href: "/me", label: "마이", ic: "●" },
    ...(me?.devMode ? [{ href: "/reference", label: "레퍼런스", ic: "⚒" }] : []),
  ];
  const on = (href: string) => (href === "/" ? path === "/" : path.startsWith(href) || (href === "/showcases" && path.startsWith("/showcase")));
  return (
    <>
      <div className="app">
        <header className="top">
          <Link href="/" className="logo">Play<span>DNA</span></Link>
          {me ? <Link href="/me" className="sub">{me.nickname}님</Link> : me === null ? <Link href="/login" className="btn small">로그인</Link> : null}
        </header>
        <main>{children}</main>
      </div>
      <nav className="nav" aria-label="주 메뉴">
        <ul>
          {tabs.map((t) => (
            <li key={t.href}><Link href={t.href} className={on(t.href) ? "on" : ""}><span className="ic">{t.ic}</span>{t.label}</Link></li>
          ))}
        </ul>
      </nav>
    </>
  );
}
