/* eslint-disable @next/next/no-css-tags -- legacy public-site stylesheets are served from /public as-is */
import { BootstrapClient } from "@/components/BootstrapClient";
import { AOSInit } from "@/components/AOSInit";
import { Preloader } from "@/components/Preloader";
import { PreloaderShell } from "@/components/PreloaderShell";
import { CounterInit } from "@/components/CounterInit";

/**
 * Stylesheets and scripts for the public site and auth pages (Bootstrap-based theme).
 * Kept out of the root layout so the Tailwind portal never loads them.
 */
export function SiteChrome({ children }: { children: React.ReactNode }) {
  return (
    <>
      <link rel="stylesheet" href="/fonts/icomoon/style.css" precedence="site" />
      <link rel="stylesheet" href="/fonts/flaticon/font/flaticon.css" precedence="site" />
      <link rel="stylesheet" href="/css/tiny-slider.css" precedence="site" />
      <link rel="stylesheet" href="/css/aos.css" precedence="site" />
      <link rel="stylesheet" href="/css/kwarko.css" precedence="site" />
      <link rel="stylesheet" href="/css/kwarko-refresh.css" precedence="site" />
      <link
        rel="stylesheet"
        href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"
        precedence="site"
      />
      <BootstrapClient />
      <AOSInit />
      <PreloaderShell />
      <Preloader />
      {children}
      <CounterInit />
    </>
  );
}
