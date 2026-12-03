import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Next, Bitter, Caveat } from "next/font/google";
import "./globals.css";

const atkinson = Atkinson_Hyperlegible_Next({
  subsets: ["latin", "latin-ext"],
  variable: "--font-atkinson",
  display: "swap",
  // Next pro tento font nemá metriky náhradního písma – fallback řešíme v CSS (--font-body).
  adjustFontFallback: false,
});

const bitter = Bitter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-bitter",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin", "latin-ext"],
  variable: "--font-caveat",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "Naše třída",
    template: "%s · Naše třída",
  },
  description: "Třídní web – rozvrh testů a úkolů, materiály z hodin, dotazy a zpětná vazba. TŠ 2026.",
  authors: [{ name: "TŠ" }],
};

export const viewport: Viewport = {
  themeColor: "#1c3b2c",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="cs" className={`${atkinson.variable} ${bitter.variable} ${caveat.variable}`}>
      <body>{children}</body>
    </html>
  );
}
