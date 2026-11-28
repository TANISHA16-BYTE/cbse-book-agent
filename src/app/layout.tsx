import type { Metadata } from "next";
import { IBM_Plex_Sans, Source_Serif_4, Kalam } from "next/font/google";
import "./globals.css";

const sans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
});

const serif = Source_Serif_4({
  subsets: ["latin"],
  variable: "--font-serif",
});

const hand = Kalam({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-hand",
});

export const metadata: Metadata = {
  title: "Book Agent — Boards Are Coming. Panic Is Optional.",
  description:
    "A handcrafted CBSE Class 10 preparation kit. Explore organised PYQs, repeated topics, important questions and revision guides.",
  openGraph: {
    title: "Book Agent | Your Board Exam Sidekick",
    description: "Less panic. More preparation. Handcrafted for Class 10.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable} ${hand.variable}`}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
