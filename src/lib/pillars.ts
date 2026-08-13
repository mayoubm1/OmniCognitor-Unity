import type { Pillar } from "./types";

export const PILLARS: Pillar[] = [
  {
    slug: "telemedicine",
    name: "Telemedicine — Human & Veterinary",
    arabic: "الطب عن بُعد",
    tagline: "Specialists, patients, and veterinary care — one network, zero distance.",
    color: "#14b8a6",
    emoji: "🩺",
    hubSlugs: [
      "tele-human", "tele-vet", "specialists", "patients", "remote-monitoring",
      "emergency-triage", "virtual-icu", "pharmacy-bridge", "rehab-therapy",
      "maternal-care", "pediatric-care", "geriatric-care"
    ]
  },
  {
    slug: "education",
    name: "Hybrid Digital Education",
    arabic: "التعليم الهجين",
    tagline: "Ten colleges, one campus in the cloud — learn, certify, lead.",
    color: "#3b82f6",
    emoji: "🎓",
    hubSlugs: [
      "college-medicine", "college-veterinary", "college-bioinformatics",
      "college-engineering", "college-data-science", "college-ai",
      "college-ethics", "college-entrepreneurship", "college-chemistry",
      "college-astronomy"
    ]
  },
  {
    slug: "multimedia",
    name: "Global Multimedia & Community Outreach",
    arabic: "الإعلام والمجتمع",
    tagline: "Stories, voices, and chapters connecting every corner of the world.",
    color: "#a855f7",
    emoji: "📡",
    hubSlugs: [
      "community-hub", "outreach", "media-studio", "podcasts", "events",
      "newsroom", "forums", "youth-ambassadors", "multilingual", "artists",
      "global-chapters", "volunteer-network"
    ]
  },
  {
    slug: "wisdom",
    name: "Ibn Sina Wisdom & Evolutionary Library",
    arabic: "مكتبة ابن سينا",
    tagline: "The most advanced breakthroughs fused with ancient wisdom keys.",
    color: "#f59e0b",
    emoji: "📚",
    hubSlugs: [
      "ibn-sina-library", "breakthroughs", "ancient-wisdom", "ai-logic-format",
      "research-vault", "manuscripts", "innovations", "translations",
      "open-access", "cite-center", "rare-docs", "knowledge-graph"
    ]
  },
  {
    slug: "living-network",
    name: "Global Life Science Living Network",
    arabic: "الشبكة الحية",
    tagline: "One central source of truth — research, genomics, ledger, supply chain.",
    color: "#ef4444",
    emoji: "🌍",
    hubSlugs: [
      "living-network-hub", "source-of-truth", "research-clusters", "genomics-bank",
      "statistical-engineering", "blockchain-ledger", "supply-chain", "central-labs",
      "world-map", "partnerships", "future-frontiers"
    ]
  }
];

export const PILLAR_BY_SLUG: Record<string, Pillar> = Object.fromEntries(
  PILLARS.map((p) => [p.slug, p])
);

export const TOTAL_HUBS = PILLARS.reduce((n, p) => n + p.hubSlugs.length, 0);
