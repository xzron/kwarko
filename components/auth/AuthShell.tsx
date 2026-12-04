import Link from "next/link";
import { LuArrowLeft } from "react-icons/lu";

/** Card layout shared by the login and signup pages. */
export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <main className="auth-page">
      <div className="auth-bg" aria-hidden />
      <span className="auth-blob auth-blob-1" aria-hidden />
      <span className="auth-blob auth-blob-2" aria-hidden />

      <div className="auth-wrap">
        <Link href="/" className="auth-back">
          <LuArrowLeft aria-hidden /> Back to site
        </Link>

        <section className="auth-card">
          <header className="auth-head">
            <Link href="/" className="auth-mark" aria-label="Kwarko home">
              <HouseMark />
            </Link>
            <h1 className="auth-title">{title}</h1>
            <p className="auth-subtitle">{subtitle}</p>
          </header>

          {children}

          <svg className="auth-deco" viewBox="0 0 600 110" preserveAspectRatio="none" aria-hidden>
            <path d="M0 60 C120 10 240 20 330 62 S520 110 600 70 V110 H0 Z" fill="currentColor" />
          </svg>
          <Skyline />
        </section>
      </div>
    </main>
  );
}

function HouseMark() {
  return (
    <svg viewBox="0 0 64 56" width="64" height="56" aria-hidden>
      <path
        d="M6 28 L32 6 L58 28 M47 15 V7 M14 24 V50 M50 24 V50"
        fill="none"
        stroke="#14283d"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <g fill="#c4552d">
        <rect x="24" y="26" width="7" height="7" rx="1.5" />
        <rect x="33" y="26" width="7" height="7" rx="1.5" />
        <rect x="24" y="35" width="7" height="7" rx="1.5" />
        <rect x="33" y="35" width="7" height="7" rx="1.5" />
      </g>
    </svg>
  );
}

function Skyline() {
  return (
    <svg className="auth-skyline" viewBox="0 0 180 80" aria-hidden>
      <g fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round">
        <path d="M4 78 H176" />
        <path d="M14 78 V52 L32 38 L50 52 V78 M26 78 V64 H38 V78" />
        <path d="M50 78 V44 L74 24 L98 44 V78 M66 78 V60 H82 V78 M58 50 H66 V56 H58 Z M82 50 H90 V56 H82 Z" />
        <path d="M98 78 V30 L112 18 L126 30 V78 M106 40 H118 M106 52 H118 M106 64 H118" />
        <path d="M126 78 V56 L140 46 L154 56 V78 M136 78 V66 H144 V78" />
        <path d="M164 78 V62 M164 62 C156 62 156 48 164 46 C172 48 172 62 164 62" />
      </g>
    </svg>
  );
}
