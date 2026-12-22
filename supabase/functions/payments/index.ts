// The only code that can create bookings or mark them paid.
//
//   POST /payments/create   logged-in user   makes a booking and its payment link
//   POST /payments/verify   logged-in user   checks a payment after coming back
//   GET  /payments/return   customer         sends them from MyFatoorah to the website
//   POST /payments/webhook  MyFatoorah       reports a payment, even if the tab was closed
//
// Deployed without Supabase's own login check because MyFatoorah can't log in.
// create and verify check the user below.

import { createClient } from "npm:@supabase/supabase-js@2";
import {
  checkPayment,
  createPayment,
  eventPaymentId,
  getPayment,
  hasValidSignature,
  isPaymentEvent,
  readConfig,
  type WebhookEvent,
} from "./myfatoorah.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const FUNCTION_URL = `${SUPABASE_URL}/functions/v1/payments`;
// Where customers land after paying. Set the SITE_URL secret to use another address.
const SITE_URL = (
  Deno.env.get("SITE_URL") || "https://budget-tracker-tawny-nine.vercel.app"
).replace(/\/+$/, "");

const config = readConfig((name) => Deno.env.get(name));
const db = createClient(SUPABASE_URL, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false, autoRefreshToken: false },
});

class HttpError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

const json = (body: unknown, status = 200) => Response.json(body, { status });

async function readBody<T>(req: Request): Promise<Partial<T>> {
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") throw new HttpError(400, "Send a JSON body.");
  return body;
}

async function requireUser(req: Request) {
  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  const { data } = token ? await db.auth.getUser(token) : { data: { user: null } };
  if (!data.user) throw new HttpError(401, "Log in again.");
  return data.user;
}

async function create(req: Request) {
  const user = await requireUser(req);
  const { serviceId, startsAt } = await readBody<{ serviceId: number; startsAt: string }>(req);

  const start = new Date(String(startsAt));
  if (!Number.isInteger(serviceId)) throw new HttpError(400, "Choose a service.");
  if (Number.isNaN(start.getTime()) || start.getTime() < Date.now())
    throw new HttpError(400, "Choose a time in the future.");

  // The price comes from the database, never from the browser.
  const { data: service, error: serviceError } = await db
    .from("services")
    .select("id, price")
    .eq("id", serviceId)
    .eq("active", true)
    .maybeSingle();
  if (serviceError) throw serviceError;
  if (!service) throw new HttpError(404, "That service isn't available.");

  const { data: booking, error: bookingError } = await db
    .from("bookings")
    .insert({
      user_id: user.id,
      service_id: service.id,
      starts_at: start.toISOString(),
      amount: service.price,
    })
    .select("id, amount, currency")
    .single();
  if (bookingError) throw bookingError;

  try {
    const invoice = await createPayment(config, {
      bookingId: booking.id,
      amount: Number(booking.amount),
      currency: booking.currency,
      returnUrl: `${FUNCTION_URL}/return`,
      webhookUrl: `${FUNCTION_URL}/webhook`,
    });
    const { error } = await db.from("payments").insert({
      booking_id: booking.id,
      invoice_id: String(invoice.InvoiceId),
      payment_url: invoice.PaymentURL,
    });
    if (error) throw error;
    return json({ paymentUrl: invoice.PaymentURL }, 201);
  } catch (error) {
    // The customer never got a payment link, so don't leave a dead booking behind.
    await db.from("bookings").delete().eq("id", booking.id);
    console.error("Could not create payment:", error);
    throw new HttpError(502, "The payment page didn't open. Nothing was charged. Try again.");
  }
}

// Asks MyFatoorah for the real status, then updates the booking.
// Returns null when the payment isn't one of ours.
async function settle(paymentId: string, source: "webhook" | "return") {
  const details = await getPayment(config, paymentId);
  const invoiceId = String(details.Invoice.Id);

  const { data: payment, error } = await db
    .from("payments")
    .select("status, booking:bookings!inner(id, user_id, amount, currency)")
    .eq("invoice_id", invoiceId)
    .maybeSingle();
  if (error) throw error;
  if (!payment) return null;

  // One payment has one booking, but the untyped client describes joins as lists.
  const booking = payment.booking as unknown as {
    id: string;
    user_id: string;
    amount: number;
    currency: string;
  };
  if (payment.status === "paid") return { userId: booking.user_id, status: "paid" as const };

  const result = checkPayment(details, {
    bookingId: booking.id,
    invoiceId,
    amount: Number(booking.amount),
    currency: booking.currency,
  });

  if (result === "paid") {
    const { error: paidError } = await db.rpc("mark_booking_paid", {
      p_invoice_id: invoiceId,
      p_payment_id: details.Transaction.PaymentId,
      p_method: details.Transaction.PaymentMethod,
      p_confirmed_by: source,
    });
    if (paidError) throw paidError;
    return { userId: booking.user_id, status: "paid" as const };
  }

  if (result === "mismatch") console.error("Payment does not match its booking:", invoiceId);
  const failed = ["FAILED", "CANCELED"].includes(details.Transaction.Status);
  // Still in progress: nothing has gone wrong, so there is no reason to save.
  if (result === "not_paid" && !failed)
    return { userId: booking.user_id, status: "pending" as const };

  const reason =
    result === "mismatch"
      ? "The payment did not match the booking."
      : details.Transaction.Error?.Message || "The payment was not completed.";
  const { error: updateError } = await db
    .from("payments")
    .update({ last_error: reason })
    .eq("invoice_id", invoiceId)
    .neq("status", "paid");
  if (updateError) throw updateError;
  return { userId: booking.user_id, status: "pending" as const };
}

async function verify(req: Request) {
  const user = await requireUser(req);
  const { paymentId } = await readBody<{ paymentId: string }>(req);
  if (typeof paymentId !== "string" || !/^\d{5,40}$/.test(paymentId))
    throw new HttpError(400, "That payment link isn't valid.");

  const result = await settle(paymentId, "return");
  if (!result || result.userId !== user.id) throw new HttpError(404, "Payment not found.");
  return json({ status: result.status });
}

function sendBackToWebsite(url: URL) {
  // Only pass on the ID. It proves nothing by itself; the website asks us to verify it.
  const paymentId = url.searchParams.get("paymentId") ?? "";
  const target = new URL(`${SITE_URL}/bookings/return`);
  target.searchParams.set("paymentId", paymentId);
  return new Response(null, { status: 303, headers: { location: target.href } });
}

async function webhook(req: Request) {
  const event = await readBody<WebhookEvent>(req);
  // Refunds, deposits and other events aren't used here.
  if (!isPaymentEvent(event)) return json({ ignored: true });

  if (config.webhookSecret) {
    const signature = req.headers.get("myfatoorah-signature") ?? "";
    if (!(await hasValidSignature(event, signature, config.webhookSecret)))
      throw new HttpError(401, "Bad signature.");
  } else {
    // Test mode only (readConfig refuses this when live). The shared test account
    // doesn't sign its events. settle() still asks MyFatoorah directly, so a fake
    // message can't mark anything paid.
    console.warn("Webhook signature not checked: MYFATOORAH_WEBHOOK_SECRET is not set.");
  }

  const paymentId = eventPaymentId(event);
  if (!/^\d{5,40}$/.test(paymentId)) throw new HttpError(400, "Missing payment ID.");

  // If this throws we answer 500, and MyFatoorah sends the event again.
  const result = await settle(paymentId, "webhook");
  console.log("Webhook handled:", paymentId, result?.status ?? "not ours");
  return json({ received: true });
}

Deno.serve(async (req) => {
  const url = new URL(req.url);
  const route = `${req.method} ${url.pathname.split("/").pop()}`;
  try {
    if (route === "POST create") return await create(req);
    if (route === "POST verify") return await verify(req);
    if (route === "GET return") return sendBackToWebsite(url);
    if (route === "POST webhook") return await webhook(req);
    return json({ error: "Not found." }, 404);
  } catch (error) {
    if (error instanceof HttpError) return json({ error: error.message }, error.status);
    console.error(route, error);
    return json({ error: "Something went wrong. Try again." }, 500);
  }
});
