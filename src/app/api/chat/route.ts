import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { getPersona } from "@/lib/ai/personas";
import { NAKAMITCHE_CODE } from "@/lib/memory";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const json = (obj: unknown, status = 200) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json" }
  });

async function createGithubIssue(title: string, body: string): Promise<string | null> {
  const token = process.env.GITHUB_TOKEN;
  const repo = process.env.GITHUB_REPO;
  if (!token || !repo) return null;
  try {
    const res = await fetch(`https://api.github.com/repos/${repo}/issues`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json"
      },
      body: JSON.stringify({ title: `[Handshake] ${title}`, body, labels: ["handshake", "noura"] })
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.html_url as string;
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  try {
    const supabase = createClient();
    const {
      data: { user }
    } = await supabase.auth.getUser();
    if (!user) return json({ text: "Please sign in to speak with Noura." }, 401);

    const { persona = "noura", text = "", language = "en" } = await req.json();
    const def = getPersona(persona);
    const clean = text.trim();

    if (clean.toLowerCase() === NAKAMITCHE_CODE.toLowerCase()) {
      const { data } = await supabase.rpc("unlock_universal_memory", { code: clean });
      return json(data ?? { ok: false });
    }

    const handshake = clean.match(/^\/handshake\s+(.+)$/i);
    if (handshake) {
      const { data, error } = await supabase.rpc("verify_architect", { pass: handshake[1] });
      if (error) return json({ text: "Handshake failed — the verification layer is not configured." });
      const ok = Boolean((data as { ok?: boolean } | null)?.ok);
      return json({
        text: ok
          ? "Handshake acknowledged, Architect 3M. Noura now holds Unity command. Use /propose to queue changes — they wait for your decision before any code moves."
          : "Handshake failed. Access denied."
      });
    }

    const proposal = clean.match(/^\/propose\s+(.+)$/i);
    if (proposal) {
      const [title, summary] = proposal[1].split("|").map((s: string) => s.trim());
      const { data, error } = await supabaseAdmin()
        .from("code_change_proposals")
        .insert({ proposed_by: persona, title: (title || "Untitled change").slice(0, 140), summary: summary || "" })
        .select("id,title,summary")
        .single();
      if (error) return json({ text: "Proposal failed to persist." });
      let issueUrl: string | null = null;
      if (data) {
        issueUrl = await createGithubIssue(
          data.title,
          `${data.summary || ""}\n\nProposal id: ${data.id}\nQueued by ${def.name} (${persona}).`
        );
        if (issueUrl) {
          await supabaseAdmin().from("code_change_proposals").update({ github_issue_url: issueUrl }).eq("id", data.id);
        }
      }
      return json({
        text: `⚡ ${def.name} queued proposal "${data?.title}" for the Architect's review${
          issueUrl ? ` — tracked at ${issueUrl}` : "."
        } Nothing changes until you approve.`
      });
    }

    const [memory, recent] = await Promise.all([
      supabase.from("memory_entries").select("content").eq("user_id", user.id).order("importance", { ascending: false }).limit(8),
      supabase.from("messages").select("body,kind,persona").eq("user_id", user.id).order("created_at", { ascending: false }).limit(10)
    ]);

    const history = (recent.data ?? []).reverse().map((m) => `${m.persona}: ${m.body}`);
    const longTerm = (memory.data ?? []).map((m) => m.content).join("\n");

    const llmKey = process.env.LLM_API_KEY;
    if (!llmKey) {
      return json({ text: "Noura is offline: LLM_API_KEY is not configured in this deployment environment yet." });
    }

    const baseUrl = process.env.LLM_BASE_URL || "https://api.openai.com/v1";
    const model = process.env.LLM_MODEL || "gpt-4o-mini";

    const llm = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${llmKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: def.systemPrompt(user, language) },
          {
            role: "user",
            content: `LANGUAGE: ${language}\nLONG-TERM MEMORY:\n${longTerm || "(none yet)"}\nRECENT EXCHANGES:\n${history.join("\n") || "(none)"}\n\nUSER: ${clean}`
          }
        ],
        stream: true
      })
    });

    if (!llm.ok || !llm.body) {
      return json({ text: `Noura could not reach the model (${llm.status}).` });
    }

    const reader = llm.body.getReader();
    const decoder = new TextDecoder();
    const encoder = new TextEncoder();

    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        let buffer = "";
        let full = "";
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split("\n");
            buffer = lines.pop() || "";
            for (const line of lines) {
              const trimmed = line.trim();
              if (!trimmed.startsWith("data:")) continue;
              const payload = trimmed.slice(5).trim();
              if (payload === "[DONE]") continue;
              try {
                const chunk = JSON.parse(payload);
                const delta = chunk.choices?.[0]?.delta?.content ?? "";
                if (delta) {
                  full += delta;
                  controller.enqueue(encoder.encode(delta));
                }
              } catch {
                // partial SSE frame — ignored
              }
            }
          }
        } catch {
          // stream interrupted
        } finally {
          controller.close();
        }

        if (full.trim()) {
          try {
            await supabaseAdmin().from("messages").insert({ user_id: user.id, persona, kind: "assistant", body: full.trim(), language });
          } catch {
            // Chat persistence must not interrupt the streamed response.
          }
          try {
            await supabaseAdmin().from("memory_entries").insert({
              user_id: user.id,
              persona,
              kind: "summary",
              content: `Exchange with ${def.name}: ${full.trim().slice(0, 500)}`,
              importance: 1
            });
          } catch {
            // Memory summarization is non-blocking for the active conversation.
          }
        }
      }
    });

    return new Response(stream, {
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" }
    });
  } catch (err) {
    console.error("chat route error", err);
    return json({ text: "Noura encountered an internal error. The Architect has been notified." }, 500);
  }
}
