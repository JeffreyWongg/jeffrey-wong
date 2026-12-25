import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Jersey_10 } from "next/font/google";
import localFont from "next/font/local";
import { experience, pages, pathTo, site, work } from "./lib/content";
import "./globals.css";

// DM Mono, self-hosted because Google's copy drops ss05: the "f" without the long tail.
const mono = localFont({
  src: [
    { path: "./fonts/dm-mono-regular.woff2", weight: "400" },
    { path: "./fonts/dm-mono-medium.woff2", weight: "500" },
  ],
  variable: "--font-mono-text",
});
const jersey = Jersey_10({ subsets: ["latin"], weight: "400", variable: "--font-jersey" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: site.title,
  description: site.description,
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: "/", siteName: site.name, title: site.title, description: site.description },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  colorScheme: "light dark",
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F1F3F6" },
    { media: "(prefers-color-scheme: dark)", color: "#0B0E14" },
  ],
};

// Runs before first paint so a saved theme never flashes.
const theme = `try{var t=localStorage.getItem("theme");if(t==="home"||t==="away")document.documentElement.dataset.theme=t;}catch(e){}`;

// Links from before pages had their own addresses (/#sinatra) still work.
const moved = Object.fromEntries([...Object.keys(pages).map((page) => [page, `/${page}`]), ...[...work, ...experience].map((entry) => [entry.slug, pathTo(entry.slug)])]);
const forward = `if(location.pathname==="/"&&location.hash){var m=${JSON.stringify(moved)},k=location.hash.slice(1);if(Object.hasOwn(m,k))location.replace(m[k])}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${mono.variable} ${jersey.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: theme + forward }} />
      </head>
      <body>
        {children}
        {/* visitor counts: no cookies, and only on Vercel */}
        {process.env.VERCEL ? <Analytics /> : null}
      </body>
    </html>
  );
}
