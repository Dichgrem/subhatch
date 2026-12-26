# Development Guide

## Requirements

- Node.js >= 18
- [just](https://github.com/casey/just) — task runner
- [Biome](https://biomejs.dev/) — formatter + linter

## Quick Start

```bash
# Run locally (Node.js adapter)
ADMIN_PASSWORD=test SUB_TOKEN=test node api/node.js
# Or via just:
just run
```

## Dev Commands

| Command | What it does |
|---|---|
| `just lint` | Format + lint JS with Biome (auto-fix) |
| `just format` | Format JS with Biome |
| `just test` | Run full test suite (unit + API + integration) |
| `just test-unit` | Run unit tests only (fast, no server needed) |
| `just run` | Start Node.js adapter locally on :3000 |
| `just clean` | Remove `data.json` |
| `just deploy` | Deploy to Cloudflare Workers |

## Code Overview

Source modules in `src/`:
- **`shared.js`** — constants, crypto helpers, auth primitives, KV storage adapters (used by all other modules)
- **`core.js`** — login/logout, node upload, export endpoints, route dispatch
- **`upstream.js`** — external subscription sync, format detection (URI/base64 vs Clash YAML/sing-box JSON/HTML errors), protocol stats, cached nodes + in-process sync lock
- **`tokens.js`** — token CRUD and `/sub` for legacy local tokens, exclusive `dedicated` tokens and relaxed `pool` groups
- **`selection.js`** — shared token selection resolver, dedicated node reservation helpers, country/node inventory handlers
- **`country.js`** — node display-name extraction and name-based country classification (unknown nodes marked, not assignable)
- **`export.js`** — sing-box JSON outbound converter (per-node URL parsing) + Mihomo protocol compatibility
- **`kernel.js`** — HPC/desktop sing-box config.json generator
- **`windows.js`** — Windows desktop sing-box config.json generator
- **`android.js`** — Android (SFA) sing-box config.json generator
- **`momo.js`** — OpenWrt-momo config.json generator
- **`mihomo.js`** — Mihomo (Clash.Meta) YAML config generator
- **`i18n.js`** — Web UI localization dictionaries (en / zh)
- **`fonts.js`** — Embedded base64 web fonts CSS
- **`ui.html.js`** — Web UI HTML template + inline JavaScript
- **`css.js`** — Web UI stylesheet

Platform adapters live in `api/`:
- `api/cloudflare.js` — Cloudflare Workers (KV binding)
- `api/node.js` — Node.js HTTP server (file-based store)

Each adapter normalizes the platform environment and passes a standard `{ ADMIN_PASSWORD, SUB_TOKEN, UPLOAD_TOKEN, VLESS_NODES, store }` object to `handleRequest()`.

## Adding a New Platform

1. Create `api/<platform>.js`
2. Implement a `store` adapter with `get(key)`, `set(key, value, ttlSeconds?)`, `del(key)`
3. Normalize environment variables from the platform's native API
4. Call `handleRequest(request, env)` from `src/core.js`
5. Add platform config file if needed (e.g., `fly.toml`)

## Adding a Language

1. Add the locale to `LOCALES` in `src/i18n.js` (copy every key from `en`)
2. Annotate static HTML with `data-i18n` / `data-i18n-title` / `data-i18n-placeholder` / `data-i18n-html`
3. Wrap dynamic strings with `t("key", { var })` in `src/ui.html.js`
4. Run `just test` — `test/unit/i18n.test.js` enforces key and placeholder parity
