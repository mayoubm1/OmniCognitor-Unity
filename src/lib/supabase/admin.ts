import { createClient } from "@supabase/supabase-js";

let admin: ReturnType<typeof createClient<any>> | null = null;

export function supabaseAdmin() {
  if (admin) return admin;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRole = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRole) throw new Error("Missing SUPABASE_SERVICE_ROLE_KEY");
  admin = createClient<any>(url, serviceRole, { auth: { persistSession: false } });
  return admin;
}
