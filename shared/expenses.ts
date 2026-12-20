// Expense rules shared by the website (Next.js) and the mobile app (Expo).
// Plain TypeScript only: no React, no Supabase, no platform APIs.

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
  user_id: string | null;
};

export const CATEGORIES = [
  "Food",
  "Transport",
  "Bills",
  "Shopping",
  "Entertainment",
  "Health",
  "Other",
] as const;

export const PAYMENT_METHODS = ["Cash", "KNET", "Card"] as const;

export const RECEIPTS_BUCKET = "receipts";
export const RECEIPT_LINK_SECONDS = 60 * 60;
export const RECEIPT_MAX_BYTES = 5 * 1024 * 1024;

// Allowed receipt file types and the file extension used in storage.
export const RECEIPT_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/heic": "heic",
  "application/pdf": "pdf",
};

export function formatKD(amount: number) {
  return `${Number(amount).toFixed(3)} KD`;
}

// What the user typed, before it has been checked.
export type ExpenseFormValues = {
  description: string;
  amount: string;
  category: string;
  spent_on: string;
  payment_method: string;
  notes: string;
};

export const EMPTY_EXPENSE_FORM: ExpenseFormValues = {
  description: "",
  amount: "",
  category: "",
  spent_on: "",
  payment_method: "",
  notes: "",
};

// What gets saved. No spent_on means the database fills in today's date.
export type NewExpense = {
  description: string;
  amount: number;
  category: string;
  spent_on?: string;
  payment_method: string | null;
  notes: string | null;
};

export type ParsedExpense =
  | { ok: true; expense: NewExpense }
  | { ok: false; error: string };

function isRealDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

export function parseExpense(values: ExpenseFormValues): ParsedExpense {
  const description = values.description.trim();
  const spentOn = values.spent_on.trim();
  const notes = values.notes.trim();
  // Round before checking, so 0.0001 can't slip through and be saved as 0.
  const amount = Math.round(Number(values.amount.trim()) * 1000) / 1000;

  if (!description) return { ok: false, error: "Write what you spent it on." };
  if (description.length > 200) return { ok: false, error: "Description is too long." };
  if (!Number.isFinite(amount) || amount <= 0)
    return { ok: false, error: "Amount must be a number above 0." };
  if (amount >= 10_000_000) return { ok: false, error: "Amount is too large." };
  if (!values.category) return { ok: false, error: "Choose a category." };
  if (spentOn && !isRealDate(spentOn))
    return { ok: false, error: "Enter a real date, like 2026-12-20." };
  if (notes.length > 500) return { ok: false, error: "Notes are too long." };

  return {
    ok: true,
    expense: {
      description,
      amount,
      category: values.category,
      ...(spentOn ? { spent_on: spentOn } : {}),
      payment_method: values.payment_method || null,
      notes: notes || null,
    },
  };
}

// Returns an error message, or null when the file is fine.
export function checkReceipt(file: { type: string; size: number }) {
  if (!RECEIPT_TYPES[file.type])
    return "Receipt must be a JPEG, PNG, WebP, HEIC image or a PDF.";
  if (file.size > RECEIPT_MAX_BYTES) return "Receipt must be 5 MB or smaller.";
  return null;
}

// Each user's receipts live in a folder named after their id (the storage rules need this).
export function receiptPath(userId: string, fileId: string, type: string) {
  return `${userId}/${fileId}.${RECEIPT_TYPES[type]}`;
}

export type CategoryTotal = { name: string; amount: number; share: number };

export type ExpenseSummary = {
  shown: Expense[];
  total: number;
  biggest: Expense | null;
  // Always covers every expense, so the filter options don't disappear.
  categories: CategoryTotal[];
};

export function summarizeExpenses(all: Expense[], category?: string): ExpenseSummary {
  const shown = category ? all.filter((e) => e.category === category) : all;

  const totals = new Map<string, number>();
  for (const e of all) {
    totals.set(e.category, (totals.get(e.category) ?? 0) + Number(e.amount));
  }
  const sorted = [...totals.entries()].sort((a, b) => b[1] - a[1]);
  const largest = sorted[0]?.[1] ?? 0;

  return {
    shown,
    total: shown.reduce((sum, e) => sum + Number(e.amount), 0),
    biggest: shown.reduce<Expense | null>(
      (max, e) => (!max || Number(e.amount) > Number(max.amount) ? e : max),
      null,
    ),
    categories: sorted.map(([name, amount]) => ({
      name,
      amount,
      share: largest ? amount / largest : 0,
    })),
  };
}
