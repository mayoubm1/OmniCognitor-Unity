import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const supabase = createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) return new Response("unauthorized", { status: 401 });

  const { code } = await req.json();
  const { data, error } = await supabase.rpc("unlock_universal_memory", { code: String(code ?? "") });
  if (error) return Response.json({ ok: false, reason: error.message });
  return Response.json(data ?? { ok: false });
}
