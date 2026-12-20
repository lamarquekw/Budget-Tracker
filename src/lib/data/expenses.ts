import { getSupabase } from "@/lib/supabase";
import { RECEIPT_LINK_SECONDS, RECEIPTS_BUCKET, type Expense } from "@shared/expenses";

// Reads run as the logged-in user, so row level security only returns their rows.
export async function listExpenses(): Promise<Expense[]> {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("expenses")
    .select("*")
    .order("spent_on", { ascending: false })
    .order("id", { ascending: false });

  if (error) throw new Error(`Could not load expenses: ${error.message}`);
  return (data ?? []) as Expense[];
}

// The bucket is private, so each receipt gets a link that stops working after an hour.
// A failure here only hides the receipt links; the expenses still show.
export async function getReceiptUrls(expenses: Expense[]) {
  const urls = new Map<string, string>();
  const paths = expenses.flatMap((e) => (e.receipt_path ? [e.receipt_path] : []));
  if (paths.length === 0) return urls;

  const supabase = await getSupabase();
  const { data, error } = await supabase.storage
    .from(RECEIPTS_BUCKET)
    .createSignedUrls(paths, RECEIPT_LINK_SECONDS);
  if (error) console.error("Could not create receipt links:", error.message);

  for (const item of data ?? []) {
    if (item.path && item.signedUrl) urls.set(item.path, item.signedUrl);
  }
  return urls;
}
