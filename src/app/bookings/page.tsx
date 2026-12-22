import type { Metadata } from "next";
import { Suspense } from "react";
import { BookingForm } from "@/components/bookings/booking-form";
import { BookingList } from "@/components/bookings/booking-list";
import { PageShell } from "@/components/page-shell";
import { Card, CardTitle } from "@/components/ui/card";
import { listBookings, listServices } from "@/lib/data/bookings";

export const metadata: Metadata = { title: "Bookings · Budget Tracker" };

const loading = <p role="status" className="text-sm text-zinc-600 dark:text-zinc-400">Loading…</p>;

async function ServicePicker() {
  return <BookingForm services={await listServices()} />;
}

async function MyBookings() {
  return <BookingList bookings={await listBookings()} />;
}

export default function BookingsPage() {
  return (
    <PageShell
      title="Bookings"
      description="Book a session and pay online."
      current="/bookings"
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
        <Card className="h-fit p-5">
          <CardTitle className="mb-4">Book a session</CardTitle>
          <Suspense fallback={loading}>
            <ServicePicker />
          </Suspense>
        </Card>
        <Card className="h-fit min-w-0 p-5">
          <CardTitle className="mb-2">My bookings</CardTitle>
          <Suspense fallback={loading}>
            <MyBookings />
          </Suspense>
        </Card>
      </div>
    </PageShell>
  );
}
