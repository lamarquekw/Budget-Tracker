"use server";

import { refresh } from "next/cache";
import { getSupabase } from "@/lib/supabase";

export type FormState = { error?: string; ok?: boolean };

function text(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

export async function addExpense(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const description = text(formData, "description");
  const category = text(formData, "category");
  const spentOn = text(formData, "spent_on");
  const paymentMethod = text(formData, "payment_method");
  const notes = text(formData, "notes");
  const amount = Number(text(formData, "amount"));

  if (!description) return { error: "Write what you spent it on." };
  if (description.length > 200) return { error: "Description is too long." };
  if (!Number.isFinite(amount) || amount <= 0)
    return { error: "Amount must be a number above 0." };
  if (amount >= 10_000_000) return { error: "Amount is too large." };
  if (!category) return { error: "Choose a category." };
  if (spentOn && !/^\d{4}-\d{2}-\d{2}$/.test(spentOn))
    return { error: "That date doesn't look right." };

  const { error } = await getSupabase()
    .from("expenses")
    .insert({
      description,
      amount: Math.round(amount * 1000) / 1000,
      category,
      // Left empty → the database fills in today's date.
      ...(spentOn ? { spent_on: spentOn } : {}),
      payment_method: paymentMethod || null,
      notes: notes || null,
    });

  if (error) return { error: `Could not save: ${error.message}` };

  refresh();
  return { ok: true };
}

export async function deleteExpense(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) return;

  const { error } = await getSupabase().from("expenses").delete().eq("id", id);
  if (error) throw new Error(`Could not delete: ${error.message}`);

  refresh();
}
