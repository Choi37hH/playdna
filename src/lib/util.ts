import { randomBytes } from "node:crypto";

/** 추측하기 어려운 공유 코드(비공개 전시대·보드 링크용, NFR-03) */
export function shareCode(len = 10): string {
  const alphabet = "abcdefghijkmnpqrstuvwxyz23456789";
  const bytes = randomBytes(len);
  let out = "";
  for (let i = 0; i < len; i++) out += alphabet[bytes[i] % alphabet.length];
  return out;
}

export function toInt(v: unknown, name: string): number {
  const n = typeof v === "number" ? v : Number(v);
  if (!Number.isInteger(n)) throw new Error(`${name} must be integer`);
  return n;
}
