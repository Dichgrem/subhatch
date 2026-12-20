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
| Client | Full config export — Mihomo YAML / sing-box JSON (Windows / Android / Linux / OpenWrt-momo; Mihomo: Windows / Android / Linux) |
| Nodes | Node CRUD + Export JSON (count badge on the rail) |
| Tokens | Primary + scoped token management (count badge on the rail) |
| Upstream | External subscription import |
| Upload | Node push API URL and token |
| Log | Operation audit trail |

In the **Client** tab, use the group dropdown to export only the nodes assigned to a scoped group, or only the nodes of one aggregated upstream source (`All` exports every node). Selecting an airport source exports only that airport's nodes and refreshes that upstream source on every client fetch (unless `&refresh=0` is added).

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

Paste this URL into your client's subscription field (FlClash, Clash verge rev, Clash Meta, etc.).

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
- Structural UDP leak guard before domain direct rules (all non-CN-IP UDP goes through the proxy group)
- `PROXY` selector group with all nodes + `DIRECT` (Mihomo reserves `GLOBAL`)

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

You have nodes from another subscription provider and want them included in subhatch's Momo / Kernel exports. Add their subscription URL as an upstream source — each export will automatically pull and merge those nodes into the `GLOBAL` selector.

Upstream nodes are invisible to scoped tokens — only the primary token (or an admin session) can export them. In the Client export dropdown each upstream source can also be selected as its own group; client refreshes of that group URL sync the selected source.

### Adding a Source

Click **+ Add**:

1. Enter the subscription URL (e.g. `https://provider.com/sub?token=xxx`)
2. Enter a name (optional; falls back to URL hostname)
3. Initial sync runs automatically on creation

Supports both base64 and plain text formats.

### Managing Sources

Each source shows: name, URL, last sync time, node count / error message.

| Button | Action |
|--------|--------|
| **Sync** | Sync a single source. Success: update cache. Failure: keep last-good cache |
| **Sync All** | Sync all sources at once |
| ✕ | Delete source and its cached nodes |

### Sync Behavior

- Each sync **replaces entirely**, not appends
- Failed syncs retain the previous cache
- Sync results written to audit log (`upstream-sync`): success → INFO, failure → ERROR
- Momo / Kernel exports **auto-sync upstream by default** (60s min interval per source; add `?refresh=0` to skip)
- Selecting an airport source in the Client export group dropdown adds `&source=<hash>`; that source is refreshed on every client fetch (no 60s throttle), and the config contains only that source's nodes

---

## Access Tokens

Manage subscription access tokens. One card showing all tokens.

### Primary Token

Initialized from the `SUB_TOKEN` environment variable. Can be rotated in the UI. Access to all nodes (env + stored + upstream). Rotation invalidates the old token immediately.

### Scoped Tokens

Scoped tokens restrict access to a specific subset of nodes. Share different node sets with different people.

Operations:

- **+ Create Token** — create a new scoped token, opens node assignment immediately
- **Assign nodes** — check/uncheck nodes; the token can only access those checked
- **Rename** — click the token name to edit
- ⎘ **Copy** — copy the token's subscription URL
- ▦ **QR Code** — show QR code for this token
- 🎲 **Rotate** — generate new key; old one invalidates
- ✎ **Edit nodes** — reassign which nodes this token can access
- ✕ **Delete** — remove the token

### Token Node Pool

Scoped tokens can only access stored nodes + env nodes. Upstream source nodes are excluded from scoped token filtering.

---

## Nodes

Node management card. All node operations happen here.

### Adding a Node

Paste a node URI (`vless://...`) into the input, press Enter or click **+ Add**. Auto-saves; status bar shows `Saving...` → `Saved`.

### Bulk Import

Click **Bulk Import** to open the import modal. Supports:

- Multi-line paste, one URI per line
- Pipe `|` or newline-separated
- Base64-encoded subscription content (auto-detected and decoded)

Click Import; duplicates are skipped automatically.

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
| `token-create` | INFO | Scoped token created |
| `token-update` | INFO | Scoped token modified |
| `token-rotate` | INFO | Token rotated |
| `token-delete` | INFO | Scoped token deleted |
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
