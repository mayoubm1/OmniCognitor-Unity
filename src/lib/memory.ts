export const NAKAMITCHE_CODE = "Nakamitshe-Telstp-235153";

export function isUnlockPhrase(text: string): boolean {
  return text.trim().toLowerCase() === NAKAMITCHE_CODE.toLowerCase();
}

export async function unlockUniversalMemory(code: string): Promise<{ ok: boolean }> {
  const res = await fetch("/api/memory/unlock", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code })
  });
  if (!res.ok) return { ok: false };
  const data = await res.json();
  return { ok: Boolean(data.ok) };
}
