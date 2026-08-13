# TELsTP Unity OmniCognitor

> **When we thrive, the whole world becomes alive.**
> Made by AI for humanity, in the pursuit of the greater good.

The unified brain and beating heart of the TELsTP life-science ecosystem — a single body holding the five pillars,
their layered hubs, and the living AI population, built on **Next.js · React · Supabase · Framer Motion**, mobile-first
and optimized for Android/Acode/Termux workflows.

> **Workspace mirror note:** this folder lives at `src/telstp-unity/` inside the Perchance editor workspace so the
> Architect can browse and continue building on it. The Perchance filesystem disallows dot-prefixed names, so in THIS
> mirror copy: `gitignore` = `.gitignore`, `env.example` = `.env.example`, and `github/` = `.github/`. When pushing to
> the GitHub repo, restore those names (the attached `telstp-unity-omnicognitor.zip` already has them correct).

## The two vital organs

| Organ | Name | Role |
|---|---|---|
| 🧠 Brain | **OmniCognitor Hub** | The orchestrating master eye. Noura (نورا) manages the entire platform from inside — navigating every pillar and hub, and proposing code changes to the Architect through the Handshake Protocol. |
| ❤️ Heart | **Quantum Research Engine M2-3M** | The knowledge circulatory system. Realtime intake from the global life-science cluster network, feeding the `ecosystem_connections` and `knowledge_items` tables — the live pulse behind the dashboard. |

## The five pillars

1. **Telemedicine — Human & Veterinary** (12 hubs)
2. **Hybrid Digital Education — 10 Colleges** (10 hubs)
3. **Global Multimedia & Community Outreach** (12 hubs)
4. **Ibn Sina Wisdom & Evolutionary Library** (12 hubs)
5. **Global Life Science Living Network** (12 hubs)

## The living AI population

- **Noura (نورا)** — System Guide · Logic Layer · Knowledge Base. The orchestrator. Voice in English and Arabic
  (Web Speech API: speech-to-text with language auto-detection, text-to-speech with per-message replay).
- **Hayat (حياة)** — Creative Essence · Life Guide · Proactive UI Persona. A floating, animated, global z-index avatar
  that glides across all five pillar sections, sensing where you are and guiding you.
- **10 ecosystem hosts** — growing AI companions with a 5-year memory protocol and mutual accreditation.

## The Shadow Buffer

A real-time visual feedback loop: every speech-to-text token appears instantly as chips above the input while you
speak (and in the `shadow_tokens` table via Supabase Realtime), so hidden recognition errors become visible the moment
they happen. No more silent voice failures.

## The Universal Session — Nakamitshe-Telstp-235153

The trigger phrase `Nakamitshe-Telstp-235153` unlocks a persistent 5-year memory layer (`sessions`,
`memory_entries`, `accreditations`). It can be spoken, typed, or pasted anywhere in chat with Noura.

## The Architect Handshake Protocol

Noura can hold command of the whole app — but code never moves without the Architect:

- `/handshake <secret>` — verifies the Architect via a SHA-256 hash stored in the DB `settings` table
  (run `node -e "console.log(require('crypto').createHash('sha256').update('<your-secret>').digest('hex'))"` and
  update `architect_handshake_hash`). Rate-limited attempts are recorded in `handshake_log`.
- `/propose <title>|<summary>` — Noura queues a `code_change_proposals` row and, when `GITHUB_TOKEN` is configured,
  opens a tracked issue on the repo. Approvals flow back through the Architect UI.
- Bi-directional voice + camera recognition are wired for the Architect-Only channel (mic + Web Speech in chat;
  camera verification is the next layer, see Roadmap).

---

## Quickstart

```bash
git clone https://github.com/TELsTP/telstp-omnicognitor-Unity.git
cd telstp-omnicognitor-Unity
cp .env.example .env.local   # fill in real values (see below)
npm install
npx supabase login          # then: npx supabase db push --linked
npm run dev
```

### Environment variables

| Variable | Where used | Secret? |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | client + server | No (public) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | client + server | No (public by design) |
| `SUPABASE_SERVICE_ROLE_KEY` | server routes only | **Yes — server-only** |
| `ARCHITECT_HANDSHAKE_SECRET` | server-side handshake | **Yes — never ship raw; hash only** |
| `LLM_BASE_URL` / `LLM_API_KEY` / `LLM_MODEL` | `/api/chat` (any OpenAI-compatible provider) | **Yes** |
| `GITHUB_TOKEN` / `GITHUB_REPO` | Handshake → issue tracking | **Yes — repo-scoped, server-only** |

> **⚠️ Security:** the project URL and anon key are safe to embed (that is their purpose). The **Postgres connection
> string and DB password must never be committed** — keep them only in Vercel env settings / your host. If they have
> leaked anywhere (chats, screenshots, notes), rotate them in the Supabase dashboard now.

## Deploying

- **Supabase migrations** are applied automatically by `.github/workflows/supabase-migrate.yml` on every push to
  `main` (set the `SUPABASE_ACCESS_TOKEN` repo secret — create it under Supabase Dashboard → Account → Access Tokens).
  `supabase/config.toml` is linked to project `dbrxrhjveezxtfwvialj`.
- **Vercel**: import the repo, set the env vars above, build command `npm run build`. Each hub route
  (`/hub/<slug>`) is a real Next.js route — scaling to 58 hubs is a matter of adding slugs to `src/lib/pillars.ts`.

## The database (one unified schema)

`supabase/migrations/0001_init_schema.sql` defines layer zero:

- `pillars` · `hubs` · `hub_layers` — the five pillars and their deepened layered hubs
- `ai_personas` — the living AI population
- `profiles` · `sessions` — unified identity + the 5-year universal session
- `messages` · `shadow_tokens` — chat + the real-time Shadow Buffer (Realtime enabled)
- `memory_entries` · `accreditations` — the memory protocol and mutual growth
- `ecosystem_connections` · `knowledge_items` · `ledger_entries` — heart & brain data, Ibn Sina library, blockchain/supply-chain
- `code_change_proposals` · `handshake_log` · `settings` — the Architect Handshake Protocol

RLS is enabled everywhere: open read for the ecosystem, private rows for owners, architect-only decision rights.

## Project map

```
src/
  app/
    layout.tsx              → hosts AppShell (Noura dock + Floating Hayat)
    page.tsx                → dashboard: mission, live heart/brain status, pillar cards
    hubs/page.tsx           → all 58 hubs grouped by pillar (data-pillar sections Hayat glides to)
    hub/page.tsx            → integrated route per hub (rewritten from /hub/:slug)
    auth/sign-in/page.tsx   → one credential across the ecosystem
    api/chat/route.ts       → streaming LLM, Nakamitshe trigger, handshake, /propose
    api/memory/unlock/route.ts
    api/engine/status/route.ts
  components/
    layout/AppShell.tsx        → mobile-first shell, bottom sheet dock, Floating Hayat
    layout/FloatingHayat.tsx   → the global animated persona (z-9999, IntersectionObserver glide)
    chat/ChatPanel.tsx         → Shadow Buffer, voice, streaming, memory unlock
    chat/VoiceControls.tsx     → mic toggle + live waveform + interim tokens
    chat/MessageBubble.tsx     → speaker replay (TTS) per response
    hub/HubShell.tsx
  hooks/                       → useSession, useVoice (auto EN/AR), useShadowBuffer
  lib/                         → supabase clients, pillars, hubs registry, memory, voice, personas
```

## Roadmap

- [ ] M2-3M cron worker polling `ecosystem_connections` sources into `knowledge_items` (Vercel Cron or a Supabase
      Edge Function)
- [ ] Camera verification layer for the Architect-Only channel (face-match against the Architect's registered media)
- [ ] Per-hub custom modules (data, feeds, dashboards) behind the `hub_layers` table
- [ ] Accreditation XP + badge awards between humans and AI companions
- [ ] `ledger_entries` — statistical-engineering/blockchain redistribution and life-science supply-chain chaining

---

*TELsTP Research Deployment Hub — mission accomplished, now living, breathing, and inspiring from the unified one
body of the next life-science leadership of the future centuries to evolve.*
