"use server";

import { refresh } from "next/cache";
import { getCurrentUser, getSupabase } from "@/lib/supabase";
import {
  checkReceipt,
  EMPTY_EXPENSE_FORM,
  parseExpense,
  receiptPath,
  RECEIPTS_BUCKET,
  type ExpenseFormValues,
} from "@shared/expenses";

export type AddExpenseState =
  | { status: "idle" | "saved"; values: ExpenseFormValues }
  | { status: "error"; values: ExpenseFormValues; error: string };

export type DeleteExpenseState = { error?: string };

function readValues(formData: FormData): ExpenseFormValues {
  const text = (name: keyof ExpenseFormValues) => {
    const value = formData.get(name);
    return typeof value === "string" ? value : "";
  };
  return {
    description: text("description"),
    amount: text("amount"),
    category: text("category"),
    spent_on: text("spent_on"),
    payment_method: text("payment_method"),
    notes: text("notes"),
  };
}

export async function addExpense(
  _prev: AddExpenseState,
  formData: FormData,
): Promise<AddExpenseState> {
  const values = readValues(formData);
  const fail = (error: string): AddExpenseState => ({ status: "error", values, error });

  const user = await getCurrentUser();
  if (!user) return fail("You're logged out. Log in again.");

  const parsed = parseExpense(values);
  if (!parsed.ok) return fail(parsed.error);

  // An empty file input still sends a File with size 0.
  const receipt = formData.get("receipt");
  const file = receipt instanceof File && receipt.size > 0 ? receipt : null;
  const receiptError = file && checkReceipt(file);
  if (receiptError) return fail(receiptError);

  const supabase = await getSupabase();
  const bucket = supabase.storage.from(RECEIPTS_BUCKET);

  // Upload first, so a saved row never points at a file that doesn't exist.
  let path: string | null = null;
  if (file) {
    path = receiptPath(user.id, crypto.randomUUID(), file.type);
    const { error } = await bucket.upload(path, file, { contentType: file.type });
    if (error) return fail(`Could not upload receipt: ${error.message}`);
  }

  // user_id is filled in by the database from the logged-in user.
  const { error } = await supabase
    .from("expenses")
    .insert({ ...parsed.expense, receipt_path: path });
  if (error) {
    if (path) await bucket.remove([path]);
    return fail(`Could not save: ${error.message}`);
  }

  refresh();
  return { status: "saved", values: EMPTY_EXPENSE_FORM };
}

export async function deleteExpense(
  _prev: DeleteExpenseState,
  formData: FormData,
): Promise<DeleteExpenseState> {
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) return { error: "Could not delete this expense." };

  // Row level security only lets this delete the user's own row.
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("expenses")
    .delete()
    .eq("id", id)
    .select("receipt_path");
  if (error) return { error: `Could not delete: ${error.message}` };

  const paths = (data ?? []).flatMap((row) => (row.receipt_path ? [row.receipt_path] : []));
  if (paths.length > 0) await supabase.storage.from(RECEIPTS_BUCKET).remove(paths);

  refresh();
  return {};
}
