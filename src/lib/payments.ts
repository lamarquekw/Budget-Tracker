import { FunctionsHttpError } from "@supabase/supabase-js";
import { getSupabase } from "@/lib/supabase";

type Result<T> = { ok: true; data: T } | { ok: false; error: string };

// Calls the "payments" Edge Function as the logged-in user. The website never
// holds the MyFatoorah key and can't mark a booking paid itself.
async function callPayments<T>(route: "create" | "verify", body: object): Promise<Result<T>> {
  const supabase = await getSupabase();
  const { data, error } = await supabase.functions.invoke<T>(`payments/${route}`, { body });
  if (!error && data) return { ok: true, data };

  if (error instanceof FunctionsHttpError) {
    const reply = await error.context.json().catch(() => null);
    if (typeof reply?.error === "string") return { ok: false, error: reply.error };
  }
  console.error(`payments/${route} failed:`, error);
  return { ok: false, error: "Could not reach the payment service. Try again." };
}

export const startPayment = (serviceId: number, startsAt: Date) =>
  callPayments<{ paymentUrl: string }>("create", {
    serviceId,
    startsAt: startsAt.toISOString(),
  });

export const verifyPayment = (paymentId: string) =>
  callPayments<{ status: "paid" | "pending" }>("verify", { paymentId });
