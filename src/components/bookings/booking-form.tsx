"use client";

import { useActionState } from "react";
import { bookAndPay, type BookState } from "@/app/bookings/actions";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import type { Service } from "@shared/bookings";
import { formatKD } from "@shared/expenses";

const initialState: BookState = { serviceId: "", startsAt: "" };

export function BookingForm({ services }: { services: Service[] }) {
  const [state, action, pending] = useActionState(bookAndPay, initialState);

  if (services.length === 0) {
    return (
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        There are no services to book right now.
      </p>
    );
  }

  return (
    <form action={action} className="space-y-4">
      <fieldset className="space-y-2">
        <legend className="mb-1 text-xs font-medium text-zinc-600 dark:text-zinc-400">
          Service
        </legend>
        {services.map((service) => (
          <label
            key={service.id}
            className="flex cursor-pointer items-start gap-3 rounded-lg border border-zinc-300 p-3 has-checked:border-emerald-600 has-checked:bg-emerald-50 dark:border-zinc-700 dark:has-checked:bg-emerald-950"
          >
            <input
              type="radio"
              name="service_id"
              value={service.id}
              required
              defaultChecked={state.serviceId === String(service.id)}
              className="mt-1 accent-emerald-700"
            />
            <span className="min-w-0 flex-1 text-sm">
              <span className="flex justify-between gap-3 font-medium">
                <span>{service.name}</span>
                <span className="whitespace-nowrap tabular-nums">{formatKD(service.price)}</span>
              </span>
              <span className="block text-zinc-600 dark:text-zinc-400">
                {service.duration_minutes} minutes. {service.description}
              </span>
            </span>
          </label>
        ))}
      </fieldset>

      <Field id="starts_at" label="Date and time" hint="Kuwait time">
        <Input
          id="starts_at"
          name="starts_at"
          type="datetime-local"
          required
          defaultValue={state.startsAt}
        />
      </Field>

      {state.error && <Notice tone="error">{state.error}</Notice>}

      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Opening payment page…" : "Book and pay"}
      </Button>
      <p className="text-xs text-zinc-600 dark:text-zinc-400">
        You&apos;ll pay on MyFatoorah&apos;s secure page. Test mode: no real money is taken.
      </p>
    </form>
  );
}
