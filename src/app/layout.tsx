import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'LHJ ALL IN ONE EXCEL',
  description: '복수의 엑셀/CSV 파일을 즉시 병합 — 완전 클라이언트 처리',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="antialiased">{children}</body>
    </html>
  );
}
