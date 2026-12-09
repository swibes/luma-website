# Luma website

Official website project for Luma by swibes: plain HTML pages, one CSS file and one small TypeScript module, built with Vite. No framework and no runtime dependencies. This project is independent of the desktop application.

## Run on Windows

Use Node.js 22 LTS or later. In this directory:

```powershell
npm.cmd ci
npm.cmd run dev
```

Open the Local URL printed by Vite. Keep the terminal open. Stop with Ctrl+C. `npm.cmd` avoids PowerShell's npm.ps1 execution-policy issue; administrator access is unnecessary.

```powershell
npm.cmd test
npm.cmd run build
npm.cmd run preview
```

The build is in `dist/`. Preview serves that build locally. Do not open index.html directly from File Explorer.

## Maintain

- One HTML file per page at the root (`index`, `features`, `download`, `after-effects`, `lyra`, `changelog`, `support`, `privacy`, `404`). Every page is complete without JavaScript.
- `partials/`: the shared head, header and footer. Vite inserts them where a page says `<!-- @head -->`, `<!-- @header -->` or `<!-- @footer -->`.
- `src/site.css`: the whole design, the five themes (`[data-theme]`) and the responsive and reduced-motion rules.
- `src/site.ts`: theme switching and memory, the phone menu, the home tour, FAQ search, and filling in release information.
- `src/config.ts`: official repository, download file patterns, cache lifetime, and `upcomingVersion`.
- `src/lib/releases.ts`: GitHub response validation, selection and caching. `src/lib/notes.ts`: safe rendering of release notes.
- `public/shots/<theme>/*.webp`: real captures of Luma 3.0 in each theme; `public/shots/ae-*.webp`: the After Effects panel. Images with `data-shot` follow the chosen theme.
- `public/assets/brand/`: official brand assets.

Product claims were checked against the Luma 3.0.0 / Lyra 1.1.0 / Luma for After Effects 1.0.0 source. Recheck them when those versions change.

The chosen theme is stored in localStorage (`luma-site-theme`) and applied before the first paint. Old `#/page` links redirect to the matching page.

## GitHub releases

The browser requests up to 100 public releases without a token. Drafts are excluded; prereleases are labeled and never the main download. The installer (`Luma-Setup-<v>.exe`) comes first, then the portable ZIP (`Luma-<v>-portable.zip`, or the older `Luma-<v>-Windows.zip`), then `Luma.exe`. Asset names, versions, upload state, size and official HTTPS destination are checked. Unknown naming falls back to GitHub Releases.

While `upcomingVersion` (3.0.0) is newer than the newest published release, the site keeps every download on the published release and says that 3.0 is coming. Nothing links to an unreleased file. Once v3.0.0 is published with its files, the buttons switch to it with no code change.

Release metadata is cached in localStorage for 15 minutes; if GitHub can't be reached, the saved copy is shown with a note. Release notes are rendered as text, with no HTML, images or links. Never put a GitHub token in a VITE variable.

## Publish using your GitHub account

Create a new public GitHub repository named `luma-website` under your swibes account. From this project folder, run `git init`, `git add .`, `git commit -m "Prepare Luma website"`, `git branch -M main`, `git remote add origin https://github.com/swibes/luma-website.git`, and `git push -u origin main`. In GitHub, open Settings → Pages and choose GitHub Actions as the build source. Then open Actions → Deploy website → Run workflow. The included manual workflow runs tests and builds before publishing.

The project includes `public/CNAME` for `lumadesktop.com`; Vite copies it into the deployment output. In GitHub Settings → Pages, set the custom domain to `lumadesktop.com` and enable Enforce HTTPS when the certificate is ready. Set repository variable `BASE_PATH` to `/` under Settings → Secrets and variables → Actions → Variables. In Namecheap, Advanced DNS, add A records for host `@` to `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, and `185.199.111.153`. Add CNAME host `www` pointing to `swibes.github.io`. Remove conflicting `@`/`www` A, AAAA, or URL redirect records first. DNS propagation and HTTPS certificate issuance can take time.

Canonical and Open Graph URLs assume `https://lumadesktop.com/`. Change them on every page if the domain changes.

## Verification

`npm.cmd test` covers release selection (installer, portable, old ZIPs, drafts, prereleases, untrusted destinations, other versions), the cache and its fallback, version comparison and safe release notes. `npm.cmd run build` type-checks. A Playwright check in the development workspace covers every page at 390, 768 and 1440 px, all five themes, theme memory, the tour, menu and FAQ by keyboard, the release states before and after 3.0, and the pages without JavaScript. See VERIFICATION.md.

## Provenance

Brand SVG/PNG files and theme colors originate from the public source archive attached to https://github.com/swibes/Luma/releases/tag/v2.1.4 . Public identity: swibes. No analytics or account collection is implemented.

