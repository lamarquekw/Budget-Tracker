import { getSupabase } from "@/lib/supabase";
import type { Booking, Service } from "@shared/bookings";

export async function listServices(): Promise<Service[]> {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("services")
    .select("id, name, description, duration_minutes, price")
    .order("price");
  if (error) throw new Error(`Could not load services: ${error.message}`);
  return data ?? [];
}

type BookingRow = {
  id: string;
  starts_at: string;
  amount: number;
  status: Booking["status"];
  service: { name: string } | null;
  payment: { payment_url: string; method: string | null; last_error: string | null } | null;
};

// Row level security only returns the logged-in user's bookings.
export async function listBookings(): Promise<Booking[]> {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from("bookings")
    .select(
      "id, starts_at, amount, status, service:services(name), payment:payments(payment_url, method, last_error)",
    )
    .order("created_at", { ascending: false })
    .overrideTypes<BookingRow[], { merge: false }>();
  if (error) throw new Error(`Could not load bookings: ${error.message}`);

  return (data ?? []).map((row) => ({
    id: row.id,
    serviceName: row.service?.name ?? "Service no longer offered",
    startsAt: row.starts_at,
    amount: row.amount,
    status: row.status,
    paymentUrl: row.payment?.payment_url ?? null,
    method: row.payment?.method ?? null,
    lastError: row.payment?.last_error ?? null,
  }));
}
