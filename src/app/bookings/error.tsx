"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";

export default function BookingsError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex flex-1 items-center justify-center bg-zinc-50 px-4 py-10 dark:bg-black">
      <Card className="w-full max-w-sm p-6 text-center">
        <CardTitle>Your bookings didn&apos;t load</CardTitle>
        <p className="mb-4 mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Check your connection, then try again.
        </p>
        <Button type="button" onClick={() => retry()}>
          Try again
        </Button>
      </Card>
    </main>
  );
}
