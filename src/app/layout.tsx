import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://elapsed-time-tracker-eight.vercel.app"),
  title: "経過時間トラッカー | Elapsed Time Tracker",
  description:
    "最後に記録した時刻から現在までの経過時間を一覧表示するアプリ。起きてから、食事してから、薬を飲んでから何時間経ったかをひと目で確認できます。 See at a glance how long it's been since anything.",
  manifest: "/manifest.webmanifest",
  openGraph: {
    title: "経過時間トラッカー | Elapsed Time Tracker",
    description:
      "「最後に◯◯してから何時間?」をひと目で。 See at a glance how long it's been since anything.",
    url: "/",
    siteName: "Elapsed Time Tracker",
    images: [{ url: "/icons/icon-512.png", width: 512, height: 512 }],
    locale: "ja_JP",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "経過時間トラッカー | Elapsed Time Tracker",
    description: "「最後に◯◯してから何時間?」をひと目で。",
    images: ["/icons/icon-512.png"],
  },
  appleWebApp: {
    capable: true,
    title: "経過時間",
    statusBarStyle: "default",
  },
  icons: {
    icon: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
    { media: "(prefers-color-scheme: dark)", color: "#09090b" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ja"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
        <ServiceWorkerRegister />
        {children}
      </body>
    </html>
  );
}
