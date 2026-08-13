export type HubStatus = "active" | "building" | "planned" | "maintenance";

export type Pillar = {
  slug: string;
  name: string;
  arabic: string;
  tagline: string;
  color: string;
  emoji: string;
  hubSlugs: string[];
};

export type Hub = {
  slug: string;
  name: string;
  pillar: string;
  status: HubStatus;
};

export type PersonaDef = {
  key: string;
  name: string;
  arabic: string;
  role: string;
  color: string;
  emoji: string;
  systemPrompt: (user: { id: string; display_name?: string | null }, lang: string) => string;
};

export type Message = {
  id: string;
  user_id: string;
  session_id?: string | null;
  persona: string;
  kind: "user" | "assistant" | "system" | "handshake";
  body: string;
  language: string;
  audio_url?: string | null;
  created_at: string;
};

export type Proposal = {
  id: string;
  proposed_by: string;
  title: string;
  summary: string | null;
  status: "pending" | "approved" | "rejected" | "applied";
  github_issue_url: string | null;
  created_at: string;
};

export type EngineStatus = {
  heart: { knowledge: number; connections: number; healthy: number };
  brain: { hubs: number; proposals: number };
};
