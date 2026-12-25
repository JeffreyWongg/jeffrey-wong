import type { Metadata, Viewport } from "next";
import { DM_Mono, Jersey_10 } from "next/font/google";
import { site } from "./lib/content";
import "./globals.css";

const mono = DM_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono-text" });
const jersey = Jersey_10({ subsets: ["latin"], weight: "400", variable: "--font-jersey" });

export const metadata: Metadata = {
  title: site.name,
  description: site.description,
};

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F1F3F6" },
    { media: "(prefers-color-scheme: dark)", color: "#0B0E14" },
  ],
};

// Runs before first paint so a saved theme never flashes.
const theme = `try{var t=localStorage.getItem("theme");if(t==="home"||t==="away")document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${mono.variable} ${jersey.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: theme }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
