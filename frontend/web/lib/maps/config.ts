export function mapStyleConfig(
  value: string | undefined,
): { url: string; mapTiler: boolean } | null {
  const raw = value?.trim();
  if (!raw || /[\u0000-\u001f\u007f]/.test(raw)) return null;
  // Same-origin hosted styles are allowed, but protocol-relative URLs are not.
  if (raw.startsWith("/") && !raw.startsWith("//") && !raw.includes("\\")) {
    return { url: raw, mapTiler: false };
  }
  try {
    const url = new URL(raw);
    const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    if (
      url.username ||
      url.password ||
      (url.protocol !== "https:" && !(local && url.protocol === "http:"))
    )
      return null;
    return { url: url.href, mapTiler: url.hostname === "api.maptiler.com" };
  } catch {
    return null;
  }
}
