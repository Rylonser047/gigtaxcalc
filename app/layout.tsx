import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Gig Worker Tax Calculator 2025 — Quarterly Estimated Taxes",
  description:
    "Free calculator for Uber, DoorDash, Lyft, Instacart, and freelance workers. Find out exactly how much to set aside for quarterly estimated taxes and avoid IRS penalties.",
  keywords:
    "gig worker tax calculator, quarterly estimated tax, self employment tax, DoorDash taxes, Uber driver taxes, freelance tax calculator 2025",
  openGraph: {
    title: "Gig Worker Tax Calculator 2025",
    description:
      "Find out exactly how much to set aside for quarterly taxes. Free for all gig workers.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-gray-950 text-white">
        {children}
      </body>
    </html>
  );
}
