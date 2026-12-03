import type { Metadata } from "next";
import { Inter, Inter_Tight, JetBrains_Mono } from "next/font/google";
import "./globals.css";

// Swiss Evidence type: Inter for text, Inter Tight for headings and big figures, JetBrains Mono for numbers and sources.
const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });
const interTight = Inter_Tight({ variable: "--font-inter-tight", subsets: ["latin"], display: "swap" });
const mono = JetBrains_Mono({ variable: "--font-jetbrains-mono", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: "Grant Verdict",
  description: "Should this company apply for this grant? A sourced go / no-go check, paid per check.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${interTight.variable} ${mono.variable} h-full antialiased`}>
      <body className={`${inter.className} min-h-full flex flex-col bg-white text-ink`}>{children}</body>
    </html>
  );
}
