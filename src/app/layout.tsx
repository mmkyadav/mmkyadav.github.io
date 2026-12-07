import type { Metadata } from "next";
import { Space_Grotesk, Inter, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-heading",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "MK-001 // The Living Blueprint — Mungara Muddu Krishna Yadav",
  description:
    "Interactive architectural city portfolio of Mungara Muddu Krishna Yadav — AI Engineer specializing in Agentic AI, LangGraph, MCP, RAG, and FastAPI.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${inter.variable} ${ibmPlexMono.variable} h-full antialiased dark`}
    >
      <body className="min-h-full bg-[#071426] text-[#E5F4FF] font-sans selection:bg-[#FFAB69]/30 selection:text-[#E5F4FF] overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
