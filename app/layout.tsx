import type { Metadata } from "next";
import { Outfit, Work_Sans } from "next/font/google";
import "./globals.css";

const workSans = Work_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-work-sans",
});

// Display face for public-site headings (see public/css/kwarko-refresh.css).
const outfit = Outfit({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-outfit",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://kwarko.co.ke"),
  title: {
    default: "Kwarko — Kenya homes & land",
    template: "%s | Kwarko",
  },
  description:
    "Kwarko helps you buy, sell, and rent homes and land across Kenya — from Nairobi and Mombasa to Kisumu, Nakuru, and beyond.",
  keywords: [
    "Kenya real estate",
    "Nairobi property",
    "Mombasa homes",
    "land for sale Kenya",
    "Kwarko",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${workSans.variable} ${outfit.variable}`}>
      <head>
        <link rel="icon" href="/favicon.png" />
      </head>
      <body className={workSans.className}>{children}</body>
    </html>
  );
}
