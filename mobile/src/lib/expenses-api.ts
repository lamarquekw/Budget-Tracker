import {
  checkReceipt,
  receiptPath,
  RECEIPT_LINK_SECONDS,
  RECEIPTS_BUCKET,
  type Expense,
  type NewExpense,
} from '@shared/expenses';

import { supabase } from './supabase';

// Every call runs as the logged-in user; row level security limits it to their rows.

export type PickedReceipt = { uri: string; name: string; type: string };

export async function listExpenses(): Promise<Expense[]> {
  const { data, error } = await supabase
    .from('expenses')
    .select('*')
    .order('spent_on', { ascending: false })
    .order('id', { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as Expense[];
}

async function uploadReceipt(userId: string, receipt: PickedReceipt) {
  const body = await (await fetch(receipt.uri)).arrayBuffer();
  const problem = checkReceipt({ type: receipt.type, size: body.byteLength });
  if (problem) throw new Error(problem);

  const fileId = `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
  const path = receiptPath(userId, fileId, receipt.type);
  const { error } = await supabase.storage
    .from(RECEIPTS_BUCKET)
    .upload(path, body, { contentType: receipt.type });
  if (error) throw new Error(`Could not upload receipt: ${error.message}`);
  return path;
}

export async function addExpense(
  userId: string,
  expense: NewExpense,
  receipt: PickedReceipt | null,
) {
  // Upload first, so a saved row never points at a file that doesn't exist.
  const path = receipt ? await uploadReceipt(userId, receipt) : null;

  const { error } = await supabase.from('expenses').insert({ ...expense, receipt_path: path });
  if (error) {
    if (path) await supabase.storage.from(RECEIPTS_BUCKET).remove([path]);
    throw new Error(`Could not save: ${error.message}`);
  }
}

export async function deleteExpense(expense: Expense) {
  const { error } = await supabase.from('expenses').delete().eq('id', expense.id);
  if (error) throw new Error(error.message);
  if (expense.receipt_path) {
    await supabase.storage.from(RECEIPTS_BUCKET).remove([expense.receipt_path]);
  }
}

export async function getReceiptUrl(path: string) {
  const { data, error } = await supabase.storage
    .from(RECEIPTS_BUCKET)
    .createSignedUrl(path, RECEIPT_LINK_SECONDS);
  if (error) throw new Error(error.message);
  return data.signedUrl;
}
