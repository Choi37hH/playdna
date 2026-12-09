import type { Metadata, Viewport } from "next";
import "./globals.css";
import Shell from "./components/Shell";

export const metadata: Metadata = {
  title: "플레이DNA - 게임 취향 분석·추천",
  description: "게임 취향을 6축 플레이 DNA로 분석해 추천하고, 리뷰와 인생작 전시대를 나누는 게임 커뮤니티",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0b1020" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body><Shell>{children}</Shell></body>
    </html>
  );
}
