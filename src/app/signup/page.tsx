"use client";
import Link from "next/link";
import { useState } from "react";
import { api, refreshMe } from "../components/ui";

export default function Signup() {
  const [f, setF] = useState({ email: "", password: "", nickname: "" });
  const [err, setErr] = useState<{ code?: string; msg: string } | null>(null);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    try {
      await api("/api/auth/signup", { body: f });
      refreshMe();
      location.href = "/onboarding";
    } catch (e: any) { setErr({ code: e.code, msg: e.message }); }
  };
  const field = (k: keyof typeof f, label: string, type = "text", codes: string[] = []) => (
    <>
      <label className="f">{label}</label>
      <input className="input" type={type} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} required
        style={err?.code && codes.includes(err.code) ? { borderColor: "var(--danger)" } : undefined} />
    </>
  );
  return (
    <form className="card" onSubmit={submit}>
      <h1>회원가입</h1>
      <p className="sub">가입 후 바로 성향 테스트로 이동해요.</p>
      {field("email", "이메일", "email", ["DUP_EMAIL", "INVALID_EMAIL"])}
      {field("password", "비밀번호 (8자 이상)", "password", ["WEAK_PASSWORD"])}
      {field("nickname", "닉네임 (2~16자)", "text", ["DUP_NICKNAME", "INVALID_NICKNAME"])}
      {err && <div className="err">{err.msg}</div>}
      <div className="row" style={{ marginTop: 14 }}>
        <button className="btn primary">가입하기</button>
        <Link className="sub" href="/login">이미 계정이 있어요</Link>
      </div>
    </form>
  );
}
