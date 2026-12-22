import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageShell } from "@/components/page-shell";
import { Card, CardTitle } from "@/components/ui/card";
import { verifyPayment } from "@/lib/payments";

export const metadata: Metadata = { title: "Payment · Budget Tracker" };

type SearchParams = PageProps<"/bookings/return">["searchParams"];

// Coming back here proves nothing: anyone can open this address. The Edge Function
// asks MyFatoorah whether the payment really went through.
async function PaymentResult({ searchParams }: { searchParams: SearchParams }) {
  const { paymentId } = await searchParams;
  const result = await verifyPayment(typeof paymentId === "string" ? paymentId : "");

  const [title, text] = !result.ok
    ? ["We couldn't check your payment", `${result.error} Your bookings page shows the latest status.`]
    : result.data.status === "paid"
      ? ["Payment received", "Your booking is confirmed."]
      : ["Payment not completed", "Your booking isn't confirmed yet. You can pay from your bookings page."];

  return (
    <div role="status">
      <CardTitle>{title}</CardTitle>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{text}</p>
    </div>
  );
}

export default function PaymentReturnPage({ searchParams }: PageProps<"/bookings/return">) {
  return (
    <PageShell title="Payment" description="The result of your payment." current="/bookings">
      <Card className="mx-auto max-w-md p-6 text-center">
        <Suspense fallback={<p role="status">Checking your payment…</p>}>
          <PaymentResult searchParams={searchParams} />
        </Suspense>
        <Link
          href="/bookings"
          className="mt-4 inline-block py-2 text-sm font-medium text-emerald-700 underline underline-offset-4 dark:text-emerald-400"
        >
          Go to my bookings
        </Link>
      </Card>
    </PageShell>
  );
}
