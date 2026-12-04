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
    default: "Kwarko — houses to rent & property management in Kenya",
    template: "%s | Kwarko",
  },
  description:
    "Find vacant houses to rent across Kenya, listed directly by landlords, and manage rental properties, tenants, rent and repairs with Kwarko.",
  keywords: [
    "houses to rent Kenya",
    "bedsitters to let",
    "property management Kenya",
    "rent collection M-Pesa",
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
