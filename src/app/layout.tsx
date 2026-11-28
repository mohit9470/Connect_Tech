import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Connect Tech: peer skill exchange for college students",
  description:
    "Find a student who can teach the skill you need, send a topic request, take verified assessments, and leave session feedback.",
};

const themeInitScript = `(() => {
  const root = document.documentElement;
  try {
    const saved = localStorage.getItem("theme");
    const validSavedTheme = saved === "light" || saved === "dark" ? saved : null;
    const prefersLight = window.matchMedia("(prefers-color-scheme: light)").matches;
    const theme = validSavedTheme || (prefersLight ? "light" : "dark");
    root.dataset.theme = theme;
    root.dataset.mode = theme;
    root.style.colorScheme = theme;
  } catch {
    root.dataset.theme = "light";
    root.dataset.mode = "light";
  }
})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-theme="light"
      data-type="software"
      data-radius="soft"
      data-ground="sage"
      data-buttons="pill"
      data-motion=""
      className={`${geist.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <meta name="site-kind" content="software" />
        <meta name="page-type" content="software" />
        <meta name="theme-color" content="#ffffff" />
      </head>
      <body className="flex min-h-full flex-col bg-canvas text-ink">
        <Script id="theme-init" strategy="beforeInteractive">
          {themeInitScript}
        </Script>
        {children}
      </body>
    </html>
  );
}
