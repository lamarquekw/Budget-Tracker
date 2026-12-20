"use client";

import { useActionState } from "react";
import Link from "next/link";
import { logIn, signUp, type AuthState } from "@/app/auth-actions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";

const copy = {
  login: {
    action: logIn,
    intro: "Log in to see your expenses.",
    submit: "Log in",
    otherText: "No account yet?",
    otherLabel: "Sign up",
    otherHref: "/signup",
  },
  signup: {
    action: signUp,
    intro: "Create an account to start tracking.",
    submit: "Sign up",
    otherText: "Already have an account?",
    otherLabel: "Log in",
    otherHref: "/login",
  },
} as const;

export function AuthForm({ mode }: { mode: keyof typeof copy }) {
  const isLogin = mode === "login";
  const text = copy[mode];
  const [state, action, pending] = useActionState<AuthState, FormData>(text.action, {});

  return (
    <main className="flex flex-1 items-center justify-center bg-zinc-50 px-4 py-10 dark:bg-black">
      <Card className="w-full max-w-sm p-6">
        <h1 className="text-2xl font-bold tracking-tight">Budget Tracker</h1>
        <p className="mb-6 mt-1 text-sm text-zinc-600 dark:text-zinc-400">{text.intro}</p>

        <form action={action} className="space-y-3">
          <Field id="email" label="Email">
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              defaultValue={state.email}
            />
          </Field>
          <Field
            id="password"
            label="Password"
            hint={isLogin ? undefined : "at least 6 characters"}
          >
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete={isLogin ? "current-password" : "new-password"}
              minLength={isLogin ? undefined : 6}
              required
            />
          </Field>

          {state.error && <Notice tone="error">{state.error}</Notice>}
          {state.message && <Notice tone="success">{state.message}</Notice>}

          <Button type="submit" disabled={pending} className="w-full">
            {pending ? "Please wait…" : text.submit}
          </Button>
        </form>

        <p className="mt-4 text-center text-sm text-zinc-600 dark:text-zinc-400">
          {text.otherText}{" "}
          <Link
            href={text.otherHref}
            className="font-medium text-emerald-700 hover:underline dark:text-emerald-400"
          >
            {text.otherLabel}
          </Link>
        </p>
      </Card>
    </main>
  );
}
