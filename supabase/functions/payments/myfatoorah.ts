// Everything that talks to MyFatoorah. No database code here.

const TEST_API_URL = "https://apitest.myfatoorah.com";
// The shared test key MyFatoorah publishes in its docs. It only works on the test
// address and moves no real money: https://docs.myfatoorah.com/docs/test-token
const TEST_API_KEY = "SK_KWT_vVZlnnAqu8jRByOWaRPNId4ShzEDNt256dvnjebuyzo52dXjAfRx2ixW5umjWSUx";

export type Config = { apiUrl: string; apiKey: string; webhookSecret: string; isTest: boolean };

// Going live means setting these three as Edge Function secrets. A live address
// without its own key and webhook secret refuses to run.
export function readConfig(env: (name: string) => string | undefined): Config {
  const apiUrl = (env("MYFATOORAH_API_URL") || TEST_API_URL).replace(/\/+$/, "");
  const isTest = apiUrl === TEST_API_URL;
  const apiKey = env("MYFATOORAH_API_KEY") || (isTest ? TEST_API_KEY : "");
  const webhookSecret = env("MYFATOORAH_WEBHOOK_SECRET") || "";
  if (!apiKey || (!isTest && !webhookSecret)) {
    throw new Error("Live MyFatoorah needs MYFATOORAH_API_KEY and MYFATOORAH_WEBHOOK_SECRET.");
  }
  return { apiUrl, apiKey, webhookSecret, isTest };
}

export type PaymentDetails = {
  Invoice: { Id: string; Status: string; ExternalIdentifier: string | null };
  Transaction: {
    Status: string;
    PaymentId: string;
    PaymentMethod: string;
    Error?: { Message?: string };
  };
  Amount: { DisplayCurrency: string; ValueInDisplayCurrency: string };
};

async function call<T>(config: Config, path: string, body?: unknown): Promise<T> {
  const response = await fetch(`${config.apiUrl}${path}`, {
    method: body ? "POST" : "GET",
    headers: {
      authorization: `Bearer ${config.apiKey}`,
      "content-type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(15_000),
  });
  const json = await response.json().catch(() => null);
  if (!response.ok || !json?.IsSuccess || !json.Data) {
    const reasons = (json?.ValidationErrors ?? []).map((e: { Error: string }) => e.Error);
    throw new Error(
      `MyFatoorah ${response.status}: ${reasons.join(", ") || json?.Message || "no details"}`,
    );
  }
  return json.Data as T;
}

export function createPayment(
  config: Config,
  order: { bookingId: string; amount: number; currency: string; returnUrl: string; webhookUrl: string },
) {
  // No customer name or email: the shared test account can be seen by other developers.
  return call<{ InvoiceId: string; PaymentURL: string }>(config, "/v3/payments", {
    Order: {
      Amount: order.amount,
      Currency: order.currency,
      ExternalIdentifier: order.bookingId,
    },
    IntegrationUrls: { Redirection: order.returnUrl, Webhook: order.webhookUrl },
    Language: "EN",
  });
}

export function getPayment(config: Config, paymentId: string) {
  return call<PaymentDetails>(config, `/v3/payments/${encodeURIComponent(paymentId)}`);
}

// MyFatoorah has two webhook formats. Your account's portal chooses which one it sends;
// the shared test account sends V1.
export type WebhookEvent = {
  // V2: https://docs.myfatoorah.com/docs/webhook-v2-payment-status-data-model
  Event?: string | { Code?: number; Name?: string; Reference?: string };
  // V1: https://docs.myfatoorah.com/docs/transaction-data-model
  EventType?: number;
  Data?: Record<string, unknown> & {
    Invoice?: { Id?: string; Status?: string; ExternalIdentifier?: string | null };
    Transaction?: { Status?: string; PaymentId?: string };
  };
};

const isV2 = (event: WebhookEvent) => typeof event.Event === "object" && event.Event !== null;

export function isPaymentEvent(event: WebhookEvent) {
  const code = typeof event.Event === "object" ? event.Event?.Code : event.EventType;
  return Number(code) === 1;
}

export function eventPaymentId({ Data }: WebhookEvent) {
  return String(Data?.Transaction?.PaymentId ?? Data?.PaymentId ?? "");
}

// V1 signs these fields in this order. "Curreny" is MyFatoorah's own spelling.
const V1_SIGNED_FIELDS =
  ("AuthorizationId BaseCurrency CreatedDate CustomerEmail CustomerMobile CustomerName " +
    "CustomerReference DisplayCurrency InvoiceId InvoiceReference InvoiceValueInBaseCurrency " +
    "InvoiceValueInDisplayCurreny InvoiceValueInPayCurrency PayCurrency PaymentId PaymentMethod " +
    "ReferenceId TrackId TransactionStatus UserDefinedField").split(" ");

// The exact text MyFatoorah signs. Empty values stay in, as "Name=".
export function signedText(event: WebhookEvent) {
  const { Data } = event;
  const fields: [string, unknown][] = isV2(event)
    ? [
        ["Invoice.Id", Data?.Invoice?.Id],
        ["Invoice.Status", Data?.Invoice?.Status],
        ["Transaction.Status", Data?.Transaction?.Status],
        ["Transaction.PaymentId", Data?.Transaction?.PaymentId],
        ["Invoice.ExternalIdentifier", Data?.Invoice?.ExternalIdentifier],
      ]
    : V1_SIGNED_FIELDS.map((name) => [name, Data?.[name]]);
  return fields.map(([name, value]) => `${name}=${value ?? ""}`).join(",");
}

export async function hasValidSignature(event: WebhookEvent, signature: string, secret: string) {
  if (!secret || !signature) return false;
  let given: Uint8Array<ArrayBuffer>;
  try {
    given = Uint8Array.from(atob(signature), (c) => c.charCodeAt(0));
  } catch {
    return false;
  }
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["verify"],
  );
  return crypto.subtle.verify("HMAC", key, given, encoder.encode(signedText(event)));
}

// "paid" only when MyFatoorah says so AND it is the right booking, amount and currency.
export function checkPayment(
  details: PaymentDetails,
  expected: { bookingId: string; invoiceId: string; amount: number; currency: string },
): "paid" | "not_paid" | "mismatch" {
  const matches =
    String(details.Invoice.Id) === expected.invoiceId &&
    details.Invoice.ExternalIdentifier === expected.bookingId &&
    details.Amount.DisplayCurrency === expected.currency &&
    // Compare in fils (1/1000 KD) to avoid decimal rounding surprises.
    Math.round(Number(details.Amount.ValueInDisplayCurrency) * 1000) ===
      Math.round(expected.amount * 1000);
  if (!matches) return "mismatch";
  return details.Invoice.Status === "PAID" ? "paid" : "not_paid";
}
