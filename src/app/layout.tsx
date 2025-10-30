import type { Metadata } from "next";
import { Inter, Tajawal } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: '--font-sans' });
const tajawal = Tajawal({ subsets: ["arabic"], weight: ["400", "700"], variable: '--font-sans' });

export const metadata: Metadata = {
  title: "Universal Video & Audio Downloader",
  description: "Download videos and audio from almost any site",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${tajawal.variable} font-sans`}>{children}</body>
    </html>
  );
}
