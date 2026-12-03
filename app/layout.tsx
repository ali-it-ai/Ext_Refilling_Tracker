import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import { DISPLAY_COOKIE, parseDisplay } from "@/lib/display";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "The Fire Wala OS", template: "%s · The Fire Wala OS" },
  description: "Safety first. Every site, every day.",
};

export const viewport: Viewport = { themeColor: "#004890" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const jar = await cookies();
  const d = parseDisplay(jar.get(DISPLAY_COOKIE)?.value);
  const lang = jar.get("tfw_lang")?.value === "hi" ? "hi" : "en";

  return (
    <html lang={lang} data-size={d.size} data-width={d.width} data-theme={d.theme} data-accent={d.accent} data-bg={d.bg}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Noto+Sans+Devanagari:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
