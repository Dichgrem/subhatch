# API Reference

## Public endpoints

| Method | Path       | Auth       | Description                         |
|--------|------------|------------|-------------------------------------|
| GET    | `/`        | —          | Web UI                              |
| GET    | `/sub`     | token      | Base64 subscription content         |

## Admin endpoints (session required)

Most `/api/*` endpoints require a valid session token. Exceptions: `/api/login` (creates session) and `/api/export/momo`, `/api/export/kernel`, `/api/export/windows`, `/api/export/android`, `/api/export/mihomo/{kernel,windows,android}` (also accept sub-token via `?token=`).

| Method | Path                | Description                          |
|--------|---------------------|--------------------------------------|
| POST   | `/api/login`        | Returns session token                |
| POST   | `/api/logout`       | Invalidates session                  |
| GET    | `/api/nodes`        | List env + stored nodes              |
| PUT    | `/api/nodes`        | Save stored nodes (replaces all)     |
| GET    | `/api/export/sing-box` | Export all nodes as sing-box JSON  |
| GET    | `/api/export/momo`     | Export full config.json for OpenWrt-momo |
| GET    | `/api/export/kernel`   | Export full config.json for HPC/desktop sing-box |
| GET    | `/api/export/windows`  | Export full config.json for Windows desktop sing-box |
| GET    | `/api/export/android`  | Export full config.json for Android (SFA) |
| GET    | `/api/export/mihomo/{kernel,windows,android}` | Export full YAML config for Mihomo |
| GET    | `/api/sub-url`      | Returns the primary subscription URL |
| PUT    | `/api/sub-token`    | Rotate the primary subscription token|
| GET    | `/api/sub-tokens`   | List all tokens (primary + scoped)   |
| POST   | `/api/sub-tokens`         | Create a token (local/pool/dedicated) |
| POST   | `/api/sub-tokens/rotate` | Rotate a token's value              |
| PUT    | `/api/sub-tokens`        | Update a token                      |
| DELETE | `/api/sub-tokens`        | Delete a token                      |
| GET    | `/api/audit-log`         | List audit log entries (500 max)   |
| DELETE | `/api/audit-log`         | Clear all audit log entries       |
| GET    | `/api/upload-token`      | View current upload token          |
| PUT    | `/api/upload-token`      | Rotate upload token                |
| GET    | `/api/upstream`          | List upstream subscription sources |
| POST   | `/api/upstream`          | Add upstream subscription source   |
| DELETE | `/api/upstream`          | Remove upstream source (`?id=`)    |
| POST   | `/api/upstream/sync`     | Sync upstream source(s)            |
| GET    | `/api/countries`          | Country summary with free/assigned counts and per-source counts |
| GET    | `/api/upstream/nodes`     | Paginated upstream node inventory (`source`, `country`, `q`, `status`, `protocol`, `page`, `pageSize`) |

## Token kinds

Sub-tokens live under `sub:tokens`; `kind` is optional and defaults to `nodes` for backwards compatibility:

- **`nodes`** (legacy) — explicit whitelist of local (`env` + stored) node URIs in `nodes`. Used by `/sub` and config exports; upstream nodes are never included.
- **`pool`** — relaxed daily group: `sources` (required array of upstream hashes), optional `country` (ISO alpha-2; omitted = all countries). Dynamically resolves matching upstream nodes, filters pseudo/unsupported/unknown-country nodes and excludes nodes reserved by dedicated tokens.
- **`dedicated`** — exclusive single upstream node: `sourceHash`, `nodeName`, `country` plus admin-only `owner` and `remark`. Only one active dedicated token may own a given `(sourceHash, nodeName)`, and one owner may have only one active dedicated token; conflicts return `409`. Rotating preserves the assignment; deleting releases the node.

All kinds may store optional `owner` / `remark` as admin-only metadata; they are never written into exported YAML. Each token also returns `resolvedCount` in list/create/update/rotate responses.

The **primary** token (set via `SUB_TOKEN` env var, `sub:token` KV key, or rotated via `/api/sub-token`) grants access to all local nodes for `/sub` and all local + non-reserved upstream nodes for full config exports.

## Upload endpoint (token auth)

`POST /api/upload` pushes node URIs into the stored node pool. It uses its own token (`UPLOAD_TOKEN` env var), independent from session or sub-token auth.

**Auth:** `?token=<upload_token>` query param. If `UPLOAD_TOKEN` is not configured, returns `403 Upload not enabled`.

**Request:** `{ "nodes": ["vless://...", "vmess://..."] }`

**Response:** `{ "ok": true, "added": 5, "dupes": 2 }`

**Behavior:**
- Only valid scheme URIs are accepted (same as `isValidNode`)
- Exact duplicates (already in store) are skipped and counted as `dupes`
- Nodes with the same `#fragment` name get a `-2` / `-3` suffix appended
- Uploads are recorded in the audit log as `upload`
- Invalid tokens are rate-limited (shares the global 10/15min counter)

## POST /api/sub-tokens

Create a token. `kind` defaults to `nodes`.

```json
// Legacy local node whitelist
{ "kind": "nodes", "name": "Friend A", "nodes": ["vless://abc@1.1.1.1:443#Tokyo"] }

// Daily pool group (multi-node, country optional)
{ "kind": "pool", "name": "Daily JP", "sources": ["<upstream-hash>"], "country": "JP", "owner": "Ops", "remark": "daily" }

// Exclusive single upstream node
{ "kind": "dedicated", "name": "Artist A", "owner": "Alice", "remark": "Codex", "sourceHash": "<upstream-hash>", "nodeName": "🇯🇵 Tokyo-01" }
```

Dedicated creation validates that the source and node exist, the node name is unique in the source, the country is known and the protocol is supported by Mihomo. Responses include `token`, the stored fields and `resolvedCount`.

## PUT /api/sub-tokens

Update a token's `name`, `owner`, `remark` and kind-specific fields: `nodes` for `nodes`, `sources`/`country` for `pool`. Dedicated node assignment cannot be changed in place; recreate the token to move it. `kind` cannot be changed. Responses include `resolvedCount`.

## POST /api/sub-tokens/rotate

Rotate any token — generates a new value while preserving its kind, assignment and metadata; token ordering is preserved.

```json
// Request
{ "token": "<48-char-hex>" }
// Response
{ "token": "<new-48-char-hex>", "name": "Friend A", "kind": "nodes", "nodes": ["vless://..."], "resolvedCount": 1 }
```

## DELETE /api/sub-tokens

Delete a token. Deleting a `dedicated` token releases its upstream node for future allocation/pool export.

```
DELETE /api/sub-tokens?token=<48-char-hex>
→ { "ok": true }
```

## GET /sub — Subscription endpoint

| Parameter | Description |
|-----------|-------------|
| `?token=` | Primary/public → local `env` + stored nodes only; legacy `nodes` token → its local whitelist; `dedicated` → the assigned upstream node; `pool` → matching upstream nodes from its `sources`/`country` |
| `?refresh=0` | For `dedicated`/`pool`, skip due upstream sync and use cached nodes |

- Primary/public `/sub` does **not** include upstream aggregate sources; use full config export or a `pool`/`dedicated` token for upstream nodes.
- `dedicated`/`pool` `/sub` requests trigger the normal 60s-throttled upstream sync (with sync lock) and exclude dedicated-reserved nodes.
- If no nodes match, `/sub` returns empty `200`; config exports return `503` instead.
- Invalid tokens return `401` and are rate-limited (shared with login brute-force: 10 attempts / 15 min per IP).
- Response headers: `Profile-Update-Interval: 24`, `Cache-Control: no-store`, optional `X-Upstream-Warning`; body is Base64-encoded, one URI per line.

## Rate limiting

- `POST /api/login`: 10 wrong attempts / 15 min per IP
- `GET /sub`: invalid tokens count toward the same 10-attempt / 15 min per IP limit
- `GET /api/export/momo`, `GET /api/export/kernel`, `GET /api/export/windows`, `GET /api/export/android`, `GET /api/export/mihomo/*`: invalid `?token=` also shares the same counter
- `POST /api/upload`: invalid `?token=` shares the same counter; valid upload clears it
- After 10 failures, returns `429 Too many requests`
- Only login or valid upload/export access clears the counter
- All rate-limits share the same global counter per IP

## GET /api/export/sing-box

Exports all configured nodes as a sing-box-compatible outbounds JSON array. Requires admin session.

**Response:**
```json
{
  "ok": true,
  "count": 3,
  "outbounds": [
    {
      "type": "vless",
      "tag": "Tokyo-01",
      "server": "1.2.3.4",
      "server_port": 443,
      "uuid": "...",
      "flow": "xtls-rprx-vision",
      "tls": {
        "enabled": true,
        "server_name": "s0.awsstatic.com",
        "utls": { "enabled": true, "fingerprint": "firefox" },
        "reality": {
          "enabled": true,
          "public_key": "...",
          "short_id": "..."
        }
      }
    }
  ],
  "errors": []
}
```

Supported URL schemes (auto-detected from node URI):

| Scheme       | sing-box `type` | Notes |
|-------------|-----------------|-------|
| `vless://`  | `vless`         | Reality/TLS, ws/grpc/h2/tcp transport |
| `vmess://`  | `vmess`         | Base64 JSON decoding, ws/grpc/h2 transport |
| `trojan://` | `trojan`        | ws/grpc transport, multiplex |
| `ss://`     | `shadowsocks`   | SIP002 + legacy format |
| `hysteria2://` / `hy2://` | `hysteria2` | TLS insecure toggle |
| `tuic://`   | `tuic`          | ALPN, congestion_control |
| `anytls://` | `anytls`        | Reality with utls fingerprint |
| `naive://`  | `naive`         | HTTP/3 proxy |

The returned JSON can be directly merged into a sing-box client config:

```json
{
  "outbounds": [ <paste the outbounds array here> ]
}
```

## GET /api/export/momo

Returns a complete sing-box `config.json` compatible with [luci-app-momo](https://github.com/CHN-beta/OpenWrt-momo) on OpenWrt. The config can be used directly as a subscription URL in momo's "Subscription" profile mode, or downloaded and placed in the "File" profile.

**Auth:** Two modes supported:
1. Session token (`Authorization: Bearer <token>`) — for Web UI download
2. Sub-token (`?token=<sub_token>`) — for momo's curl subscription (also supports scoped tokens)

**Momo subscription URL:**
```
https://your-domain.com/api/export/momo?token=<your_sub_token>
```
If you use scoped tokens, replace `<your_sub_token>` with a scoped token to filter nodes. Add `&preset=ipv4plus_realip` for dual-stack with real DNS, or `&preset=ipv4plus_fakeip` for dual-stack with FakeIP.

### Query parameters

| Param          | Default              | Description                                |
|---------------|----------------------|--------------------------------------------|
| `preset`      | `ipv4only_realip`    | Preset (see below) |
| `selectorTag` | `GLOBAL`             | Selector outbound tag name                 |
| `redirectPort`| 7890                 | Redirect inbound port                      |
| `tproxyPort`  | 7891                 | TPROXY inbound port                        |
| `dnsPort`     | 1053                 | DNS inbound port                           |
| `tunAddress`  | `172.31.0.1/30`      | TUN interface IPv4 address                 |
| `tunAddress6` | —                    | TUN interface IPv6 address (auto for dual-stack) |
| `dnsStrategy` | preset-dependent     | DNS strategy (`ipv4_only` / `prefer_ipv4`) |
| `listen`      | preset-dependent     | Inbound listen address (`0.0.0.0` / `::`)  |
| `fakeip`      | preset-dependent     | Override: `true`/`1` force FakeIP, `false`/`0` force real DNS |
| `clashPort`   | 9095                 | Clash API listen port                     |
| `clashSecret` | `""`                 | Clash API secret

### Presets

| Preset              | listen  | dnsStrategy    | FakeIP | TUN v6        |
|---------------------|---------|----------------|--------|---------------|
| `ipv4only_realip`   | `0.0.0.0` | `ipv4_only` | no     | no            |
| `ipv4only_fakeip`   | `0.0.0.0` | `ipv4_only` | yes    | no            |
| `ipv4plus_realip`   | `::`    | `prefer_ipv4`  | no     | yes           |
| `ipv4plus_fakeip`   | `::`    | `prefer_ipv4`  | yes    | yes           |

Aliases (for backward compatibility): `ipv4only` / `ipv4` / `single` → `ipv4only_realip`; `ipv4+6` / `dual` / `ipv6` → `ipv4plus_realip`.

### Response

The response is a raw sing-box config.json — no wrapper, ready for momo to use directly.

```json
{
  "log": { "disabled": false, "level": "info", "timestamp": true },
  "dns": { ... },
  "ntp": { ... },
  "inbounds": [ ... ],
  "outbounds": [ ... ],
  "route": { ... },
  "experimental": { ... }
}
```

The response includes:
- `log`: logging config (disabled: false, level: info, timestamp: true)
- `dns`: local UDP → ali DoH → Google DoH; FakeIP server + A/AAAA rules only if preset enables it (or `?fakeip=true` overrides)
- `ntp`: time sync (time.apple.com:123, 30m interval)
- `inbounds`: `dns-in` (direct:1053), `redirect-in` (redirect:7890), `tproxy-in` (tproxy:7891), `tun-in` (tun, momo device)
- `outbounds`: all converted nodes + a `selector` outbound containing all node tags + `direct` for bypass
- `route`: sniff → hijack-dns → private-ip → geosite-cn → resolve → (geoip-cn ∧ ¬geosite-geolocation-!cn) → final to selector

  FakeIP presets omit `resolve` and the geolocation guard and keep `geoip-cn → direct`.
- `experimental`: cache_file (fakeip persistence) + clash_api (Yacd-meta dashboard on port 9095)

---

## GET /api/export/kernel

Returns a complete sing-box `config.json` for the sing-box kernel on Linux desktop / HPC. Drop into `/etc/sing-box/config.json` or point `sing-box run -c` at it.

**Auth:** Same two modes as `/api/export/momo` (session token or sub-token).

**Kernel subscription URL:**
```
https://your-domain.com/api/export/kernel?token=<your_sub_token>
```

### Query parameters

| Param          | Default              | Description                                |
|---------------|----------------------|--------------------------------------------|
| `preset`      | `ipv4only_realip`    | Preset (see below) |
| `selectorTag` | `GLOBAL`             | Selector outbound tag name                 |
| `dnsPort`     | 1053                 | DNS inbound port                           |
| `tunAddress`  | `172.19.0.1/30`      | TUN interface IPv4 address                 |
| `tunAddress6` | —                    | TUN interface IPv6 address (auto for dual-stack) |
| `dnsStrategy` | preset-dependent     | DNS strategy (`ipv4_only` / `prefer_ipv4`) |
| `listen`      | preset-dependent     | Inbound listen address (`0.0.0.0` / `::`)  |
| `fakeip`      | preset-dependent     | Override: `true`/`1` force FakeIP, `false`/`0` force real DNS |
| `clashPort`   | 9191                 | Clash API listen port                     |
| `clashSecret` | `""`                 | Clash API secret                          |
| `tunName`     | `stun`               | TUN interface name

### Presets

Same 4 presets as momo: `ipv4only_realip`, `ipv4only_fakeip`, `ipv4plus_realip`, `ipv4plus_fakeip`.

### Response

```json
{
  "log": { "disabled": false, "level": "info", "timestamp": true },
  "dns": { ... },
  "inbounds": [ ... ],
  "outbounds": [ ... ],
  "route": { ... },
  "experimental": { ... }
}
```

The response includes:
- `log`: logging config (disabled: false, level: info, timestamp: true)
- `dns`: local UDP → ali DoH → Google DoH; FakeIP server + A/AAAA rules if preset enables it
- `inbounds`: `dns-in` (direct:1053), `tun-in` (tun, stun device, auto_route)
- `outbounds`: all converted nodes + a `selector` outbound containing all node tags + `direct` for bypass
- `route`: sniff → hijack-dns → private-ip → geosite-cn → resolve → (geoip-cn ∧ ¬geosite-geolocation-!cn) → final to selector; auto_detect_interface
- `experimental`: cache_file + clash_api (Yacd-meta dashboard on port 9191)

---

## GET /api/export/android

Returns a complete sing-box `config.json` for the official [sing-box for Android](https://github.com/SagerNet/sing-box-for-android) app (SFA). The TUN device is provided by Android VpnService, so `interface_name` is omitted and per-app proxy is controlled through `include_package` / `exclude_package`.

**Auth:** Same two modes as `/api/export/momo` (session token or sub-token).

**Android subscription URL:**
```
https://your-domain.com/api/export/android?token=<your_sub_token>
```

### Query parameters

Same as `/api/export/kernel`, plus:

| Param                | Default | Description                                                    |
|----------------------|---------|----------------------------------------------------------------|
| `includePackage`     | —       | Comma-separated Android package names to proxy                 |
| `excludePackage`     | —       | Comma-separated Android package names to bypass                |
| `overrideAndroidVpn` | `false` | `1`/`true` sets `route.override_android_vpn` (accept another VPN as upstream) |
| `clashPort`          | 9090    | Clash API listen port                                          |

### Presets

Same 4 presets as the other platforms: `ipv4only_realip`, `ipv4only_fakeip`, `ipv4plus_realip`, `ipv4plus_fakeip`.

### Response

Same shape as `/api/export/kernel`. The response includes:
- `log`, `dns`, `outbounds`, `http_clients`: same as `/api/export/windows`
- `inbounds`: `dns-in` (direct:1053), `tun-in` (tun, no `interface_name`, `auto_route` + `strict_route`)
- `route`: sniff → hijack-dns → private-ip → geosite-cn → resolve → (geoip-cn ∧ ¬geosite-geolocation-!cn) → final to selector; `auto_detect_interface`
- `experimental`: cache_file (`cache.db`) + clash_api (Yacd-meta dashboard on port 9090)

---


## GET /api/export/mihomo/{kernel,windows,android}

Returns a complete Mihomo (Clash.Meta) YAML configuration for the selected platform. Ready to use as a subscription URL or imported as a local profile in Clash Verge Rev / Mihomo Party / ClashMetaForAndroid / FlClash / mihomo kernel.

**Auth:** Same two modes as `/api/export/momo` (session token or sub-token).

**Subscription URL:**
```
https://your-domain.com/api/export/mihomo/windows?token=<your_sub_token>&preset=ipv4only_realip
```

### Query parameters

| Param          | Default                       | Description                                                |
|----------------|-------------------------------|------------------------------------------------------------|
| `preset`       | `ipv4only_realip`             | Preset (same 4 as other endpoints)                         |
| `selectorTag`  | `PROXY`                       | Selector group name (`GLOBAL` and built-in names fall back to `PROXY`) |
| `mixedPort`    | `7890`                        | Mixed HTTP/SOCKS listen port                               |
| `dnsPort`      | `1053`                        | DNS listen port                                            |
| `clashPort`    | `9191` (kernel) / `9090` (windows, android) | External controller port                     |
| `clashSecret`  | `""`                          | Controller `secret`                                        |
| `tunName`      | `stun`                        | TUN device name (windows / kernel; omitted on Android)     |
| `fakeip`       | preset-dependent              | Override: `true`/`1` force FakeIP, `false`/`0` force real DNS |
| `includePackage` | —                           | Android only: comma-separated package names to proxy       |
| `excludePackage` | —                           | Android only: comma-separated package names to bypass      |

### Presets

Same 4 presets as the other exports: `ipv4only_realip`, `ipv4only_fakeip`, `ipv4plus_realip`, `ipv4plus_fakeip`.

### Response

Raw YAML (`Content-Type: text/yaml; charset=utf-8`). The generated config includes:

- `mixed-port`, `bind-address: 127.0.0.1`, `allow-lan: false`, `mode: rule`, `ipv6: true` (TUN captures IPv6 even for `ipv4only`, preventing WebRTC IPv6 leaks)
- `external-controller`, `secret`, `external-ui` (Yacd-meta dashboard)
- `profile`: `store-selected` (+ `store-fake-ip` for FakeIP presets)
- `sniffer`: HTTP/TLS/QUIC with `force-dns-mapping` and `parse-pure-ip`
- `dns`: `redir-host` / `fake-ip`, AliDNS for CN domains, default DNS through the selector group (`#PROXY`), remote MRS rule providers via DIRECT
- `tun`: `auto-route`, `auto-detect-interface`, `strict-route`, `dns-hijack`, `inet6-address`; `device: stun` on windows/kernel, `include-package`/`exclude-package` on Android
- `proxies`: converted node URIs (VLESS / VMess / Trojan / Shadowsocks / Hysteria2 / TUIC / AnyTLS; Naive is skipped with an error). Dedicated tokens export one proxy renamed to `ARTIST-EXIT`
- `proxy-groups`: standard/pool exports use `PROXY` selector with all nodes + `DIRECT`; dedicated tokens use `PROXY` with only `ARTIST-EXIT` (no `DIRECT` option)
- `rules`: private IPv4/IPv6 CIDRs direct → explicit OpenAI/ChatGPT domains via `PROXY` → structural UDP guard `AND,((NETWORK,UDP),(NOT,((RULE-SET,geoip-cn)))),PROXY` → CN split rules → `MATCH,PROXY`
- `rule-providers`: `MetaCubeX/meta-rules-dat` MRS (`geosite-cn`, `geoip-cn`, and `geosite-geolocation-!cn` for realip presets)
- Response headers: `Cache-Control: no-store`, `Profile-Update-Interval: 24`, optional `X-Upstream-Warning`
- If the selected node list is empty (including an empty pool or a missing dedicated node), the endpoint returns `503` with an error instead of a `DIRECT`-only config

## Audit log

### GET /api/audit-log

Returns recent audit entries (newest first, max 500).

**Auth:** Session token required.

**Response:**
```json
{
  "log": [
    {
      "ts": 1700000000000,
      "action": "login",
      "level": "INFO",
      "ip": "1.2.3.4",
      "detail": ""
    }
  ]
}
```

### Recorded actions

| Action | Level | Detail | Trigger |
|--------|-------|--------|---------|
| `login` | INFO | — | Successful admin login |
| `login-failed` | WARN | — | Wrong password |
| `blocked` | WARN | endpoint name | Rate-limited (429) |
| `logout` | INFO | — | Session logout |
| `sub` | INFO | `N nodes` | Subscription accessed |
| `nodes-save` | INFO | `N nodes` | Nodes updated via UI |
| `token-create` | INFO | name or `kind:country:name` | Token created |
| `token-update` | INFO | token prefix | Token modified |
| `token-rotate` | INFO | token name / prefix | Token rotated |
| `token-delete` | INFO | token name/prefix | Token deleted |
| `export-momo` | INFO | `N nodes` | Momo config exported |
| `export-kernel` | INFO | `N nodes` | Kernel config exported |
| `export-windows` | INFO | `N nodes` | Windows config exported |
| `export-android` | INFO | `N nodes` | Android (SFA) config exported |
| `export-mihomo-kernel` | INFO | `N nodes` | Mihomo kernel YAML exported |
| `export-mihomo-windows` | INFO | `N nodes` | Mihomo Windows YAML exported |
| `export-mihomo-android` | INFO | `N nodes` | Mihomo Android YAML exported |
| `export-json` | INFO | `N outbounds` | Sing-box JSON exported |
| `upload` | INFO | added/dupes | Node uploaded via API |
| `upstream-add` | INFO | name/URL | Upstream source added |
| `upstream-sync` | INFO / ERROR | `N nodes` | Upstream sync completed (ERROR if any source failed) |
| `upstream-delete` | INFO | name/URL | Upstream source deleted |

### DELETE /api/audit-log

Clears all audit entries. Session auth required.

### Storage

Audit log is stored under the `audit:log` KV key as a JSON array. Entries are capped at 500 — oldest entries are dropped when the limit is exceeded. No TTL — entries persist until manually cleared or evicted by the cap.

---

## Upstream subscriptions

Imports external subscription URLs into subhatch. Upstream nodes are merged into primary/session exports (excluding dedicated-reserved nodes) and can be used by `pool`/`dedicated` tokens; legacy local `nodes` tokens still only see local nodes.

Supported subscription bodies: plain URI lists and standard/base64url base64-encoded URI lists. Clash/Mihomo YAML, sing-box JSON, Clash JSON, HTML pages and HTTP errors are detected and reported clearly in `lastFormat` / `lastErrorKind` / `lastError` without clearing the last-good cache. Pseudo nodes (remaining traffic/expiry/etc.) are filtered, duplicate URIs are deduped, protocol counts/unsupported protocols are recorded, and sync operations are serialized per process with a 60s per-source throttle.

### GET /api/upstream

List all upstream sources with sync metadata. Session auth.

**Response:**
```json
{
  "urls": [
    {
      "name": "Airport A", "url": "https://...", "hash": "a1b2",
      "lastSync": 1700000000000, "lastError": null, "lastErrorKind": null,
      "lastFormat": "base64-uri", "lastHttpStatus": 200,
      "nodeCount": 28, "protocols": { "vless": 28 },
      "unsupportedProtocols": {}, "mihomoSupported": 28,
      "filteredPseudo": 3, "duplicateCount": 0
    }
  ]
}
```

### POST /api/upstream

Add a new upstream source. Performs an initial sync on creation. Session auth.

**Request:** `{ "url": "https://...", "name": "My Source" }` (`name` optional)

**Response:** `{ "ok": true, "entry": { ... } }` (entry contains sync result)

### DELETE /api/upstream

Remove an upstream source and its cached nodes. Session auth.

**Query:** `?id=<index>` — index as returned in the urls array

**Response:** `{ "ok": true }`

### POST /api/upstream/sync

Pull and refresh node cache for one or all upstream sources. Session auth.

**Query:** `?id=<index>` to sync one, or omit to sync all

**Response (single):** `{ "ok": true, "count": 12 }`  
**Response (all):** `{ "results": [{ "name": "...", "ok": true, "count": 12 }, ...] }`

**Behavior:**
- Fetches the URL (http/https only, private literal IPs blocked), detects plain/base64/base64url URI lists and reports unsupported formats/HTTP errors
- Filters pseudo nodes, dedupes exact URIs, reports protocol counts and unsupported protocols
- Full replacement each sync (not append); success updates `lastSync`, failure keeps the last-good cache and sync metadata
- Admin add/delete/sync operations share the in-process sync lock with client-triggered syncs

### Refresh on export

Upstream sources are synced on `/api/export/*` requests (momo, kernel, windows, android, mihomo — freshness-first design), with a **60s minimum interval** between syncs of the same source to avoid duplicate concurrent fetches. Add `?refresh=0` to skip the sync entirely.

`GET /api/countries` returns country totals with `free`/`assigned` counts and per-source `bySource` counts plus `unknown`. `GET /api/upstream/nodes` returns inventory items (`sourceHash`, `sourceName`, `nodeName`, `country`, `protocol`, `mihomoSupported`, `duplicateName`, `eligible`, `reason`, `status`, `assignedTo`) with `source`, `country`, `q`, `status`, `protocol`, `page`, `pageSize` filters.

Pass `source=<hash>` to any full-config export endpoint (`/api/export/kernel|windows|android|momo` or `/api/export/mihomo/{kernel,windows,android}`) to export **only that upstream source's nodes**. `source` requires the primary token (or an admin session); a scoped token returns `403`. When `source` is present, that source is refreshed on **every** request (bypassing the 60s interval) unless `refresh=0` is given. On sync failure the previous cached nodes are served with an `X-Upstream-Warning` header.

If any source fails to sync, the response includes an `X-Upstream-Warning` header (e.g. `1/2 upstream sources failed to sync, serving cached nodes`) and previously cached nodes are served instead.

### Storage

Source list stored under `upstream:urls` KV key. Per-source node cache under `upstream:nodes:<hash>`.
