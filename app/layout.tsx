import type { Metadata } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

// Type: Plus Jakarta Sans for text, headings and big figures (picked by the team), JetBrains Mono for numbers and sources.
const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"], display: "swap" });
const mono = JetBrains_Mono({ variable: "--font-jetbrains-mono", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: "Grant Verdict",
  description: "Should this company apply for this grant? A sourced go / no-go check, paid per check.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${jakarta.variable} ${mono.variable} h-full antialiased`}>
      <body className={`${jakarta.className} min-h-full flex flex-col bg-ground text-ink`}>{children}</body>
    </html>
  );
}
