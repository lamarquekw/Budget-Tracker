export type Service = {
  id: number;
  name: string;
  description: string;
  duration_minutes: number;
  price: number;
};

export type Booking = {
  id: string;
  serviceName: string;
  startsAt: string;
  amount: number;
  status: "pending" | "paid";
  paymentUrl: string | null;
  method: string | null;
  lastError: string | null;
};

// Appointments are always in Kuwait time, whatever the visitor's device says.
// Kuwait is UTC+3 all year.
const KUWAIT_OFFSET = "+03:00";

// Turns the form's "2027-01-10T16:30" into an exact moment, or null if it isn't valid.
export function parseKuwaitTime(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
  const date = new Date(`${value}:00${KUWAIT_OFFSET}`);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatKuwaitTime(iso: string) {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kuwait",
  }).format(new Date(iso));
}
