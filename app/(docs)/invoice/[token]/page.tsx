import type { Metadata } from "next";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { DocNotFound, InvoiceDocument, type InvoiceDoc } from "@/components/portal/Documents";

type Props = { params: Promise<{ token: string }> };

const getInvoice = cache(async (token: string) => {
  if (!/^[0-9a-f]{64}$/.test(token)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_invoice_document", { _token: token });
  if (error) throw error;
  return data as InvoiceDoc | null;
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const doc = await getInvoice((await params).token);
  return { title: doc ? `Invoice ${doc.number} · ${doc.organization}` : "Invoice" };
}

export default async function InvoicePage({ params }: Props) {
  const doc = await getInvoice((await params).token);
  return doc ? <InvoiceDocument doc={doc} /> : <DocNotFound kind="invoice" />;
}
