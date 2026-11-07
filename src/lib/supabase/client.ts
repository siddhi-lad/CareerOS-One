import { createBrowserClient } from "@supabase/ssr";
import { supabaseKey, supabaseUrl } from "./env";

/** Browser client. Used only for direct Storage uploads (protected by Storage RLS). */
export function createClient() {
  return createBrowserClient(supabaseUrl, supabaseKey);
}
