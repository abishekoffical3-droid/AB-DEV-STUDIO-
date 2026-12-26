import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// Uses only the Supabase publishable key; never put a service-role key here.
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://xwkkgvogxtuybsfrfrel.supabase.co";
const SUPABASE_PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "sb_publishable_5r56_RoB_baxJuhsL2jRHQ_DKd_nd_1";

export async function createClient() {
  const cookieStore = await cookies();
  return createServerClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Server Components cannot always write cookies; middleware refreshes sessions.
        }
      },
    },
  });
}
