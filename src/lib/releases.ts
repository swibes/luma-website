import { config } from '../config';
export interface ReleaseAsset {
  name: string;
  size: number;
  browser_download_url: string;
  state: string;
}
export interface Release {
  id: number;
  tag_name: string;
  name: string;
  body: string;
  published_at: string;
  draft: boolean;
  prerelease: boolean;
  assets: ReleaseAsset[];
}
export function parseReleases(input: unknown): Release[] {
  if (!Array.isArray(input)) throw new Error('Invalid release response');
  return input
    .filter(
      (r): r is Release =>
        !!r &&
        typeof r.id === 'number' &&
        typeof r.tag_name === 'string' &&
        typeof r.published_at === 'string' &&
        Number.isFinite(Date.parse(r.published_at)) &&
        typeof r.draft === 'boolean' &&
        typeof r.prerelease === 'boolean' &&
        Array.isArray(r.assets),
    )
    .filter((r) => !r.draft)
    .map((r) => ({
      ...r,
      body: typeof r.body === 'string' ? r.body : '',
      // Malformed entries are dropped here so nothing later has to guard against them.
      assets: r.assets.filter((a) => !!a && typeof a === 'object' && typeof a.name === 'string'),
      name: typeof r.name === 'string' ? r.name : r.tag_name,
    }))
    .sort((a, b) => Date.parse(b.published_at) - Date.parse(a.published_at));
}
export const stableRelease = (releases: Release[]) =>
  releases.find((r) => !r.draft && !r.prerelease);
export function validDownload(url: string, tag: string): boolean {
  try {
    const u = new URL(url);
    return (
      u.protocol === 'https:' &&
      u.hostname === 'github.com' &&
      !u.username &&
      !u.password &&
      !u.port &&
      !u.search &&
      !u.hash &&
      u.pathname.startsWith(
        `/${config.owner}/${config.repository}/releases/download/${encodeURIComponent(tag)}/`,
      ) &&
      !decodeURIComponent(u.pathname).includes('..')
    );
  } catch {
    return false;
  }
}
export function windowsAsset(
  release?: Release,
  patterns: RegExp[] = config.windowsPatterns,
): ReleaseAsset | undefined {
  if (!release || release.draft || release.prerelease) return;
  for (const pattern of patterns) {
    const found = release.assets.find(
      (a) =>
        !!a &&
        typeof a.name === 'string' &&
        a.state === 'uploaded' &&
        Number.isFinite(a.size) &&
        a.size > 0 &&
        pattern.test(a.name) &&
        (!/\d/.test(a.name) ||
          a.name.match(/\d+(?:\.\d+)+/)?.[0] === release.tag_name.replace(/^v/, '')) &&
        validDownload(a.browser_download_url, release.tag_name) &&
        decodeURIComponent(new URL(a.browser_download_url).pathname.split('/').pop() || '') ===
          a.name,
    );
    if (found) return found;
  }
}
export const formatSize = (size: number) => `${(size / 1024 / 1024).toFixed(1)} MB`;
export const formatDate = (date: string) =>
  new Intl.DateTimeFormat('en', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(date));
export async function fetchReleases(signal?: AbortSignal) {
  const response = await fetch(
    `https://api.github.com/repos/${config.owner}/${config.repository}/releases?per_page=100`,
    { signal, headers: { Accept: 'application/vnd.github+json' } },
  );
  if (!response.ok)
    throw new Error(
      response.status === 403 || response.status === 429
        ? 'GitHub’s request limit has been reached.'
        : 'GitHub releases are temporarily unavailable.',
    );
  return parseReleases(await response.json());
}

// Compares dotted versions such as "v2.1.4" and "3.0.0".
export function versionAtLeast(tag: string, wanted: string): boolean {
  const a = tag.replace(/^v/, '').split('.').map(Number),
    b = wanted.split('.').map(Number);
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const d = (a[i] || 0) - (b[i] || 0);
    if (d) return d > 0;
  }
  return true;
}
export interface Loaded {
  releases: Release[];
  error: string;
}
// Fresh cache: no request. Otherwise fetch; on failure fall back to any cached copy and say so.
export async function loadReleases(given?: Storage): Promise<Loaded> {
  let cached: Release[] = [];
  let storage: Storage | undefined;
  try {
    // Reading localStorage itself throws when the browser blocks storage.
    storage = given ?? globalThis.localStorage;
    const raw = JSON.parse(storage?.getItem(config.cacheKey) || 'null');
    if (raw) {
      cached = parseReleases(raw.data);
      const age = Date.now() - raw.time;
      if (cached.length && Number.isFinite(age) && age >= 0 && age < config.cacheMs)
        return { releases: cached, error: '' };
    }
  } catch {
    /* Storage may be unavailable or corrupt. */
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const releases = await fetchReleases(controller.signal);
    try {
      storage?.setItem(config.cacheKey, JSON.stringify({ time: Date.now(), data: releases }));
    } catch {
      /* optional cache */
    }
    return { releases, error: '' };
  } catch {
    return {
      releases: cached,
      error: cached.length
        ? 'Showing saved release information. GitHub could not be reached.'
        : 'Could not reach GitHub. Download from the official releases page.',
    };
  } finally {
    clearTimeout(timer);
  }
}
