import { createClient } from "@supabase/supabase-js";

// Server-only Supabase client. The URL and key come from .env and are never
// sent to the browser (they don't start with NEXT_PUBLIC_).
export function getSupabase() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error(
      "Missing SUPABASE_URL or SUPABASE_PUBLISHABLE_KEY. Copy .env.example to .env and fill them in.",
    );
  }
  return createClient(url, key, { auth: { persistSession: false } });
}

export type Expense = {
  id: number;
  created_at: string;
  spent_on: string;
  description: string;
  amount: number;
  category: string;
  payment_method: string | null;
  notes: string | null;
  receipt_path: string | null;
};

export const RECEIPTS_BUCKET = "receipts";
export const RECEIPT_MAX_BYTES = 5 * 1024 * 1024;
// Allowed receipt file types → file extension used in storage.
export const RECEIPT_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/heic": "heic",
  "application/pdf": "pdf",
};

export const CATEGORIES = [
  "Food",
  "Transport",
  "Bills",
  "Shopping",
  "Entertainment",
  "Health",
  "Other",
];

export const PAYMENT_METHODS = ["Cash", "KNET", "Card"];

export function formatKD(amount: number) {
  return `${Number(amount).toFixed(3)} KD`;
}
