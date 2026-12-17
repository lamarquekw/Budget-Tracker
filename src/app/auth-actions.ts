"use server";

import { redirect } from "next/navigation";
import { getSupabase } from "@/lib/supabase";

export type AuthState = { error?: string; message?: string; email?: string };

function credentials(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  return { email, password };
}

export async function signUp(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const { email, password } = credentials(formData);
  if (!email) return { error: "Enter your email.", email };
  if (password.length < 6) return { error: "Password must be at least 6 characters.", email };

  const supabase = await getSupabase();
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) return { error: error.message, email };

  // With email confirmations on, Supabase creates the user but no session yet.
  if (!data.session) {
    return {
      message: "Account created. Check your email to confirm it, then log in.",
      email,
    };
  }

  redirect("/");
}

export async function logIn(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const { email, password } = credentials(formData);
  if (!email || !password) return { error: "Enter your email and password.", email };

  const supabase = await getSupabase();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: error.message, email };

  redirect("/");
}

export async function logOut() {
  const supabase = await getSupabase();
  await supabase.auth.signOut();
  redirect("/login");
}
