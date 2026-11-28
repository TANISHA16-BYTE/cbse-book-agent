import { createBrowserClient } from "@supabase/ssr";

const FALLBACK_SUPABASE_URL = "https://qfjophrvndhtlpahheuo.supabase.co";
const FALLBACK_SUPABASE_ANON_KEY = "sb_publishable_uM0KCPWArq6BJAnbs7OoJQ_iDvXpIdU";

export function createSupabaseBrowserClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || FALLBACK_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || FALLBACK_SUPABASE_ANON_KEY;

  return createBrowserClient(url, key);
}
