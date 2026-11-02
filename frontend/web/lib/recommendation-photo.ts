// Keep this list aligned with images.remotePatterns in next.config.ts.
const IMAGE_HOSTS = new Set([
  "images.unsplash.com", "yavctqljahvdtnetukco.supabase.co",
]);

export function safePhotoUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const s = value.trim();
  if (!s || /[\s\x00-\x1f\x7f\\]/.test(s)) return null;
  if (s.startsWith("/") && !s.startsWith("//") && !s.startsWith("/api/")) return s;
  try {
    const url = new URL(s);
    return url.protocol === "https:" && !url.username && !url.password && !url.port
      && IMAGE_HOSTS.has(url.hostname) ? s : null;
  } catch { return null; }
}

export function safePhotoCredit(value: unknown): string | null {
  if (typeof value !== "string" || /[\s\x00-\x1f\x7f\\]/.test(value.trim())) return null;
  try {
    const url = new URL(value.trim());
    return url.protocol === "https:" && !url.username && !url.password
      ? url.href : null;
  } catch { return null; }
}
