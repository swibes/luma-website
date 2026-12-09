import { afterEach, describe, expect, it, vi } from 'vitest';
import { config } from '../src/config';
import { renderNotes } from '../src/lib/notes';
import { loadReleases, parseReleases, versionAtLeast, windowsAsset, type Release } from '../src/lib/releases';

const release = (tag: string, names: string[]): Release => ({
  id: 1,
  tag_name: tag,
  name: 'Luma',
  body: '',
  published_at: '2026-12-20T10:00:00Z',
  draft: false,
  prerelease: false,
  assets: names.map((name) => ({
    name,
    size: 1000,
    state: 'uploaded',
    browser_download_url: `https://github.com/swibes/Luma/releases/download/${tag}/${name}`,
  })),
});
afterEach(() => vi.unstubAllGlobals());

describe('Luma 3.0 downloads', () => {
  const v3 = release('v3.0.0', [
    'Luma-Setup-3.0.0.exe',
    'Luma-3.0.0-portable.zip',
    'Luma.exe',
    'SHA256SUMS.txt',
  ]);
  it('offers the installer first, then the portable ZIP', () => {
    expect(windowsAsset(v3)?.name).toBe('Luma-Setup-3.0.0.exe');
    expect(windowsAsset(v3, config.installerPatterns)?.name).toBe('Luma-Setup-3.0.0.exe');
    expect(windowsAsset(v3, config.portablePatterns)?.name).toBe('Luma-3.0.0-portable.zip');
  });
  it('keeps 2.1.4 working: its ZIP is the portable download and there is no installer', () => {
    const old = release('v2.1.4', ['Luma-2.1.4-Windows.zip', 'Luma.exe']);
    expect(windowsAsset(old)?.name).toBe('Luma-2.1.4-Windows.zip');
    expect(windowsAsset(old, config.installerPatterns)).toBeUndefined();
    expect(windowsAsset(old, config.portablePatterns)?.name).toBe('Luma-2.1.4-Windows.zip');
  });
  it('never offers a file from another version', () => {
    expect(
      windowsAsset(release('v3.0.0', ['Luma-Setup-2.1.4.exe']), config.installerPatterns),
    ).toBeUndefined();
    expect(
      windowsAsset(release('v3.0.0', ['Luma-3.0.0-test-portable.zip']), config.portablePatterns),
    ).toBeUndefined();
  });
  it('compares versions', () => {
    expect(versionAtLeast('v2.1.4', '3.0.0')).toBe(false);
    expect(versionAtLeast('v3.0.0', '3.0.0')).toBe(true);
    expect(versionAtLeast('v3.0.1', '3.0.0')).toBe(true);
    expect(versionAtLeast('v10.0.0', '3.0.0')).toBe(true);
  });
});

describe('release notes', () => {
  it('keeps text and structure but no HTML, images, scripts or link targets', () => {
    const host = document.createElement('div');
    host.append(
      renderNotes(
        '## New\n- **Bold** and `code`\n- [click](javascript:alert(1))\n<img src=x onerror=alert(1)>\n<script>alert(1)</script>\n![tracker](https://evil.example/p.gif)\nPlain line',
      ),
    );
    expect(host.querySelector('h3')?.textContent).toBe('New');
    expect(host.querySelectorAll('li')).toHaveLength(2);
    expect(host.querySelector('strong')?.textContent).toBe('Bold');
    expect(host.querySelector('code')?.textContent).toBe('code');
    expect(host.querySelector('img, script, a, iframe')).toBeNull();
    expect(host.innerHTML).not.toMatch(/javascript:|onerror|evil\.example/);
    expect(host.textContent).toContain('click');
    expect(host.textContent).toContain('Plain line');
  });
});

describe('release cache', () => {
  const data = [release('v2.1.4', ['Luma.exe'])];
  const memory = (initial?: unknown) => {
    const m = new Map<string, string>();
    if (initial !== undefined) m.set(config.cacheKey, JSON.stringify(initial));
    return {
      getItem: (k: string) => m.get(k) ?? null,
      setItem: (k: string, v: string) => void m.set(k, v),
      m,
    } as unknown as Storage & { m: Map<string, string> };
  };
  it('uses a fresh cache without asking GitHub', async () => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    const r = await loadReleases(memory({ time: Date.now(), data }));
    expect(r.releases[0].tag_name).toBe('v2.1.4');
    expect(fetch).not.toHaveBeenCalled();
  });
  it('refreshes an expired cache and saves the result', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => data }));
    const store = memory({ time: Date.now() - config.cacheMs - 1, data: [] });
    const r = await loadReleases(store);
    expect(r).toEqual({ releases: data, error: '' });
    expect(store.m.get(config.cacheKey)).toContain('v2.1.4');
  });
  it('falls back to the saved copy when GitHub fails, and says so', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    const r = await loadReleases(memory({ time: 0, data }));
    expect(r.releases).toHaveLength(1);
    expect(r.error).toMatch(/saved/);
  });
  it('survives corrupt data and missing storage', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    const corrupt = { getItem: () => '{not json', setItem: () => {} } as unknown as Storage;
    expect((await loadReleases(corrupt)).error).toMatch(/GitHub/);
    const broken = {
      getItem: () => {
        throw new Error('denied');
      },
      setItem: () => {
        throw new Error('denied');
      },
    } as unknown as Storage;
    expect((await loadReleases(broken)).releases).toEqual([]);
  });
  it('still asks GitHub when the browser blocks localStorage itself', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => data }));
    const spy = vi.spyOn(globalThis, 'localStorage', 'get').mockImplementation(() => {
      throw new Error('SecurityError');
    });
    expect((await loadReleases()).releases[0].tag_name).toBe('v2.1.4');
    spy.mockRestore();
  });
  it('drops malformed assets', () => {
    const [r] = parseReleases([{ ...data[0], assets: [null, 7, { name: 'Luma.exe' }] }]);
    expect(r.assets.map((a) => a.name)).toEqual(['Luma.exe']);
  });
});
