# Usage Guide

## Login

On first open you'll see the admin login page. Enter the password set by the `ADMIN_PASSWORD` environment variable. Successful login grants a 2-hour session token stored in localStorage. Closing and reopening the browser will auto-restore the session.

More than 10 wrong attempts from the same IP triggers a 15-minute rate limit, returning 429.

The **Logout** icon in the header ends the current session.

---

## Layout Overview

After login, the app uses a console-style layout: a header with quick actions and a single panel containing a top tab bar (horizontally scrollable on narrow screens) plus the active panel.

| Area | Description |
|------|-------------|
| Header | Brand + version, and icon actions: language (CN/EN), theme, Hide, Logout, GitHub |
| Navigation bar | Subscription · Client · Nodes · Tokens · Upstream · Upload · Log — the current tab is highlighted |
| Subscription | Subscription link, rotate / copy / QR actions |
| Config | Full config export — Mihomo YAML / sing-box JSON (Windows / Android / Linux / OpenWrt-momo; Mihomo: Windows / Android / Linux) |
| Nodes | Local node CRUD + Export JSON (count badge on the rail) |
| Groups | Token management: local scoped, daily `pool`, exclusive `dedicated` (count badge on the rail) |
| Aggregate | External subscription sources, country grouping and node inventory/allocation |
| Receive | Node push API URL and token |
| Log | Operation audit trail |

In the **Config** tab, use the searchable group picker to export `All` (local nodes + non-reserved upstream nodes), a token group (local/daily pool/exclusive dedicated), or one aggregated upstream source. Selecting an airport source exports only that airport's nodes and refreshes that source on every client fetch (unless `&refresh=0` is added). Config links are only generated here; the Groups list no longer has a Config link button.

Tabs use hash routing (`#subscription`, `#client`, `#nodes`, `#tokens`, `#upstream`, `#upload`, `#log`), so refreshing or sharing a link opens the same panel. Arrow keys move between tabs when the tab bar has focus.

On first visit the theme follows the system light/dark preference; the header toggle overrides it and is remembered.

---

## Language

The web UI supports English and 中文. Use the **CN / EN** button in the header (or on the login card) to switch. The choice is stored in `localStorage` under `sub_lang`.

On first visit the UI defaults to Chinese. Error messages, API responses and audit log entries stay in English.

---

## Subscription URL

The first card after login, showing the main subscription URL.

### Subscription Link

Format: `https://your-domain.com/sub?token=<32-char-hex>`

Operations:

- 🎲 **Rotate** — generate a new token; old one invalidates immediately. All clients must update
- ⎘ **Copy** — copy subscription URL to clipboard
- ▦ **QR Code** — show QR code for phone scanning

This subscription link includes only local nodes (env + stored) and does not include aggregate upstream sources. Paste it into your client's subscription field (FlClash, Clash Verge Rev, Clash Meta, etc.). For upstream/dedicated/pool configs use the Config tab export URL.

### Hide Mode

The **Hide** icon in the header masks sensitive content: node names and node IP/host lines become `•••••••`, subscription/config/upload URLs show `Hidden for screenshot`. Useful for sharing screenshots without exposing private data.

---

## OpenWrt-momo

Open the **Client** tab and select **OpenWrt-momo** in the platform dropdown. Generates a complete sing-box config.json for luci-app-momo on OpenWrt routers.

### Preset Selection

Dropdown with 4 options:

| Preset | IPv6 | DNS | TUN Interface |
|--------|------|-----|---------------|
| `IPv4 + RealIP` | No | Real DNS | `momo` |
| `IPv4 + FakeIP` | No | FakeIP (198.18.0.0/15) | `momo` |
| `IPv4+6 + RealIP` | Yes | Real DNS | `momo` |
| `IPv4+6 + FakeIP` | Yes | FakeIP + v6 range | `momo` |

### Usage

1. Select a preset
2. Press ⎘ to copy the URL
3. Paste into momo's "Subscription" or "File" profile

Momo auto-syncs upstream sources on each request (when upstream sources exist), deduplicated by a 60s minimum interval. Add `?refresh=0` to skip. Failed sources are served from cache with an `X-Upstream-Warning` header.

URL format:

```
https://your-domain.com/api/export/momo?token=<sub_token>&preset=ipv4only_realip
```

### Generated Config Includes

- `log`: info level with timestamps
- `dns`: real DNS (local UDP → ali DoH → Google DoH); FakeIP presets add FakeIP server + A/AAAA rewrite
- `ntp`: time sync (time.apple.com)
- `inbounds`: dns-in (1053), redirect-in (7890), tproxy-in (7891), tun-in (momo device)
- `outbounds`: all nodes + GLOBAL selector + direct
- `route`: sniff → hijack-dns → private-ip → geosite-cn → resolve → (geoip-cn ∧ ¬geosite-geolocation-!cn) → selector

  FakeIP presets omit `resolve` and the geolocation guard and keep `geoip-cn → direct`: their destination addresses are fake, so resolving them is meaningless.
- `experimental`: cache_file + clash_api (Yacd-meta dashboard, port 9095)

---

## Linux (sing-box kernel)

Open the **Client** tab, choose **sing-box** in the core dropdown, and select **Linux** in the platform dropdown. Generates config for the sing-box kernel on Linux desktop / HPC (`/etc/sing-box/config.json`).

Same 4 presets as Momo. Key differences:

| Feature | Momo | Kernel |
|---------|------|--------|
| redirect-in | Yes | No |
| tproxy-in | Yes | No |
| TUN auto_route | No | Yes |
| TUN interface | `momo` | `stun` |
| TUN IPv4 | 172.31.0.1/30 | 172.19.0.1/30 |
| NTP | Yes | No |
| auto_detect_interface | No | Yes |
| Clash API port | 9095 | 9191 |

URL format:

```
https://your-domain.com/api/export/kernel?token=<sub_token>&preset=ipv4only_realip
```

---

## Windows

Open the **Client** tab, choose **sing-box** in the core dropdown, and select **Windows** in the platform dropdown. Generates a complete `config.json` for sing-box on Windows desktop.

Same 4 presets as Kernel. Differences from Kernel: `strict_route: true`, Clash API on port 9090, and a relative `cache.db`.

URL format:

```
https://your-domain.com/api/export/windows?token=<sub_token>&preset=ipv4only_realip
```

---

## Android (sing-box)

Open the **Client** tab, choose **sing-box** in the core dropdown, and select **Android** in the platform dropdown. Generates a complete `config.json` for the official [sing-box for Android](https://github.com/SagerNet/sing-box-for-android) app.

Same 4 presets as the other platforms. Key differences from Windows:

| Feature | Windows | Android |
|---------|---------|---------------|
| TUN interface name | `stun` | omitted (Android VpnService owns the device) |
| Per-app proxy | — | `include_package` / `exclude_package` |
| Clash API port | 9090 | 9090 |

URL format:

```
https://your-domain.com/api/export/android?token=<sub_token>&preset=ipv4only_realip
```

### Extra query parameters

| Param | Description |
|-------|-------------|
| `includePackage` | Comma-separated package names to proxy (e.g. `com.android.chrome,com.termux`) |
| `excludePackage` | Comma-separated package names to bypass |
| `overrideAndroidVpn` | `1` to accept another VPN as upstream (`route.override_android_vpn`) |

Per-app proxy can also be overridden from SFA's own "Overrides" settings.

### Generated Config Includes

- `log`, `dns`, `outbounds`, `http_clients`: same as Windows
- `inbounds`: dns-in (1053), tun-in (VpnService, `auto_route` + `strict_route`)
- `route`: sniff → hijack-dns → private-ip → geosite-cn → resolve → (geoip-cn ∧ ¬geosite-geolocation-!cn) → selector
- `experimental`: cache_file (`cache.db`) + clash_api (Yacd-meta dashboard, port 9090)

---


## Mihomo (YAML)

Open the **Client** tab, choose **Mihomo** in the core dropdown, then pick Windows (desktop), Android (CMFA/FlClash), or Linux (kernel). Mihomo configs are returned as YAML ready for Mihomo-based clients and kernel.

Presets are the same 4 options (`IPv4 + RealIP`, `IPv4 + FakeIP`, `IPv4+6 + RealIP`, `IPv4+6 + FakeIP`).

URL format:

```
https://your-domain.com/api/export/mihomo/windows?token=<sub_token>&preset=ipv4only_realip
```

Generated config includes:

- DNS (`redir-host` / `fake-ip`), TUN with IPv4/IPv6 capture, `force-dns-mapping` / `parse-pure-ip` sniffer
- Remote MRS rule providers (`geosite-cn`, `geoip-cn`, `geosite-geolocation-!cn` for realip)
- Explicit `openai.com`, `chatgpt.com`, `oaistatic.com`, `oaiusercontent.com` and auth domains routed through `PROXY`
- Structural UDP leak guard before domain direct rules (all non-CN-IP UDP goes through the proxy group)
- Standard/pool exports: `PROXY` selector containing all nodes + `DIRECT` (Mihomo reserves `GLOBAL`)
- Dedicated token exports: a single assigned node renamed to `ARTIST-EXIT`, selector contains only that node (no `DIRECT` option), so clients cannot switch to another IP
- Response headers `Profile-Update-Interval: 24`, `Cache-Control: no-store`; if no nodes are available the export returns `503` instead of generating a `DIRECT`-only config

## Node Upload

Open the **Upload** tab. Shows the API endpoint and token for pushing nodes.

### Getting the Token

Controlled by the `UPLOAD_TOKEN` environment variable. Unset → shows "— (UPLOAD_TOKEN not set)" and the upload API returns 403.

When set, displays the full URL with token:

```
POST https://your-domain.com/api/upload?token=<upload_token>
```

- 🎲 **Rotate** — generate new upload token; old one invalidates
- ⎘ **Copy** — copy upload URL

### Upload Format

```bash
curl -X POST "https://your-domain.com/api/upload?token=<upload_token>" \
  -H "Content-Type: application/json" \
  -d '{"nodes":["vless://uuid@server:port?params#Name"]}'
```

Returns: `{"ok": true, "added": 3, "dupes": 1}`

### Upload Rules

- Only valid-scheme URIs are accepted
- Existing nodes are skipped and counted as dupes
- Same `#name` gets `-2`, `-3` suffixes
- Each upload is recorded in the audit log as `upload`
- Token is independent from session and subscription; upload-only, cannot view nodes

---

## Upstream Sources

Open the **Upstream** tab. Import external subscription URLs as upstream sources.

### Why Use This

Add external subscription providers as aggregate sources. Their nodes can be classified by country, displayed in the node inventory, used by relaxed pool tokens or reserved one-per-artist via dedicated tokens, and merged into primary config exports. Upstream nodes are not included in the primary/local subscription link.

### Adding a Source

Click **+ Add**:

1. Enter the subscription URL (e.g. `https://provider.com/sub?token=xxx`)
2. Enter a name (optional; falls back to URL hostname)
3. Initial sync runs automatically on creation

Supported formats: plain URI lists and base64/base64url URI lists. Clash/Mihomo YAML, sing-box JSON, HTML pages and HTTP errors are detected and displayed as clear errors; they are not parsed. Airport nodes named without a recognizable country are marked `未识别` and cannot be assigned to dedicated/country tokens.

### Managing Sources

Each source shows: name, URL, last sync time, node count, detected format, Mihomo-supported count, protocol distribution, unsupported protocol counts and error state. Failed syncs keep the previous cached nodes (shown as cached count).

| Button | Action |
|--------|--------|
| **Sync** | Sync a single source. Success: update cache. Failure: keep last-good cache |
| **Sync All** | Sync all sources at once |
| ✕ | Delete source and its cached nodes |

Below the sources is **Node inventory & allocation**:

- Filter by source, country, free/assigned status, or search node/source/owner
- Country chips show free/total counts (and `未识别` count)
- Each node shows country, source, protocol, eligibility/reason and assignment status
- **Assign** creates a dedicated token prefilled with the selected node

### Sync Behavior

- Each sync **replaces entirely**, not appends; pseudo nodes (`剩余流量`, `到期时间`, etc.) are filtered, duplicate URIs are deduped, and protocol stats are recorded
- Failed syncs retain the previous cache and error metadata; subsequent exports serve cached nodes with an `X-Upstream-Warning` header
- Sync jobs are serialized per process (sync lock) and throttled to a 60s minimum interval per source; admin add/delete/sync operations use the same lock
- Sync results are written to the audit log (`upstream-sync`): success → INFO, failure → ERROR
- Config exports and dedicated/pool `/sub` requests auto-sync due sources (60s throttle; add `?refresh=0` to skip)
- Selecting an airport source in the Config group picker adds `&source=<hash>`; that source is refreshed on every client fetch (no 60s throttle), and the config contains only that source's nodes

---

## Access Tokens (Groups)

Manage subscription access tokens in the **Groups** tab. Tokens have three kinds:

- **Local (`nodes`)** — legacy whitelist of local env/stored node URIs
- **Daily (`pool`)** — dynamic upstream group by selected source(s) and optional country; multiple nodes, shared by multiple clients; excludes nodes reserved by dedicated tokens
- **Exclusive (`dedicated`)** — one upstream node per token, with admin-only `owner` and `remark`; node and owner are mutually exclusive (409 on conflict), one active dedicated token per owner

Each kind supports `owner` and `remark` (admin-only, never written to exported YAML).

### Primary Token

Initialized from `SUB_TOKEN` or rotated in the UI. In `/sub` it exposes local nodes only; in full config exports it includes local + non-reserved upstream nodes. Rotation invalidates the old token immediately.

### Creating and Managing Groups

Click **+ Create Group** and choose:

1. **Dedicated node** — choose upstream source and a free eligible node; `owner` is required; optional name/remark. Node disappears or becomes duplicate → export returns `503`, never auto-switches IP.
2. **Daily group** — checkbox source(s), optional country (empty = all countries), optional name/owner/remark.
3. **Local nodes** — creates a local whitelist token; edit nodes via the node selector.

Operations on each row:

- **Copy subscription URL** — `/sub?token=...` for that group
- **QR Code** — subscribe QR
- **Rotate** — new key, preserves assignment/metadata/order; pool node count update immediately
- **Edit** — open edit modal for dedicated/pool (name/owner/remark; pool sources/country) or node selector for local
- **Delete** — remove token; deleting a dedicated token releases its node immediately
- There is no Config link button in the Groups list; export config URLs only from the **Config** tab.

### Node Changes & Failure Handling

- Same node name with updated URI/credentials: dedicated continues using the same name automatically; pool uses updated nodes
- Node name changed/disappeared: dedicated returns `503` (no auto replacement), pool dynamically drops it
- No IP quality/availability probing is performed; IP quality is delegated to upstream providers. To retire a blocked token, mark its remark as blocked, delete it to release the node, then create a new dedicated token for another free node (the same owner must not keep an active old dedicated token).
- Empty exports (no nodes) return `503` instead of a `DIRECT`-only config.

---

## Nodes

Node management card. All node operations happen here.

### Adding a Node

Paste a node URI (`vless://...`) into the input, press Enter or click **+ Add**. Auto-saves; status bar shows `Saving...` → `Saved`.

### Bulk Import

Paste one or more URIs into the add textarea:

- Multi-line paste, one URI per line
- Pipe `|` or newline-separated
- Base64-encoded subscription content (auto-detected and decoded)

Click **+ Add**; duplicates are skipped automatically.

### Export JSON

Click **Export JSON** to download all nodes as a sing-box outbounds JSON file. Invalid URIs are recorded as errors but don't block the export of valid ones.

### Node List

Each row displays:

- **Scheme badge** (vless, vmess, trojan, etc.)
- **Node name** (extracted from `#` fragment, or hostname:port)
- **Source label**: ⚙ env (injected via environment variable) / ✎ stored (added manually)
- ✕ **Delete button** (stored nodes only; env nodes can't be deleted)

Click a node row to copy its full URI to clipboard.

The list is sorted by scheme type, then by name. The Nodes badge on the navigation bar updates automatically.

### Supported Schemes

`vless://` `vmess://` `trojan://` `ss://` `ssr://` `hysteria2://` `hy2://` `tuic://` `anytls://` `naive://`

---

## Audit Log

Open the **Log** tab. Records all administrative actions.

### Log Format

Each entry contains:

| Field | Description |
|-------|-------------|
| Timestamp | To-second precision |
| Level | INFO / WARN / ERROR (color-coded) |
| Action | Operation type |
| IP | Source IP address |
| Detail | Extra info (node count, token name, etc.) |

### Log Levels

| Level | Color | Meaning |
|-------|-------|---------|
| ERROR | Red | Upstream sync failure |
| WARN | Amber | Wrong password, rate-limit triggered |
| INFO | Muted | All normal operations |

### Recorded Actions

| Action | Level | Trigger |
|--------|-------|---------|
| `login` | INFO | Successful login |
| `login-failed` | WARN | Wrong password |
| `blocked` | WARN | Rate limit triggered (429) |
| `logout` | INFO | Session ended |
| `sub` | INFO | Subscription accessed |
| `nodes-save` | INFO | Nodes updated |
| `token-create` | INFO | Token created (local/pool/dedicated) |
| `token-update` | INFO | Token modified |
| `token-rotate` | INFO | Token rotated |
| `token-delete` | INFO | Token deleted |
| `export-momo` | INFO | Momo config exported |
| `export-kernel` | INFO | Kernel config exported |
| `export-json` | INFO | Sing-box JSON exported |
| `upload` | INFO | Node uploaded via API |
| `upstream-add` | INFO | Upstream source added |
| `upstream-sync` | INFO/ERROR | Upstream sync (ERROR if any source failed) |
| `upstream-delete` | INFO | Upstream source deleted |

Max 500 entries retained. Operations:

- ↻ — Refresh log
- ✕ Clear — Clear all entries
