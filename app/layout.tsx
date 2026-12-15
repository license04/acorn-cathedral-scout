import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "도토리 성당 탐색기",
  description: "라스트 어사일럼 서버의 도토리 성당 스킨 유저 탐색",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ko"><body>{children}</body></html>;
}
