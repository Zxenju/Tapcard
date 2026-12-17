import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TapCard — Digital Business Card, Link Hub & QR/NFC Profile",
  description:
    "Create a customizable digital business card, shareable link hub, and trackable QR & NFC profile in minutes.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900 font-sans">
        {children}
      </body>
    </html>
  );
}
