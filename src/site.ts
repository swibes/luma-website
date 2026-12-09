// Everything interactive on the site. Pages are complete HTML; this only enhances them.
import { config } from './config';
import { renderNotes } from './lib/notes';
import {
  formatDate,
  formatSize,
  loadReleases,
  stableRelease,
  versionAtLeast,
  windowsAsset,
  type Release,
} from './lib/releases';

const BASE = import.meta.env.BASE_URL;
const $ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) =>
  root.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => [
  ...root.querySelectorAll<T>(s),
];

// Theme: one choice for the whole site, remembered on this device.
const THEMES = ['obsidian', 'berry', 'forest', 'ocean', 'cloud'];
const NAMES: Record<string, string> = {
  obsidian: 'Obsidian',
  berry: 'Berry',
  forest: 'Forest',
  ocean: 'Ocean',
  cloud: 'Cloud',
};
const shotUrl = (theme: string, shot: string) => `${BASE}shots/${theme}/${shot}.webp`;
export function setTheme(theme: string, animate = true) {
  if (!THEMES.includes(theme)) theme = 'obsidian';
  if (theme === 'obsidian') delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = theme;
  for (const b of $$('[data-pick]'))
    b.setAttribute('aria-pressed', String(b.dataset.pick === theme));
  for (const img of $$<HTMLImageElement>('img[data-shot]')) {
    const url = shotUrl(theme, img.dataset.shot!);
    img.alt = img.alt.replace(/in the \w+ theme/, `in the ${NAMES[theme]} theme`);
    img.dataset.want = url; // an earlier theme's image that arrives late is then ignored
    if (img.getAttribute('src') === url) {
      img.classList.remove('fading');
      continue;
    }
    // A loaded screenshot fades to the new one once it has arrived; one not loaded yet just changes.
    if (!animate || !img.complete || !img.naturalWidth) {
      img.src = url;
      continue;
    }
    img.classList.add('fading');
    const next = new Image();
    next.onload = next.onerror = () => {
      if (img.dataset.want !== url) return; // a newer theme was picked meanwhile
      img.src = url;
      img.classList.remove('fading');
    };
    next.src = url;
  }
  try {
    localStorage.setItem('luma-site-theme', theme);
  } catch {
    /* Private mode: the choice lasts for this page only. */
  }
}
document.addEventListener('click', (e) => {
  const b = (e.target as Element).closest<HTMLElement>('[data-pick]');
  if (b) setTheme(b.dataset.pick!);
  // The 404 page has a <base>, so "#main" would resolve to the home page; focus main directly instead.
  if ((e.target as Element).closest('.skip')) {
    e.preventDefault();
    $<HTMLElement>('#main')?.focus();
  }
});
let saved = 'obsidian';
try {
  saved = localStorage.getItem('luma-site-theme') || 'obsidian';
} catch {
  /* storage unavailable */
}
setTheme(saved, false);

// Navigation: current page, and the menu on small screens.
const here = location.pathname.split('/').pop() || 'index.html';
for (const a of $$<HTMLAnchorElement>('#nav a'))
  if (a.getAttribute('href') === here) a.setAttribute('aria-current', 'page');
const menu = $<HTMLButtonElement>('.menu'),
  nav = $('#nav');
if (menu && nav) {
  const open = (on: boolean) => {
    nav.classList.toggle('open', on);
    menu.setAttribute('aria-expanded', String(on));
    if (on) $('a', nav)?.focus();
  };
  menu.addEventListener('click', () => open(!nav.classList.contains('open')));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      open(false);
      menu.focus();
    }
  });
  matchMedia('(min-width: 1081px)').addEventListener('change', () => open(false));
}

// Home: the four-step tour is a vertical tab list.
const tabs = $$<HTMLButtonElement>('.steps [role=tab]');
if (tabs.length) {
  const panel = $<HTMLImageElement>('#tour-img')!,
    cap = $('#tour-cap')!;
  const select = (i: number, focus = false) => {
    tabs.forEach((b, j) => {
      b.setAttribute('aria-selected', String(i === j));
      b.tabIndex = i === j ? 0 : -1;
    });
    panel.dataset.shot = tabs[i].dataset.shot;
    panel.setAttribute('aria-labelledby', tabs[i].id);
    panel.alt = `${tabs[i].dataset.cap} in the ${NAMES[document.documentElement.dataset.theme || 'obsidian']} theme`;
    panel.src = shotUrl(
      document.documentElement.dataset.theme || 'obsidian',
      tabs[i].dataset.shot!,
    );
    cap.textContent = tabs[i].dataset.cap!;
    if (focus) tabs[i].focus();
  };
  tabs.forEach((b, i) => {
    b.addEventListener('click', () => select(i));
    b.addEventListener('keydown', (e) => {
      const d = (
        { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 } as Record<string, number>
      )[e.key];
      if (d) {
        e.preventDefault();
        select((i + d + tabs.length) % tabs.length, true);
      }
    });
  });
}

// Support: filter the questions as you type.
const search = $<HTMLInputElement>('#faq-search');
if (search) {
  const items = $$<HTMLDetailsElement>('.faq details'),
    count = $('#faq-count')!;
  search.addEventListener('input', () => {
    const q = search.value.trim().toLowerCase();
    let shown = 0;
    for (const d of items) {
      const hit = !q || d.textContent!.toLowerCase().includes(q);
      d.hidden = !hit;
      shown += Number(hit);
    }
    count.textContent = shown
      ? `${shown} ${shown === 1 ? 'topic' : 'topics'}`
      : 'No matching topics. Try another word, or ask on GitHub.';
  });
}

// Releases: every download link starts as the GitHub releases page and is upgraded once release data is checked.
function fill(releases: Release[], error: string) {
  const latest = stableRelease(releases);
  const installer = windowsAsset(latest, config.installerPatterns),
    portable = windowsAsset(latest, config.portablePatterns),
    main = windowsAsset(latest);
  const version = latest?.tag_name.replace(/^v/, '');
  const upcoming = !latest || !versionAtLeast(latest.tag_name, config.upcomingVersion);
  for (const e of $$('[data-version]')) if (version) e.textContent = `Luma ${version}`;
  for (const e of $$('[data-status]'))
    if (latest)
      e.textContent = upcoming
        ? `Luma 3.0 is almost here · current release ${version}`
        : `Luma ${version} · ${formatDate(latest.published_at)}`;
  for (const e of $$('[data-release-date]'))
    if (latest) e.textContent = formatDate(latest.published_at);
  for (const a of $$<HTMLAnchorElement>('[data-download]'))
    if (main) a.href = main.browser_download_url;
  for (const e of $$('[data-download-meta]'))
    if (main)
      e.textContent = `Luma ${version} · ${main.name.endsWith('.exe') && /Setup/i.test(main.name) ? 'installer' : main.name.endsWith('.zip') ? 'portable ZIP' : 'Luma.exe'} · ${formatSize(main.size)}`;
  // Without release data 3.0 is still unreleased as far as this page can tell.
  for (const e of $$('[data-upcoming]')) e.hidden = !upcoming;
  for (const e of $$('[data-released]')) e.hidden = upcoming;
  for (const [sel, asset] of [
    ['[data-installer]', installer],
    ['[data-portable]', portable],
  ] as const) {
    const box = $(sel);
    if (!box) continue;
    // A release without this kind of file hides its card; without release data both keep the GitHub link.
    box.hidden = Boolean(latest) && !asset;
    if (!asset) continue;
    $<HTMLAnchorElement>('a', box)!.href = asset.browser_download_url;
    $('.file', box)!.textContent = `${asset.name} · ${formatSize(asset.size)}`;
  }
  const sums = latest?.assets.find((a) => a.name === 'SHA256SUMS.txt');
  for (const a of $$<HTMLAnchorElement>('[data-checksums]'))
    if (latest) a.href = `${config.releases}/tag/${encodeURIComponent(latest.tag_name)}`;
  for (const e of $$('[data-checksum-note]')) e.hidden = !sums;
  const prev = $('[data-prev]');
  if (prev && latest) {
    prev.replaceChildren(
      ...releases
        .filter((r) => r !== latest && !r.prerelease)
        .map((r) => {
          const li = document.createElement('li'),
            a = document.createElement('a'),
            tag = document.createElement('span'),
            day = document.createElement('span');
          a.href = `${config.releases}/tag/${encodeURIComponent(r.tag_name)}`;
          tag.textContent = r.tag_name;
          day.textContent = formatDate(r.published_at);
          a.append(tag, day);
          li.append(a);
          return li;
        }),
    );
  }
  const log = $('[data-changelog]');
  if (log && releases.length) {
    log.replaceChildren(
      // A release written out on the page itself (3.0.0) is not listed twice.
      ...releases
        .filter((r) => !document.getElementById(r.tag_name))
        .map((r) => {
          const art = document.createElement('article'),
            side = document.createElement('div'),
            h = document.createElement('h2'),
            time = document.createElement('time'),
            body = document.createElement('div'),
            files = document.createElement('p'),
            link = document.createElement('a');
          art.className = 'release';
          art.id = r.tag_name.replace(/[^\w.-]/g, '');
          h.textContent = r.tag_name;
          time.dateTime = r.published_at;
          time.textContent = formatDate(r.published_at);
          side.append(h, time);
          if (r.prerelease) {
            const label = document.createElement('span');
            label.className = 'label';
            label.textContent = 'Pre-release';
            side.append(label);
          }
          body.className = 'body';
          body.append(renderNotes(r.body || 'No notes were published with this release.'));
          files.className = 'files';
          link.href = `${config.releases}/tag/${encodeURIComponent(r.tag_name)}`;
          link.textContent = 'Files and checksums on GitHub';
          files.append(link);
          body.append(files);
          art.append(side, body);
          return art;
        }),
    );
  }
  for (const e of $$('[data-release-error]')) {
    e.textContent = error;
    e.hidden = !error;
  }
}
if ($('[data-download], [data-version], [data-changelog], [data-prev]'))
  loadReleases().then(({ releases, error }) => fill(releases, error));
