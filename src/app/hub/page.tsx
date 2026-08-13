import { notFound } from "next/navigation";
import HubShell from "@/components/hub/HubShell";
import { getHub } from "@/lib/hubs";

export const dynamic = "force-dynamic";

export default function HubPage({ searchParams }: { searchParams: { hub?: string } }) {
  const slug = searchParams.hub;
  const hub = slug ? getHub(slug) : undefined;
  if (!hub) notFound();
  return <HubShell hub={hub} />;
}
