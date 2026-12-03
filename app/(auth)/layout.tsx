import "@/styles/auth.css";
import { SiteChrome } from "@/components/SiteChrome";

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <SiteChrome>{children}</SiteChrome>;
}
