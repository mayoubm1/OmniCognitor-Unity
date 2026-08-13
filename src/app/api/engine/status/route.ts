import { supabaseAdmin } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [hubs, knowledge, conns, proposals] = await Promise.all([
      supabaseAdmin().from("hubs").select("id", { count: "exact", head: true }),
      supabaseAdmin().from("knowledge_items").select("id", { count: "exact", head: true }),
      supabaseAdmin().from("ecosystem_connections").select("healthy"),
      supabaseAdmin().from("code_change_proposals").select("id", { count: "exact", head: true })
    ]);
    return Response.json({
      heart: {
        knowledge: knowledge.count ?? 0,
        connections: conns.count ?? 0,
        healthy: (conns.data ?? []).filter((c) => c.healthy).length
      },
      brain: {
        hubs: hubs.count ?? 0,
        proposals: proposals.count ?? 0
      }
    });
  } catch {
    return Response.json({ heart: { knowledge: 0, connections: 0, healthy: 0 }, brain: { hubs: 0, proposals: 0 } });
  }
}
