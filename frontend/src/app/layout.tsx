import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-display",
});

export const metadata: Metadata = {
  title: "Lumière Grand — Luxury Heritage Hotel",
  description: "Experience timeless luxury, world-class amenities, and exquisite hospitality at Lumière Grand Hotel.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="lumiere" className={`${inter.variable} ${playfair.variable}`}>
      <body className="font-sans bg-base-100 text-base-content antialiased selection:bg-primary/20 selection:text-primary min-h-screen flex flex-col">
        {children}
      </body>
    </html>
  );
}
