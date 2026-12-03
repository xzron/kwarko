import type { Metadata } from "next";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { DocNotFound, ReceiptDocument, type ReceiptDoc } from "@/components/portal/Documents";

type Props = { params: Promise<{ token: string }> };

const getReceipt = cache(async (token: string) => {
  if (!/^[0-9a-f]{64}$/.test(token)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_receipt_document", { _token: token });
  if (error) throw error;
  return data as ReceiptDoc | null;
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const doc = await getReceipt((await params).token);
  return { title: doc ? `Receipt ${doc.number} · ${doc.organization}` : "Receipt" };
}

export default async function ReceiptPage({ params }: Props) {
  const doc = await getReceipt((await params).token);
  return doc ? <ReceiptDocument doc={doc} /> : <DocNotFound kind="receipt" />;
}
