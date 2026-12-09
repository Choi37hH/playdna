"use client";
import Link from "next/link";
import { useState } from "react";
import { api, refreshMe } from "../components/ui";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    try {
      await api("/api/auth/login", { body: { email, password } });
      refreshMe();
      location.href = "/";
    } catch (e) { setErr((e as Error).message); }
  };
  return (
    <form className="card" onSubmit={submit}>
      <h1>로그인</h1>
      <label className="f">이메일</label>
      <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      <label className="f">비밀번호</label>
      <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
      {err && <div className="err">{err}</div>}
      <div className="row" style={{ marginTop: 14 }}>
        <button className="btn primary">로그인</button>
        <Link className="sub" href="/signup">계정이 없나요? 회원가입</Link>
      </div>
    </form>
  );
}
