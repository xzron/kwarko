import type { Metadata } from "next";
import { Work_Sans } from "next/font/google";
import "./globals.css";
import { BootstrapClient } from "@/components/BootstrapClient";
import { AOSInit } from "@/components/AOSInit";
import { Preloader } from "@/components/Preloader";
import { PreloaderShell } from "@/components/PreloaderShell";
import { CounterInit } from "@/components/CounterInit";

const workSans = Work_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-work-sans",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://kwarko.example.com"),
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
    <html lang="en" className={workSans.variable}>
      <head>
        <link rel="icon" href="/favicon.png" />
        <link rel="stylesheet" href="/fonts/icomoon/style.css" />
        <link rel="stylesheet" href="/fonts/flaticon/font/flaticon.css" />
        <link rel="stylesheet" href="/css/tiny-slider.css" />
        <link rel="stylesheet" href="/css/aos.css" />
        <link rel="stylesheet" href="/css/kwarko.css" />
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"
        />
      </head>
      <body className={workSans.className}>
        <BootstrapClient />
        <AOSInit />
        <PreloaderShell />
        <Preloader />
        {children}
        <CounterInit />
      </body>
    </html>
  );
}
