import type { Metadata } from "next";
import { Noto_Sans_JP } from "next/font/google";
import "./globals.css";
import { DisclaimerBanner } from "@/components/disclaimer-banner";
import { Toaster } from "@/components/ui/sonner";

const notoSansJP = Noto_Sans_JP({
  variable: "--font-noto-sans-jp",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  title: "補助金ナビ｜AIと作る申請書下書き",
  description:
    "小規模事業者持続化補助金の該当診断と、申請に必要な経営計画書（様式2）の下書きをAIと一緒に作成する支援ツール。WAVES 小規模事業者持続化補助金 診断+申請書 AI作成デモ。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ja"
      className={`${notoSansJP.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background font-sans text-foreground">
        <DisclaimerBanner />
        <div className="flex-1">{children}</div>
        <Toaster richColors position="top-center" />
      </body>
    </html>
  );
}
