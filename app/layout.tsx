import type { Metadata } from "next";
import { Gochi_Hand, Patrick_Hand } from "next/font/google";
import "./globals.css";

const gochi = Gochi_Hand({ subsets: ["latin"], weight: "400", variable: "--font-display" });
const patrick = Patrick_Hand({ subsets: ["latin"], weight: "400", variable: "--font-body" });

export const metadata: Metadata = {
  title: "Jeffrey's World",
  description: "Jeffrey Wong's portfolio — a tiny hand-drawn planet of basketball, food and tech.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f4efe2",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${gochi.variable} ${patrick.variable}`}>
      <body>{children}</body>
    </html>
  );
}
