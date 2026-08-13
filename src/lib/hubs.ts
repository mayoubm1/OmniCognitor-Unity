import { PILLARS, TOTAL_HUBS } from "./pillars";
import type { Hub } from "./types";

const title = (slug: string) =>
  slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

export const HUBS: Hub[] = PILLARS.flatMap((p) =>
  p.hubSlugs.map((slug) => ({
    slug,
    name: title(slug),
    pillar: p.slug,
    status: "building" as const
  }))
);

export function getHub(slug: string): Hub | undefined {
  return HUBS.find((h) => h.slug === slug);
}

export function hubsForPillar(slug: string): Hub[] {
  return HUBS.filter((h) => h.pillar === slug);
}

export const HUB_COUNT = TOTAL_HUBS;
