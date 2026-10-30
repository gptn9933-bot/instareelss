import type { ReactNode } from "react";

export const metadata = { title: "instareelss", description: "비슷한 계정의 떡상 릴스 분석" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <body style={{ fontFamily: "system-ui, sans-serif", margin: 0, background: "#fafafa", color: "#111" }}>
        {children}
      </body>
    </html>
  );
}
