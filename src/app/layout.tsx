import type { Metadata, Viewport } from "next";
import { Fraunces, Caveat } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
  axes: ["opsz", "SOFT"],
});

const allo = localFont({
  src: "./fonts/AlloVariableFriendly.woff2",
  variable: "--font-allo",
  weight: "100 900",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  variable: "--font-caveat",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Dear Future Us — Our 2027 Time Capsule",
  description:
    "A little piece of today, saved for tomorrow. Collect notes, manifestations, predictions, and Polaroid memories with your barkada until New Year's Eve 2027.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F7F1E5",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${allo.variable} ${caveat.variable}`}
    >
      <body
        suppressHydrationWarning
        className="antialiased selection:bg-gold-soft selection:text-forest-deep"
      >
        {children}
      </body>
    </html>
  );
}
