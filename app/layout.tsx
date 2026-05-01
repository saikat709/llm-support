import type { Metadata } from "next";
import { Geist, Geist_Mono, JetBrains_Mono, DM_Sans } from "next/font/google";
import "./globals.css";
import Providers from "./providers";
import { cn } from "@/lib/utils";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-heading",
  weight: ["400", "500", "600", "700", "800"],
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  weight: ["300", "400", "500", "700"],
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "BdAIO AI Assistant – Instant Help for Olympiad Participants",
  description: "Your dedicated AI assistant for BdAIO 2026 — ask anything about the syllabus, rules, competition format, Python concepts, ML topics, or how to use this platform.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={cn(
        "h-full scroll-smooth antialiased",
        geistSans.variable,
        geistMono.variable,
        jetbrainsMono.variable,
        dmSans.variable
      )}
    >
      <body className={cn("min-h-full flex flex-col font-dm-sans bg-[#070e0d] text-[#e8f5f2]")}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
