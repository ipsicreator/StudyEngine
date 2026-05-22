import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "입시DNA프리즘 | 학습엔진(Study Engine) 진단",
  description: "성격검사가 아니라 학습 반응 구조를 분석해, 선행보다 먼저 ‘엔진’부터 정리합니다.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
