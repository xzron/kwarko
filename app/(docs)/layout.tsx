import type { Metadata } from "next";
import "@/styles/portal.css";
import { DocShell } from "@/components/portal/Documents";

export const metadata: Metadata = { robots: { index: false, follow: false } };

/** Invoices and receipts opened from a shared link: no login needed, no site or portal chrome. */
export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return <DocShell>{children}</DocShell>;
}
