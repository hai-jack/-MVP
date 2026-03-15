import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "PawHome — 为每个毛孩子找到温暖的家",
  description:
    "PawHome 是一个现代化的宠物领养平台，连接待领养宠物与充满爱心的领养者，让领养代替购买。",
  keywords: ["宠物领养", "领养", "狗狗", "猫咪", "PawHome"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body className={`${plusJakartaSans.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
