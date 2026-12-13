# Changelog

All notable changes to Scrawly. Versions follow [Semantic Versioning](https://semver.org/).

## 1.3.0 (2026-12-13) — Smart proxy routing

Published by [Sina Ahmadi](https://sinaahmadi.ir/) ([@farsico](https://github.com/farsico)).

- Configure HTTP, HTTPS or anonymous SOCKS5 in Settings. Test the route with a single HEAD request to example.com.
- Choose AI only or Smart. Remote chat, streaming, suggestions and embeddings use the configured proxy. Smart also retries eligible public crawl reads on connection failure and remembers successful routes per origin for the audit.
- Protect saved proxy passwords with a local Fernet key. Discard the saved password when the server or username changes.
- Restrict explicit login cookies and custom crawl headers to the initial origin. Keep credentialed reads on the direct route.

## 1.2.2 (2026-12) — Clear connection errors

### Fixes

- **The AI connection test now tells you why the provider refused.** Scrawly shows the
  provider's own message, for example "This model is at concurrency capacity", instead of
  only an HTTP status. A rate-limited (429) or busy (503) provider is retried once, after
  the delay its `Retry-After` header asks for.
- **The WordPress connection test shows the site's real answer.** A wrong key now shows
  "Invalid or missing Scrawly connection key", a firewall page is named as a firewall, and
  a missing plugin says the plugin is not active.
- **Sites that block the `?rest_route=` form still connect.** The test tries
  `/wp-json/scrawly/v1/...` when the first form returns 403 or 404.
- Requests send a Scrawly user agent instead of the HTTP library default, which some
  server firewalls block.

## 1.2.1 (2026-12) — Windows launch fix

### Highlights

- **The installed app opens again from the Start Menu and desktop shortcuts.** The
  shortcut now starts a small launcher, which gives Python a log file before the app
  imports. Without it, a missing error stream closed the app before the window appeared.
- **A second launch no longer fails silently.** It shows “Scrawly is already open”
  instead of a hidden WebView2 conflict.
- **Startup errors are visible.** They are written to `%APPDATA%\Scrawly\launcher.log`
  and shown in a short message box.
- **Offline installs skip the update check at launch**, so they never wait for the network.

## 1.2.0 (2026-12) — Offline Windows setup

### Highlights

- **The Windows setup no longer downloads anything.** Python, every library and the
  crawler browser are inside `Scrawly-<version>-Windows-Setup.exe`. The install works on
  a computer without internet and finishes in one step.
- **More of the Persian interface is translated.** The Add-a-website wizard (steps,
  connection methods, WordPress connector and done screen) is now fully Persian.
- **The AI chat button no longer covers the icon rail.** In the right-to-left layout it
  sits at the bottom-left, away from the navigation icons.
- **The real Scrawly icon** shows in the window title bar, the taskbar and Alt-Tab,
  instead of the Python icon.

## 1.1.0 (2026-12) — Persian / bilingual edition

### Highlights

- **Full Persian interface, right-to-left by default.** The whole app shell, navigation,
  dashboard, wizard, settings, reports hub, compare, explorer, issues, resources, titles,
  agentic, integrations, assistant and feedback surfaces are translated (734 UI phrases).
- **Bilingual switch.** Use the `EN` / `فا` button in the left rail, or **Settings → Language**.
  The choice is remembered and the layout flips between RTL and LTR immediately.
- **Persian typeface.** Vazirmatn is bundled with the interface, so the app stays readable
  offline.
- **Installable releases for Windows, macOS and Linux.** A Windows setup wizard (`Setup.exe`),
  portable packages per OS, plus the one-line installers. A release workflow builds them on
  every version tag.
- **Bilingual README:** Persian by default, English in [README.en.md](README.en.md).

## 1.0.0 (2026-10)

The first public release of **Scrawly Free**: a free, open-source technical SEO and GEO
crawler and site audit tool for macOS, Windows and Linux.

### Highlights

- **No account, no sign-up, no limits.** Install and start auditing.
- **250 checks** across 23 areas: crawlability, indexability, redirects, titles and meta,
  canonicals, content quality, structured data, internal links, Core Web Vitals, AI search
  readiness (GEO), the agentic web, accessibility, security, international and more.
- **Reports** as HTML or PDF, saved wherever you choose.
- **Safe WordPress fixes** with a rollback snapshot before every change.
- **One-line installers** for macOS, Linux and Windows that add Scrawly to your apps.
- **Automatic updates** that only install versions whose tests passed.
- **Send feedback** from inside the app, with an email or GitHub fallback.

### Reliability and security work in this release

- PDF reports: the crawler browser is now downloaded automatically when missing, which
  fixes failed PDF saves after an update.
- The local engine only accepts requests from the Scrawly window.
- Crawled page content can never run as code in the app.
- robots.txt is respected for every page, not just the first one.
- Server errors (5xx) and rate limits (429) are recorded instead of silently dropped, and a
  failing robots.txt or sitemap no longer stops an audit.
- Sites whose address redirects to another host (for example to `www`) and international
  (IDN) domains are crawled fully.
- Crawls fetch pages in parallel again, as configured.
- Images and other files linked from pages are no longer audited as pages.
- The WordPress fix agent uses an explicit list of which issues it may fix, asks before
  any live change, and reverts on the same site the fix was made on.
- TLS certificate expiry and robots.txt content-type checks now run.
- Dates and times display in your local time zone.
