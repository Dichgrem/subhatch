# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/).

## [5.6.0] - 2026-12-26

### Added
- Upstream subscription format detection: plain URI lists, base64/base64url URI lists, plus structured clear errors for Clash/Mihomo YAML, sing-box JSON, Clash JSON, HTML error pages and HTTP failures
- Upstream sync metadata (`lastFormat`, `lastErrorKind`, `lastHttpStatus`, protocol counts, unsupported protocols, filtered pseudo-node count) surfaced in the API and UI
- Country classification module (`src/country.js`) using flag emoji, ISO alpha-2/alpha-3 codes and Chinese/English country/city aliases; unidentified nodes are marked `未识别` and are not assignable
- `pool` tokens: relaxed multi-node groups over selected upstream sources and optional country, with dedicated-node reservations excluded
- `dedicated` tokens: exclusive single upstream node per token, `owner` / `remark` admin-only metadata, one active dedicated token per owner, 409 on node/owner conflicts, rotation preserving slot and order, delete releasing the node
- Node inventory APIs `GET /api/countries` and `GET /api/upstream/nodes` with source/country/status/search filters and pagination
- Admin UI: searchable Config group picker, custom dropdowns, token search/type filters, owner/remark display, dedicated/pool/local create/edit modals, country summary and node inventory allocation list
- Dedicated Mihomo export: single assigned node, stable `ARTIST-EXIT` proxy name, selector without other nodes or `DIRECT` option, explicit OpenAI/ChatGPT domain rules, `Profile-Update-Interval` and `Cache-Control: no-store` headers
- Empty-config guard: exports with zero selected nodes return `503` instead of a `DIRECT`-only configuration
- New tests for country detection, upstream format detection, UTF-8 VMess/URI names and dedicated/pool token APIs

### Changed
- Upstream sync now serializes admin add/delete/sync operations through the same in-process sync lock as client-triggered syncs
- Token rotation preserves list order; token create/update/rotate/list responses include `resolvedCount`
- Upstream entries and UI display protocol distribution inline with node count, sync time, format and Mihomo compatibility
- Manual/local subscription hint now clearly states it only contains local nodes (not aggregate sources)
- Local-node tokens no longer show a Config URL button; config export stays in the Config tab for all token types
- Config export dropdowns use custom searchable/dropdown controls instead of native `<select>` elements

### Fixed
- UTF-8 decoding for upstream base64 subscriptions and VMess `ps` names (Chinese/emoji node names no longer garble)
- Protocol/Mihomo-supported counts now exclude filtered pseudo nodes
- Rotating a dedicated token no longer changes row ordering or appears to change another group's token; rotating a pool token immediately shows the correct node count instead of `0`
- Empty node inventories no longer render duplicate empty messages
- Source-export sync failures are audited as `ERROR`
- Duplicate/unknown/unsupported nodes are reported instead of silently disappearing

### Removed
- Unused helper functions and dead inventory state left over from earlier prototypes

## [5.5.2] - 2026-12-20

### Added
- Client Config Export group dropdown now lists scoped groups and each aggregated upstream airport as a flat selectable group (`All` / group names / airport names)
- `source=<hash>` query parameter on full-config export endpoints exports only that upstream source's nodes; primary token or admin session required, scoped tokens get `403`
- Client refreshes of an airport group URL now force a real upstream sync for that source on every request (add `refresh=0` to use cache)
- Intranet / no-domain deployment documentation and `UPLOAD_TOKEN` deployment docs

### Changed
- Config Export platform list simplified to Windows / Android / Linux / OpenWrt-momo
- Node.js startup logs print localhost / LAN URLs and subscription auth state without printing tokens or `0.0.0.0`
- Audit log IPs normalize IPv4-mapped addresses and support local reverse proxy forwarded headers
- Documentation cleanup: removed stale duplicated/malformed API sections, updated README/usage/testing/dev-guide/structure docs with current features and test layout

### Fixed
- Startup logs no longer leak `SUB_TOKEN`
- Audit logs no longer store full upstream subscription URLs (which may contain tokens) when a source has no name
- `data.json` is written with `0600` permissions by the Node.js adapter
- UI responses include basic security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`)
- Removed stale CSS selectors

## [5.5.1] - 2026-12-20

### Added
- Mihomo (Clash.Meta) YAML config export: `GET /api/export/mihomo/{kernel,windows,android}` with the same 4 presets; converts VLESS, VMess, Trojan, Shadowsocks, Hysteria2, TUIC and AnyTLS nodes
- `src/mihomo.js` generator with `redir-host` / `fake-ip` DNS, TUN IPv4/IPv6 capture, sniffer hardening, remote MRS rule providers and structural UDP leak guard
- Client Config Export now includes a Mihomo / sing-box core selector; Mihomo platforms are Windows / Android / Linux

### Changed
- Config Export platform order is now Windows / Android / Linux / OpenWrt-momo with simplified labels and Mihomo listed before sing-box

### Fixed
- Hide-sensitive mode now also masks the node host/IP line in Node Storage

## [5.5.0] - 2026-12-19

### Added
- EN/CN UI localization with a language toggle (default Chinese, persisted in `localStorage` under `sub_lang`); dictionaries live in `src/i18n.js`
- UI shell tests (`test/unit/ui.test.js`) covering tab/panel wiring, ARIA roles, hash routing and theme hooks

### Changed
- Redesigned UI shell: single rectangle with a top tab bar and hash routing (`#subscription`, `#client`, `#nodes`, `#tokens`, `#upstream`, `#upload`, `#log`), replacing the old show/hide topbar buttons; keyboard navigation with ARIA tabs
- Split Access Tokens into its own tab; renamed sections/labels in EN and CN (Client → Config, Tokens → Groups, Upstream → Aggregate, Upload → Receive)
- Refined dark theme and warm-paper light theme with improved contrast, system theme preference on first visit, and reduced-motion support
- Replaced text/emoji glyphs with inline SVG icons (copy, QR, delete, edit, rotate, refresh); copy uses clipboard API with `execCommand` fallback
- Embedded Syne and JetBrains Mono fonts inline (removed blocking Google Fonts import); version tag rendered statically
- Top-anchored layout to prevent vertical jumps when switching tabs; nodes shown as a responsive card grid with host line; redesigned upstream cards; compact log panel; slimmer node input; centered login view

### Fixed
- Topbar button highlight no longer drifts out of sync with panel visibility
- Clipboard copy no longer falls back to a `prompt()` dialog in Chrome/Edge
- Subscription token rotation now asks for confirmation

## [5.4.0] - 2026-10-14

### Added
- Android (SFA) config export: `GET /api/export/android` with the same 4 presets, optional per-app proxy (`includePackage` / `excludePackage`) and `overrideAndroidVpn`
- `src/android.js` generator; Client Export dropdown now lists Kernel / Windows / Android (SFA) / Momo
- CN split routing in every generated config (kernel / windows / android / momo): `geosite-cn` stays direct, then `resolve` and a logical `geoip-cn AND NOT geosite-geolocation-!cn` guard send a foreign domain that resolves to a CN address through the proxy instead of `direct`
- `geosite-geolocation-!cn` rule-set (SagerNet sing-geosite, binary format, `rule-set-direct` http client) for real-DNS presets
- Shared route helpers in `src/shared.js` (`buildCnSplitRules`, `buildCnRuleSets`) so the four generators stop drifting

### Changed
- `sniff` now runs first in the Kernel and Windows configs — domain rule-sets can only match after the host is sniffed
- FakeIP presets keep the plain `geoip-cn → direct` rule (their destination addresses are fake, so resolving them is meaningless)

### Removed
- Mixed HTTP/SOCKS inbound from the Kernel, Windows and Android configs — every generated config is TUN only
- `mixedPort` query parameter from `/api/export/kernel`, `/api/export/windows` and `/api/export/android`
- `set_system_proxy` from Windows configs (it lived on the removed mixed inbound)

### Fixed
- Removed stale `setMomoUrl()` / `setKernelUrl()` calls in the UI that threw `ReferenceError` when loading the subscription URL and rotating the token

## [5.3.0] - 2026-09-01

### Changed
- Migrate generated configs to sing-box 1.14.0:
  - rule-set download channel `download_detour` → `http_client` (add top-level `http_clients` + `route.default_http_client`)
  - unify `default_domain_resolver` to string form (momo presets)

## [5.2.1] - 2026-06-23

### Fixed
- **SECURITY** Stored XSS via upstream error messages — upstream.lastError now HTML-escaped in UI
- **SECURITY** Stored XSS via audit log IP/detail/action fields — all now HTML-escaped; level restricted to whitelist
- **SECURITY** Weak password hashing — replaced plain SHA-256 with PBKDF2-SHA256 (100k iterations, random salt), auto-upgrade on login
- **SECURITY** Blind SSRF — upstream sync blocks literal IPs in private/reserved/loopback ranges before fetch
- Removed permissive `Access-Control-Allow-Origin: *` OPTIONS handler (cross-origin never functional, UI is same-origin)

## [5.2.0] - 2026-05-28

### Added
- Modular architecture: core.js split into shared.js, upstream.js, tokens.js
- CSS extracted from ui.html.js into css.js for independent styling
- Timing-safe password hash comparison (XOR constant-time)
- X-Forwarded-Proto header validation for reverse proxy deployments
- Upload token auto-generated on first access (no manual env var needed)
- Upload section split into URL and token rows with labels for clarity
- QR code button per node row for individual node scanning
- Copy button per node row besides QR
- Responsive audit log — columns shrink, level hidden on mobile

### Changed
- Bulk Import modal removed; addNode() accepts multi-line/base64 input inline
- Add input changed to textarea supporting newlines for batch paste
- Node rows no longer show stored/env source labels
- Upload endpoint now auto-generates token rather than requiring UPLOAD_TOKEN env
- Scoped token nodes validated through isValidNode filter
- Upstream URL scheme restricted to http/https (SSRF prevention)
- Query parsing uses URLSearchParams instead of manual string splitting
- Node.js adapter: loadDB gains read-lock to prevent concurrent-access races
- int() helper deduplicated into export.js (shared by kernel.js, momo.js)

### Fixed
- Audit log corrupt entries no longer crash the request (try-catch on JSON.parse)
- Audit log panel not hidden on logout (moved inside v-main view)
- Upstream source URLs overlapping buttons on narrow screens
- Log section now properly reset on logout via resetPanels()
- ssr:// nodes explicitly reported as unsupported by sing-box export

## [5.1.0] - 2026-05-28

### Added
- Light/dark mode toggle with localStorage persistence and CSS variable theming
- GitHub link button in topbar for quick source access

### Changed
- Token manager merged into Sub card as default-visible section; stand-alone toggle removed
- Theme toggle button placed next to Hide in topbar
- Mobile responsive: topbar buttons wrap and shrink at narrow viewports
- Protocol text truncates on narrow screens instead of multi-line wrapping
- Upstream source entries use tighter spacing with URL truncation for narrow layouts

### Fixed
- Log section and other toggled panels now reset on logout (no longer persist)
- Upstream source URLs no longer overlap sync/delete buttons on narrow screens

## [5.0.0] - 2026-05-26

### Added
- Upstream subscription import: add external subscription URLs as upstream sources, merged into Momo/Kernel selector (`/api/upstream` CRUD + sync)
- Upstream sync auto-triggers on Momo/Kernel export by default (skip with `?refresh=0`)
- Node upload API (`POST /api/upload`) with `UPLOAD_TOKEN` auth, dedup, and name suffix
- Audit log: records all admin operations with ERROR/WARN/INFO levels, color-coded in UI
- Card visibility toggles (Sub / Tokens / Nodes) in topbar
- Upload token management (`GET/PUT /api/upload-token`) with rotation and UI display

### Changed
- Topbar buttons use highlight style (`.btn-toggled`) instead of `✓` text suffix
- Stats bar moved to header, next to subtitle; green dot moved to header
- Logout button moved to header title line
- Upstream Sources and Audit Log hidden by Hide toggle
- Upstream sync changed from opt-in (`?refresh=1`) to default; `?refresh=0` disables
- DNS: switched from AliDNS (`223.5.5.5`, `dns.alidns.com`) to Tencent DNSPod (`119.29.29.29`, `doh.pub`)
- UI grid background opacity increased for better low-brightness visibility
- Scoped token subscriptions show token identity in audit detail

### Fixed
- Upload endpoint missing brute-force rate limiting
- Duplicate preset normalization extracted to shared function
- `/api/logout` now validates session before destroying token
- Brute-force counter now cleared on successful upload/export (was only login)
- Sub audit detail now identifies which token was used (primary/scoped name/public)
- Tag dedup in export prevents sing-box rejecting config with duplicate outbound tags

## [4.6.0] - 2026-05-25

### Added
- `?refresh=0` parameter on Momo/Kernel export to skip upstream sync

### Fixed
- Upstream sync on export now logs audit entry (was running silently)
- Default sync skips when no upstream URLs configured (not based on cached node count)

## [4.5.0] - 2026-05-25

### Added
- Audit logging: records login, logout, sub access, node saves, token operations, config exports
- `GET /api/audit-log` and `DELETE /api/audit-log` endpoints (session auth)
- Audit Log card in Web UI with timestamp, action, IP, detail display

### Fixed
- `/api/logout` requires session validation before destroying token
- Rate limiting on `/sub` now covers all cases (was missing in public mode without scoped tokens)
- Brute-force counter cleared on successful Momo/Kernel export

### Security
- Audit log detail field escaped with `escHtml()` to prevent XSS
- All brute-force blocked events now audit-logged

## [4.0.0] - 2026-05-24

### Added
- 4-preset system: `ipv4only_realip`, `ipv4only_fakeip`, `ipv4plus_realip`, `ipv4plus_fakeip`
- Preset selector dropdown in Momo and Kernel UI sections
- Kernel config preset URL auto-updates on selection change
- Node upload area hidden by default, togglable via Upload button

### Changed
- Default preset: `ipv4only_realip` (was `ipv4only` with FakeIP enabled)
- `fakeip` query parameter now overrides preset default (was standalone enable/disable)
- Preset aliases unified via `normalizePreset()` helper

### Fixed
- SS parser empty tag fallback produces `defaultTag()` instead of empty string
- RealIP presets include `fakeipRange` for safe URL override

## [3.7.0] - 2026-05-23

### Added
- Kernel config export (`GET /api/export/kernel`): sing-box HPC/desktop config with TUN+mixed inbound
- Kernel toggle and URL section in Web UI
- Tag deduplication in `exportSingBox()`: duplicate outbound names get `-2`/`-3` suffix
- Reserved tag collision protection (node named "direct" or "GLOBAL" auto-renamed)
- `GET /api/export/sing-box` now audit-logged

### Changed
- Kernel DNS geosite-cn rule uses `local` server (matches reference template)
- Kernel `reverse_mapping` fixed to `false` (matches reference template)
- Removed redundant catch-all route rule in kernel config (use `final` only)

### Fixed
- `buildKernelConfig` produces valid config when node names collide with reserved tags
- `showMain` and other functions accidentally deleted by edit conflict restored
- `api()` function now returns structured error instead of throwing on network failure

## [3.5.0] - 2026-05-22

### Added
- Auto-save: node add/delete/bulk-import triggers save immediately, no manual Save button
- Inline save status indicator (`Saving...` → `Saved` / `Save error`)

### Changed
- Save button removed; replaced with status text in node card header
- Export JSON button moved to right-column alignment with `+ Add` button

## [3.0.0] - 2026-05-22

### Added
- Momo config export (`GET /api/export/momo`): complete sing-box config.json for OpenWrt-momo
- 4 inbounds: dns-in, redirect-in, tproxy-in, tun-in (momo device)
- Dual-stack support with `ipv4only` and `ipv4+6` presets
- FakeIP toggle via `?fakeip=false` for real DNS mode
- Momo button in topbar; Momo URL section in UI with copy and auto-update on token rotation
- Version check against GitHub releases API

### Changed
- Clash API listen address uses `[::]` for dual-stack to avoid `:::port` malformed address

## [2.0.0] - 2026-05-21

### Added
- Scoped tokens: create multiple subscription tokens, each with its own node set
- Token CRUD endpoints (`GET/POST/PUT/DELETE /api/sub-tokens`, `POST /api/sub-tokens/rotate`)
- Token manager UI with create, rename, assign nodes, rotate, delete
- Token QR codes for scoped tokens
- Sub-token rotation with dice button in Web UI
- Anytls and Naive protocol support
- Hide/Show toggle for sensitive info in Web UI (screenshot mode)
- Node click-to-copy to clipboard
- Node list sorted by protocol type then name

### Fixed
- Token encoding in subscription URLs to prevent parsing errors

## [1.0.0] - 2026-05-20

### Added
- Multi-platform support: Cloudflare Workers, Node.js, Docker
- Web UI with login, node management, bulk import
- Base64 subscription endpoint (`GET /sub`) with token-gated access
- Env-var node injection (`VLESS_NODES`)
- Sing-box JSON export with VLESS, VMess, Trojan, SS, Hysteria2, TUIC protocol support
- Session-based auth with bearer tokens (no cookies, CSRF-safe)
- Brute-force rate limiting (10 attempts / 15 min per IP)
- Pre-hashed SHA-256 password support
- QR code for subscription URL
- Bulk import with base64 decode

### Security
- IP detection chain: CF-Connecting-IP → X-Forwarded-For → X-Real-IP → socket remoteAddress
- Node.js adapter: 1 MB body limit, serialized file writes
