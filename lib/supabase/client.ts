import { createBrowserClient } from "@supabase/ssr";

// Supabase publishable keys are designed to be used in browser code.
// The environment variables may override these project defaults in Vercel.
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://xwkkgvogxtuybsfrfrel.supabase.co";
const SUPABASE_PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "sb_publishable_5r56_RoB_baxJuhsL2jRHQ_DKd_nd_1";

export function createClient() {
  return createBrowserClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
}
