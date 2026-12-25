import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Jersey_10 } from "next/font/google";
import localFont from "next/font/local";
import { site } from "./lib/content";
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

// Runs before first paint so a saved theme never flashes, and decides if the loading screen plays.
const theme = `try{var t=localStorage.getItem("theme");if(t==="home"||t==="away")document.documentElement.dataset.theme=t;if(location.pathname==="/"&&!location.hash&&!sessionStorage.getItem("seen")&&!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.dataset.intro="on"}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${mono.variable} ${jersey.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: theme }} />
      </head>
      <body>
        {children}
        {/* visitor counts: no cookies, and only on Vercel */}
        {process.env.VERCEL ? <Analytics /> : null}
      </body>
    </html>
  );
}
