import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

// Service-role client. BYPASSES ROW LEVEL SECURITY — never import this into
// any client component and never expose SUPABASE_SERVICE_ROLE_KEY to the
// browser. Reserved for trusted server-only operations such as:
//  - creating a guest order (no auth.uid() exists for anonymous checkout)
//  - committing inventory movements as part of a multi-step transaction
//  - reading secret_* store_settings keys (payment credentials)
export function createAdminClient() {
  return createSupabaseClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );
}
