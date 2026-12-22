import { cn } from "@/lib/cn";
import { formatKuwaitTime, type Booking } from "@shared/bookings";
import { formatKD } from "@shared/expenses";

export function BookingList({ bookings }: { bookings: Booking[] }) {
  if (bookings.length === 0) {
    return <p className="text-sm text-zinc-600 dark:text-zinc-400">No bookings yet.</p>;
  }
  return (
    <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
      {bookings.map((booking) => (
        <BookingItem key={booking.id} booking={booking} />
      ))}
    </ul>
  );
}

function BookingItem({ booking }: { booking: Booking }) {
  const paid = booking.status === "paid";
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 py-3">
      <div className="min-w-0">
        <p className="break-words font-medium">{booking.serviceName}</p>
        <p className="text-xs text-zinc-600 dark:text-zinc-400">
          {[formatKuwaitTime(booking.startsAt), formatKD(booking.amount), booking.method]
            .filter(Boolean)
            .join(" · ")}
        </p>
        {!paid && booking.lastError && (
          <p className="text-xs text-red-600 dark:text-red-400">
            Last try didn&apos;t go through: {booking.lastError}
          </p>
        )}
      </div>
      <div className="flex items-center gap-3 text-sm">
        <span
          className={cn(
            "font-medium",
            paid ? "text-emerald-700 dark:text-emerald-400" : "text-amber-700 dark:text-amber-400",
          )}
        >
          {paid ? "Paid" : "Not paid"}
        </span>
        {!paid && booking.paymentUrl && (
          <a
            href={booking.paymentUrl}
            className="rounded-lg border border-zinc-300 px-3 py-2 font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900"
          >
            Pay now
          </a>
        )}
      </div>
    </li>
  );
}
