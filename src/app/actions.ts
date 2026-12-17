"use server";

import { refresh } from "next/cache";
import {
  getCurrentUser,
  getSupabase,
  RECEIPTS_BUCKET,
  RECEIPT_MAX_BYTES,
  RECEIPT_TYPES,
} from "@/lib/supabase";

export type FormState = { error?: string; ok?: boolean };

function text(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

export async function addExpense(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) return { error: "You're logged out. Log in again." };

  const description = text(formData, "description");
  const category = text(formData, "category");
  const spentOn = text(formData, "spent_on");
  const paymentMethod = text(formData, "payment_method");
  const notes = text(formData, "notes");
  const amount = Number(text(formData, "amount"));
  const receipt = formData.get("receipt");

  if (!description) return { error: "Write what you spent it on." };
  if (description.length > 200) return { error: "Description is too long." };
  if (!Number.isFinite(amount) || amount <= 0)
    return { error: "Amount must be a number above 0." };
  if (amount >= 10_000_000) return { error: "Amount is too large." };
  if (!category) return { error: "Choose a category." };
  if (spentOn && !/^\d{4}-\d{2}-\d{2}$/.test(spentOn))
    return { error: "That date doesn't look right." };

  // An empty file input still sends a File with size 0.
  const file = receipt instanceof File && receipt.size > 0 ? receipt : null;
  if (file) {
    if (!RECEIPT_TYPES[file.type])
      return { error: "Receipt must be a JPEG, PNG, WebP, HEIC image or a PDF." };
    if (file.size > RECEIPT_MAX_BYTES) return { error: "Receipt must be 5 MB or smaller." };
  }

  const supabase = await getSupabase();

  // Upload the receipt first, into the user's own folder, so the row is only
  // saved with a file that exists.
  let receiptPath: string | null = null;
  if (file) {
    receiptPath = `${user.id}/${crypto.randomUUID()}.${RECEIPT_TYPES[file.type]}`;
    const { error } = await supabase.storage
      .from(RECEIPTS_BUCKET)
      .upload(receiptPath, file, { contentType: file.type });
    if (error) return { error: `Could not upload receipt: ${error.message}` };
  }

  // user_id is filled in by the database from the logged-in user.
  const { error } = await supabase.from("expenses").insert({
    description,
    amount: Math.round(amount * 1000) / 1000,
    category,
    // Left empty → the database fills in today's date.
    ...(spentOn ? { spent_on: spentOn } : {}),
    payment_method: paymentMethod || null,
    notes: notes || null,
    receipt_path: receiptPath,
  });

  if (error) {
    if (receiptPath) await supabase.storage.from(RECEIPTS_BUCKET).remove([receiptPath]);
    return { error: `Could not save: ${error.message}` };
  }

  refresh();
  return { ok: true };
}

export async function deleteExpense(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) return;

  // Row level security only lets this delete the user's own row.
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("expenses")
    .delete()
    .eq("id", id)
    .select("receipt_path");
  if (error) throw new Error(`Could not delete: ${error.message}`);

  const paths = (data ?? [])
    .map((row) => row.receipt_path as string | null)
    .filter((p): p is string => Boolean(p));
  if (paths.length > 0) await supabase.storage.from(RECEIPTS_BUCKET).remove(paths);

  refresh();
}
