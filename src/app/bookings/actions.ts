"use server";

import { redirect } from "next/navigation";
import { startPayment } from "@/lib/payments";
import { parseKuwaitTime } from "@shared/bookings";

export type BookState = { error?: string; serviceId: string; startsAt: string };

export async function bookAndPay(_prev: BookState, formData: FormData): Promise<BookState> {
  const serviceId = String(formData.get("service_id") ?? "");
  const startsAt = String(formData.get("starts_at") ?? "");
  const fail = (error: string): BookState => ({ error, serviceId, startsAt });

  if (!/^\d+$/.test(serviceId)) return fail("Choose a service.");
  const start = parseKuwaitTime(startsAt);
  if (!start || start.getTime() < Date.now()) return fail("Choose a time in the future.");

  const payment = await startPayment(Number(serviceId), start);
  if (!payment.ok) return fail(payment.error);

  // Card details are typed on MyFatoorah's page, never on ours.
  redirect(payment.data.paymentUrl);
}
