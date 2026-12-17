import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export function supabaseEnv() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error(
      "Missing SUPABASE_URL or SUPABASE_PUBLISHABLE_KEY. Copy .env.example to .env and fill them in.",
    );
  }
  return { url, key };
}

// Server-only Supabase client that acts as the logged-in user (read from the
// auth cookies), so row level security only lets them see their own rows.
// The URL and key never reach the browser (they don't start with NEXT_PUBLIC_).
export async function getSupabase() {
  const { url, key } = supabaseEnv();
  const cookieStore = await cookies();
  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Called from a Server Component, where cookies can't be set.
          // The proxy refreshes the session instead.
        }
      },
    },
  });
}

// The logged-in user's id and email, checked against Supabase's signing keys.
export async function getCurrentUser() {
  const supabase = await getSupabase();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) return null;
  return { id: claims.sub, email: (claims.email as string | undefined) ?? "" };
}

export {
  RECEIPTS_BUCKET,
  RECEIPT_MAX_BYTES,
  RECEIPT_TYPES,
  formatKD,
  type Expense,
} from "./expenses";
