export function externalHttpsUrl(value: unknown): string | undefined {
  if (typeof value !== 'string' || !value.trim()) return undefined;
  try {
    const url = new URL(value.trim());
    const host = url.hostname.toLowerCase();
    if (url.protocol !== 'https:' || url.username || url.password || !host || host === 'localhost' || host === 'example.com' || host.endsWith('.example.com')) return undefined;
    return url.href;
  } catch {
    return undefined;
  }
}

export function externalFormUrl(value: unknown): string | undefined {
  const safe = externalHttpsUrl(value);
  if (!safe) return undefined;
  const url = new URL(safe);
  if (url.pathname === '/') return undefined;
  if (url.hostname === 'docs.google.com' && (!url.pathname.startsWith('/forms/') || !url.pathname.endsWith('/viewform'))) return undefined;
  return safe;
}
