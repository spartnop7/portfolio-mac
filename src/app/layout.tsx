import type { Metadata } from "next";
import { Inter, Playfair_Display, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { PORTFOLIO } from "@/data/portfolio";

const displaySans = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-display",
  display: "swap",
});

const bodySans = Inter({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-body",
  display: "swap",
});

const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["italic"],
  variable: "--font-playfair",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(`https://${PORTFOLIO.identity.fullDomain.toLowerCase()}`),
  title: `${PORTFOLIO.identity.fullDomain.toLowerCase()} — Building brands that turn heads`,
  description: `${PORTFOLIO.identity.role} based in ${PORTFOLIO.identity.city}. Strategy, digital design, and custom WebGL development.`,
  openGraph: {
    title: `${PORTFOLIO.identity.fullDomain.toLowerCase()} — Building brands that turn heads`,
    description: `${PORTFOLIO.identity.role} based in ${PORTFOLIO.identity.city}. Strategy, digital design, and custom WebGL development.`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${PORTFOLIO.identity.fullDomain.toLowerCase()} — Building brands that turn heads`,
    description: `${PORTFOLIO.identity.role} based in ${PORTFOLIO.identity.city}. Strategy, digital design, and custom WebGL development.`,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${displaySans.variable} ${bodySans.variable} ${playfairDisplay.variable}`}
    >
      <body className="bg-[#0B0B0B] text-[#E7E1D7] antialiased selection:bg-[#F34213] selection:text-[#0B0B0B]">
        {children}
      </body>
    </html>
  );
}
