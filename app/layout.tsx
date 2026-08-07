import type { Metadata } from "next";
import { Noto_Sans_KR } from "next/font/google";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import "./globals.css";

const notoSansKr = Noto_Sans_KR({
  variable: "--font-noto-sans-kr",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "TMS | Taein Management System",
    template: "%s | TMS",
  },
  description: "태인 통합 관리 시스템 (Taein Management System)",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className={`${notoSansKr.variable} h-full antialiased`}>
      <body className="min-h-full font-sans">
        <DashboardShell>{children}</DashboardShell>
      </body>
    </html>
  );
}
