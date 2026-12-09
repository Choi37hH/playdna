import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // PGlite(로컬 개발·테스트용 내장 Postgres)는 번들에 넣지 않는다
  serverExternalPackages: ["@electric-sql/pglite"],
};

export default nextConfig;
