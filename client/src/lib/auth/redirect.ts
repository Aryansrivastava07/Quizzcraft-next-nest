export function localRedirect(value: string | null, fallback = "/profile"): string {
  if (!value?.startsWith("/") || value.startsWith("//") || /[\\\s]/.test(value)) return fallback;
  const base = "https://app.invalid";
  const url = new URL(value, base);
  if (url.origin !== base || url.pathname.startsWith("//")) return fallback;
  return url.pathname + url.search + url.hash;
}
