import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";

const fontBody = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
});

const fontHeadline = Manrope({
  variable: "--font-heading",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CostMate | Hentikan kebocoran profit F&B",
  description:
    "HPP otomatis, resep, stok, dan margin per menu — presisi real-time untuk bisnis kuliner Anda.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html
        lang="id"
        className={`${fontBody.variable} ${fontHeadline.variable} h-full scroll-smooth antialiased`}
      >
        <body className="min-h-full flex flex-col bg-background text-foreground">
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
