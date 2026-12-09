# Verification record (Luma 3.0 site, 2026-12-08)

## Automated

- `npm.cmd test`: 21 tests (release selection for 3.0 and older names, untrusted URLs, other versions, drafts and prereleases, cache and fallback, version comparison, safe release notes).
- `npm.cmd run build`: type-check and build, at `/` and with `BASE_PATH=/luma-website/`.

## Browser (a Playwright script with Microsoft Edge, kept in the development workspace, against `vite preview`)

- Every page at 390, 768 and 1440 px: one h1, title and description, no horizontal overflow, alt text and sizes on every image, no broken images, named controls, no skipped heading levels.
- All five themes: every screenshot with `data-shot` switches to that theme; the choice is kept on other pages and after a reload.
- Home tour by arrow keys, skip link, phone menu (Escape returns focus), FAQ search and its empty state.
- Old `#/downloads`, `#/lyra`, `#/after-effects` and `#/support` links open the new pages.
- Releases as they are now (2.1.4 newest): every download link points at 2.1.4, the 3.0 notice shows, no installer card, earlier versions listed, release notes contain no images or scripts.
- Releases after a mocked v3.0.0 with installer and portable ZIP: installer and ZIP cards point at the 3.0.0 files, the notice and "Coming soon" label are gone, 3.0.0 is listed once.
- With JavaScript off, pages show their content and the download button links to GitHub Releases.
- No page errors or console errors.

GitHub's API was answered from a saved copy of the public releases list; no request left the machine. These are Chromium viewport checks, not physical-device or screen-reader certification.
