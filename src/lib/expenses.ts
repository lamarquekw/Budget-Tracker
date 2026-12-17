// Shared expense types and constants (safe to use in client and server code).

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
  user_id: string;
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
