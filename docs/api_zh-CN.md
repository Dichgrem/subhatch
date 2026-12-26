# API 参考

## 公开接口

| 方法   | 路径        | 认证      | 说明               |
|--------|------------|-----------|--------------------|
| GET    | `/`        | —         | Web 管理界面        |
| GET    | `/sub`     | token     | Base64 订阅内容     |

## 管理接口（需会话）

大多数 `/api/*` 接口需要会话 Token。例外：`/api/login`（创建会话）、`/api/export/momo`、`/api/export/kernel`、`/api/export/windows`、`/api/export/android`、`/api/export/mihomo/{kernel,windows,android}`（也支持 `?token=` 查询参数认证）。

| 方法   | 路径                 | 说明                     |
|--------|----------------------|--------------------------|
| POST   | `/api/login`         | 返回会话 Token            |
| POST   | `/api/logout`        | 使会话失效                |
| GET    | `/api/nodes`         | 列出 env + 存储节点       |
| PUT    | `/api/nodes`         | 保存节点（全量替换）      |
| GET    | `/api/export/sing-box` | 导出所有节点为 sing-box JSON |
| GET    | `/api/export/momo`     | 导出 OpenWrt-momo 完整 config.json |
| GET    | `/api/export/kernel`   | 导出 HPC/桌面 sing-box 完整 config.json |
| GET    | `/api/export/windows`  | 导出 Windows 桌面 sing-box 完整 config.json |
| GET    | `/api/export/android`  | 导出 Android (SFA) 完整 config.json |
| GET    | `/api/export/mihomo/{kernel,windows,android}` | 导出 Mihomo 完整 YAML 配置 |
| GET    | `/api/sub-url`       | 返回主订阅地址            |
| PUT    | `/api/sub-token`     | 轮换主订阅 Token          |
| GET    | `/api/sub-tokens`    | 列出所有 Token（主+分）   |
| POST   | `/api/sub-tokens`         | 创建 Token（本地/pool/dedicated） |
| POST   | `/api/sub-tokens/rotate` | 轮换 Token 的值           |
| PUT    | `/api/sub-tokens`        | 更新 Token                |
| DELETE | `/api/sub-tokens`        | 删除 Token                |
| GET    | `/api/audit-log`         | 列出审计日志（最多 500 条） |
| DELETE | `/api/audit-log`         | 清空审计日志               |
| GET    | `/api/upload-token`      | 查看当前上传 Token         |
| PUT    | `/api/upload-token`      | 轮换上传 Token             |
| GET    | `/api/upstream`          | 列出上游订阅来源                     |
| POST   | `/api/upstream`          | 添加上游订阅来源                     |
| DELETE | `/api/upstream`          | 删除上游来源（`?id=`）               |
| POST   | `/api/upstream/sync`     | 同步上游来源                         |
| GET    | `/api/countries`          | 国家汇总（空闲/已分配及按来源统计） |
| GET    | `/api/upstream/nodes`     | 分页节点库存（`source`、`country`、`q`、`status`、`protocol`、`page`、`pageSize`） |

## Token 类型

分 Token 存储在 `sub:tokens` 下，`kind` 可省略，缺省按 `nodes` 处理以兼容旧数据：

- **`nodes`**（旧式本地白名单）— 使用 `nodes` 数组显式指定本地（env + stored）节点 URI；`/sub` 和配置导出都只使用这些本地节点，不包含上游。
- **`pool`**（日常分组）— `sources` 为必填的上游 hash 数组，`country` 可选（ISO alpha-2，省略表示全部国家）；动态解析匹配的上游节点，自动过滤伪节点、未识别国家、Mihomo 不支持协议的节点，并排除 dedicated 已占用节点。
- **`dedicated`**（独占单节点）— 绑定 `sourceHash`、`nodeName`、`country`，并带后台专用 `owner` / `remark`。同一 `(sourceHash, nodeName)` 只能有一个 active dedicated Token，同一 `owner` 也只能有一个 active dedicated Token，冲突返回 `409`。轮换保留分配；删除后释放节点。

所有类型都可保存可选的 `owner` / `remark`，仅后台可见，不会写入客户导出的 YAML。列表、创建、更新、轮换响应都会返回 `resolvedCount`。

**主 Token**（通过 `SUB_TOKEN` 环境变量、`sub:token` KV 键或 `/api/sub-token` 轮换设置）在 `/sub` 中只访问本地节点；在完整配置导出中可访问本地节点 + 未被 dedicated 占用的上游节点。

## POST /api/sub-tokens

创建 Token，`kind` 默认为 `nodes`。

```json
// 旧式本地节点白名单
{ "kind": "nodes", "name": "朋友 A", "nodes": ["vless://abc@1.1.1.1:443#Tokyo"] }

// 日常分组（多节点，国家可选）
{ "kind": "pool", "name": "日常日本", "sources": ["<上游hash>"], "country": "JP", "owner": "运营组", "remark": "日常使用" }

// 独占单节点
{ "kind": "dedicated", "name": "美术A", "owner": "小王", "remark": "Codex", "sourceHash": "<上游hash>", "nodeName": "🇯🇵 东京-01" }
```

dedicated 创建时会校验来源与节点存在、节点名在来源中唯一、国家可识别且协议受 Mihomo 支持。响应包含 `token`、存储字段及 `resolvedCount`。

## PUT /api/sub-tokens

更新 Token 的 `name`、`owner`、`remark` 及类型相关字段：`nodes` 类型更新 `nodes`；`pool` 类型更新 `sources` / `country`。dedicated 不能原地更换绑定节点（需重建 Token），`kind` 不可修改。响应包含 `resolvedCount`。

## POST /api/sub-tokens/rotate

轮换任意 Token 的值，保留类型、节点分配和元数据；列表顺序保持不变。

```json
// 请求
{ "token": "<48位十六进制>" }
// 响应
{ "token": "<新的48位十六进制>", "name": "朋友 A", "kind": "nodes", "nodes": ["vless://..."], "resolvedCount": 1 }
```

## DELETE /api/sub-tokens

删除 Token。删除 dedicated Token 会释放其占用的上游节点，后续可重新分配或进入 pool 导出。

```
DELETE /api/sub-tokens?token=<48位十六进制>
→ { "ok": true }
```

## 上传接口（Token 认证）

`POST /api/upload` 将节点 URI 推入存储。使用独立 Token（`UPLOAD_TOKEN` 环境变量），与会话/订阅 Token 无关。

**认证：** `?token=<upload_token>` 查询参数。未配置 `UPLOAD_TOKEN` 时返回 `403 Upload not enabled`。

**请求：** `{ "nodes": ["vless://...", "vmess://..."] }`

**返回：** `{ "ok": true, "added": 5, "dupes": 2 }`

**行为：**
- 仅接受合法 scheme 的 URI（与 `isValidNode` 一致）
- 精确重复（已在存储中）跳过并计入 `dupes`
- 同 `#名称` 节点的名称追加 `-2`/`-3` 后缀
- 上传操作记入审计日志，标记为 `upload`
- 无效 Token 受频率限制（共享全局 10次/15分钟 计数器）

## GET /sub — 订阅接口

| 参数 | 说明 |
|------|------|
| `?token=` | 主 Token/公开 → 仅本地 `env` + stored 节点；旧式 `nodes` → 本地白名单；`dedicated` → 绑定的单个上游节点；`pool` → 其 `sources`/`country` 匹配的上游节点 |
| `?refresh=0` | `dedicated` / `pool` 跳过到期同步，直接使用缓存 |

- 主 Token/公开 `/sub` **不包含上游聚合节点**；上游节点需通过完整配置导出或 `pool`/`dedicated` Token 使用。
- `dedicated` / `pool` 的 `/sub` 会触发正常的 60 秒节流上游同步（带同步锁），并排除 dedicated 占用节点。
- 无匹配节点时 `/sub` 返回空 `200`；配置导出返回 `503`。
- 无效 Token 返回 `401`，计入频率限制（与登录共享：每 IP 15 分钟 10 次）。
- 响应头：`Profile-Update-Interval: 24`、`Cache-Control: no-store`，可选 `X-Upstream-Warning`；响应体为 Base64 编码，每行一个 URI。

## 频率限制

- `POST /api/login`：每 IP 15 分钟内最多 10 次错误尝试
- `GET /sub`：无效 Token 计入同一限制
- `GET /api/export/momo`、`GET /api/export/kernel`、`GET /api/export/windows`、`GET /api/export/android`、`GET /api/export/mihomo/*`：无效 `?token=` 同样共享计数器
- `POST /api/upload`：无效 `?token=` 共享计数器；有效上传清除计数
- 超过限制返回 `429 Too many requests`
- 登录或有效上传/导出访问清除计数器
- 所有频率限制共享同一计数器（按 IP）

## GET /api/export/sing-box

将所有已配置的节点导出为 sing-box 兼容的出站 JSON 数组。需要管理员会话。

**响应：**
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

支持的 URL 协议（从节点 URI 自动检测）：

| 协议         | sing-box `type`  | 说明 |
|-------------|------------------|------|
| `vless://`  | `vless`          | Reality/TLS、ws/grpc/h2/tcp 传输 |
| `vmess://`  | `vmess`          | Base64 JSON 解码、ws/grpc/h2 传输 |
| `trojan://` | `trojan`         | ws/grpc 传输、multiplex |
| `ss://`     | `shadowsocks`    | SIP002 + 旧格式 |
| `hysteria2://` / `hy2://` | `hysteria2` | TLS 跳过验证开关 |
| `tuic://`   | `tuic`           | ALPN、congestion_control |
| `anytls://` | `anytls`         | Reality + utls 指纹 |
| `naive://`  | `naive`          | HTTP/3 代理 |

返回的 JSON 可直接合并到 sing-box 客户端配置：

```json
{
  "outbounds": [ <粘贴 outbounds 数组> ]
}
```

## GET /api/export/momo

返回完整的 sing-box `config.json`，兼容 OpenWrt 上的 [luci-app-momo](https://github.com/CHN-beta/OpenWrt-momo)。可直接用作 momo 的「订阅」或「文件」模式配置 URL。

**认证：** 支持两种方式：
1. 会话 Token（`Authorization: Bearer <token>`）—— Web UI 下载
2. 订阅 Token（`?token=<sub_token>`）—— momo 的 curl 订阅（也支持分 Token 过滤节点）

**Momo 订阅链接格式：**
```
https://your-domain.com/api/export/momo?token=<你的订阅token>
```
如果使用了分 Token，把 `<你的订阅token>` 换成分 Token 即可过滤节点。追加 `&preset=ipv4%2b6` 可启用双栈。

### 查询参数

| 参数          | 默认值           | 说明                                 |
|--------------|------------------|--------------------------------------|
| `preset`     | `ipv4only_realip` | 预设（见下表）                          |
| `selectorTag`| `GLOBAL`         | 选择器出站标签名                       |
| `redirectPort`| 7890            | Redirect 入站端口                      |
| `tproxyPort` | 7891             | TPROXY 入站端口                       |
| `dnsPort`    | 1053             | DNS 入站端口                          |
| `tunAddress` | `172.31.0.1/30`  | TUN 接口 IPv4 地址                    |
| `tunAddress6`| —                | TUN 接口 IPv6 地址（`ipv4+6` 预设自动） |
| `dnsStrategy`| 由预设决定          | DNS 策略（`ipv4_only` / `prefer_ipv4`） |
| `listen`     | 由预设决定          | 入站监听地址（`0.0.0.0` / `::`）       |
| `fakeip`     | 由预设决定          | 覆盖：`true`/`1` 强制 FakeIP，`false`/`0` 强制真实 DNS |
| `clashPort`  | 9095              | Clash API 监听端口                     |
| `clashSecret`| `""`              | Clash API 密钥

### 预设

| 预设              | listen  | dnsStrategy    | FakeIP | TUN v6        |
|-------------------|---------|----------------|--------|---------------|
| `ipv4only_realip` | `0.0.0.0` | `ipv4_only` | 否     | 否            |
| `ipv4only_fakeip` | `0.0.0.0` | `ipv4_only` | 是     | 否            |
| `ipv4plus_realip` | `::`    | `prefer_ipv4`  | 否     | 是            |
| `ipv4plus_fakeip` | `::`    | `prefer_ipv4`  | 是     | 是            |

别名（向后兼容）：`ipv4only` / `ipv4` / `single` → `ipv4only_realip`；`ipv4+6` / `dual` / `ipv6` → `ipv4plus_realip`。

### 响应结构

返回的是原始 sing-box config.json，无包装，momo 可直接使用。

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

配置包含：
- `log`：日志配置（disabled: false, level: info, timestamp: true）
- `dns`：按预设启用/禁用 FakeIP（本地 UDP → 阿里 DoH → Google DoH；FakeIP 预设额外添加 FakeIP 服务器和 A/AAAA 重写）
- `ntp`：时间同步（time.apple.com:123，每 30 分钟）
- `inbounds`：DNS 入站 + Redirect + TPROXY + TUN 入站
- `outbounds`：所有转换后的节点 + 一个 `selector`（含所有节点 + `direct`）
- `route`：嗅探 → 劫持 DNS → 私有 IP 直连 → geosite-cn → resolve →（geoip-cn ∧ ¬geosite-geolocation-!cn）→ 最终走选择器

  FakeIP 预设省略 `resolve` 和 geolocation 守卫，仍用 `geoip-cn → direct`。
- `experimental`：缓存文件（FakeIP 持久化）+ Clash API（基于 Yacd-meta 面板，端口 9095）

---

## GET /api/export/kernel

返回完整的 sing-box `config.json`，适用于 Linux 桌面 / HPC 上的 sing-box 内核。放到 `/etc/sing-box/config.json` 或作为 `sing-box run -c` 的目标文件。

**认证：** 与 `/api/export/momo` 相同（会话 Token 或订阅 Token）。

**Kernel 订阅链接格式：**
```
https://your-domain.com/api/export/kernel?token=<你的订阅token>
```

### 查询参数

| 参数          | 默认值               | 说明                                 |
|--------------|----------------------|--------------------------------------|
| `preset`     | `ipv4only_realip`    | 预设（同 momo 四种预设）              |
| `selectorTag`| `GLOBAL`             | 选择器出站标签名                       |
| `dnsPort`    | 1053                 | DNS 入站端口                          |
| `tunAddress` | `172.19.0.1/30`      | TUN 接口 IPv4 地址                    |
| `tunAddress6`| —                    | TUN 接口 IPv6 地址（双栈预设自动）     |
| `dnsStrategy`| 由预设决定            | DNS 策略                              |
| `listen`     | 由预设决定            | 入站监听地址                           |
| `fakeip`     | 由预设决定            | 覆盖：`true`/`1` 强制 FakeIP，`false`/`0` 强制真实 DNS |
| `clashPort`  | 9191                 | Clash API 监听端口                   |
| `clashSecret`| `""`                 | Clash API 密钥                       |
| `tunName`    | `stun`               | TUN 接口名称

### 预设

同 momo：`ipv4only_realip`、`ipv4only_fakeip`、`ipv4plus_realip`、`ipv4plus_fakeip`。

### 响应

与 momo 结构相同，差异如下：
- `dns`：加 `?fakeip=true` 可覆盖预设启用 FakeIP
- `inbounds`：无 redirect-in / tproxy-in；TUN 开启 auto_route
- `route`：启用 `auto_detect_interface`；无 NTP
- `experimental`：Clash API 端口 9191；缓存路径 `/var/lib/sing-box/cache.db`

---

## GET /api/export/android

返回官方 [sing-box for Android](https://github.com/SagerNet/sing-box-for-android) 应用（SFA）完整的 sing-box `config.json`。TUN 设备由 Android VpnService 提供，因此省略 `interface_name`，分应用代理通过 `include_package` / `exclude_package` 控制。

**认证：** 与 `/api/export/momo` 相同（会话 Token 或订阅 Token）。

**Android 订阅地址：**
```
https://你的域名/api/export/android?token=<你的订阅token>
```

### 查询参数

与 `/api/export/kernel` 相同，额外支持：

| 参数                 | 默认值  | 说明                                                       |
|----------------------|---------|------------------------------------------------------------|
| `includePackage`     | —       | 需要代理的 Android 包名，逗号分隔                          |
| `excludePackage`     | —       | 需要绕过的 Android 包名，逗号分隔                          |
| `overrideAndroidVpn` | `false` | `1`/`true` 设置 `route.override_android_vpn`（接受其它 VPN 作为上游）|
| `clashPort`          | 9090    | Clash API 监听端口                                         |

### 预设

与其它平台相同：`ipv4only_realip`、`ipv4only_fakeip`、`ipv4plus_realip`、`ipv4plus_fakeip`。

### 响应

结构与 `/api/export/kernel` 相同，差异如下：
- `log`、`dns`、`outbounds`、`http_clients`：与 Windows 相同
- `inbounds`：`dns-in`（direct:1053）、`tun-in`（tun，无 `interface_name`，`auto_route` + `strict_route`）
- `route`：sniff → hijack-dns → 私有 IP → geosite-cn → resolve →（geoip-cn ∧ ¬geosite-geolocation-!cn）→ final selector；启用 `auto_detect_interface`
- `experimental`：cache_file（`cache.db`）+ clash_api（Yacd-meta 面板，端口 9090）

---


## GET /api/export/mihomo/{kernel,windows,android}

返回对应平台完整的 Mihomo (Clash.Meta) YAML 配置。可直接作为订阅 URL 使用，也可下载后导入 Clash Verge Rev / Mihomo Party / ClashMetaForAndroid / FlClash / mihomo 内核。

**认证：** 与 `/api/export/momo` 相同（会话 Token 或子 Token `?token=`）。

**订阅 URL 示例：**
```
https://your-domain.com/api/export/mihomo/windows?token=<your_sub_token>&preset=ipv4only_realip
```

### 查询参数

| 参数 | 默认值 | 说明 |
|------|--------|------|
| `preset` | `ipv4only_realip` | 预设（与其他导出一致共 4 种） |
| `selectorTag` | `PROXY` | 策略组名称（`GLOBAL` 等内置名会回退为 `PROXY`） |
| `mixedPort` | `7890` | mixed HTTP/SOCKS 监听端口 |
| `dnsPort` | `1053` | DNS 监听端口 |
| `clashPort` | `9191`（kernel）/ `9090`（windows、android） | Controller 端口 |
| `clashSecret` | `""` | Controller `secret` |
| `tunName` | `stun` | TUN 网卡名（windows / kernel；Android 不使用） |
| `fakeip` | 随 preset | 覆盖开关：`true`/`1` 强制 FakeIP，`false`/`0` 强制 real DNS |
| `includePackage` | — | Android 专用：逗号分隔的代理包名 |
| `excludePackage` | — | Android 专用：逗号分隔的排除包名 |

### 预设

与其他导出一致：`ipv4only_realip`、`ipv4only_fakeip`、`ipv4plus_realip`、`ipv4plus_fakeip`。

### 响应

原始 YAML 文本（`Content-Type: text/yaml; charset=utf-8`），包含：

- `mixed-port`、`bind-address: 127.0.0.1`、`allow-lan: false`、`mode: rule`、`ipv6: true`（即使 `ipv4only` 也由 TUN 接管 IPv6，防止 WebRTC IPv6 绕过）
- `external-controller`、`secret`、`external-ui`（Yacd-meta 面板）
- `profile`：`store-selected`（FakeIP 预设额外开启 `store-fake-ip`）
- `sniffer`：HTTP/TLS/QUIC，开启 `force-dns-mapping` 与 `parse-pure-ip`
- `dns`：`redir-host` / `fake-ip`，国内域名走 AliDNS，默认 DNS 走策略组（`#PROXY`），规则集经 DIRECT 下载
- `tun`：`auto-route`、`auto-detect-interface`、`strict-route`、`dns-hijack`、`inet6-address`；windows/kernel 使用 `device: stun`，Android 支持 `include-package` / `exclude-package`
- `proxies`：节点 URI 转换（VLESS / VMess / Trojan / Shadowsocks / Hysteria2 / TUIC / AnyTLS；Naive 会跳过并记入错误）。dedicated Token 只导出一个节点并改名为 `ARTIST-EXIT`
- `proxy-groups`：普通/pool 导出使用 `PROXY` selector 包含所有节点与 `DIRECT`；dedicated Token 的 `PROXY` 只包含 `ARTIST-EXIT`（没有 `DIRECT` 选项）
- `rules`：私网 IPv4/IPv6 直连 → OpenAI/ChatGPT 域名显式走 `PROXY` → 结构性 UDP 兜底 `AND,((NETWORK,UDP),(NOT,((RULE-SET,geoip-cn)))),PROXY` → CN 分流规则 → `MATCH,PROXY`
- `rule-providers`：`MetaCubeX/meta-rules-dat` 的 MRS（`geosite-cn`、`geoip-cn`，realip 额外包含 `geosite-geolocation-!cn`）
- 响应头：`Cache-Control: no-store`、`Profile-Update-Interval: 24`，可选 `X-Upstream-Warning`
- 选中节点数为 0（空 pool 或 dedicated 节点缺失）时返回 `503` 错误，不再生成仅含 `DIRECT` 的配置

## 审计日志

### GET /api/audit-log

返回最近的审计记录（最新在前，最多 500 条）。

**认证：** 需要会话 Token。

**响应：**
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

### 记录的操作

| 操作 | 级别 | 详情 | 触发时机 |
|------|------|------|----------|
| `login` | INFO | — | 登录成功 |
| `login-failed` | WARN | — | 密码错误 |
| `blocked` | WARN | 端点名 | 触发频率限制 (429) |
| `logout` | INFO | — | 登出 |
| `sub` | INFO | `N nodes` | 订阅被访问 |
| `nodes-save` | INFO | `N nodes` | 通过 UI 更新节点 |
| `token-create` | INFO | 名称或 `kind:country:name` | 创建 Token |
| `token-update` | INFO | Token 前缀 | 修改 Token |
| `token-rotate` | INFO | Token 名称/前缀 | 轮换 Token |
| `token-delete` | INFO | Token 名称/前缀 | 删除 Token |
| `export-momo` | INFO | `N nodes` | 导出 Momo 配置 |
| `export-kernel` | INFO | `N nodes` | 导出 Kernel 配置 |
| `export-windows` | INFO | `N nodes` | 导出 Windows 配置 |
| `export-android` | INFO | `N nodes` | 导出 Android (SFA) 配置 |
| `export-mihomo-kernel` | INFO | `N nodes` | 导出 Mihomo kernel YAML |
| `export-mihomo-windows` | INFO | `N nodes` | 导出 Mihomo Windows YAML |
| `export-mihomo-android` | INFO | `N nodes` | 导出 Mihomo Android YAML |
| `export-json` | INFO | `N outbounds` | 导出 sing-box JSON |
| `upload` | INFO | added/dupes | 通过 API 上传节点 |
| `upstream-add` | INFO | 名称/URL | 添加上游来源 |
| `upstream-sync` | INFO / ERROR | `N nodes` | 上游同步完成（有来源失败时为 ERROR） |
| `upstream-delete` | INFO | 名称/URL | 删除上游来源 |

### DELETE /api/audit-log

清空所有审计记录。需要会话认证。

### 存储

审计日志存储在 `audit:log` KV 键下，为 JSON 数组。最多 500 条，超过时最旧的被移除。无 TTL，记录持久保存直至手动清除或被上限自动淘汰。

---

## 上游订阅

将外部订阅 URL 导入 subhatch。上游节点会合并到主 Token/会话导出中（排除 dedicated 占用节点），并可供 `pool`/`dedicated` Token 使用；旧式本地 `nodes` Token 仍只看到本地节点。

支持的订阅内容：明文 URI 列表、标准/base64url base64 编码的 URI 列表。Clash/Mihomo YAML、sing-box JSON、Clash JSON、HTML 页面和 HTTP 错误会被识别并写入 `lastFormat` / `lastErrorKind` / `lastError`，不会清空上次成功缓存。伪节点（剩余流量/到期等）会被过滤，重复 URI 去重，同步时记录协议统计和不支持协议；同一进程内的同步任务串行执行，同一来源有 60 秒最小同步间隔。

### GET /api/upstream

列出所有上游来源及同步元数据。需会话认证。

**返回：**
```json
{
  "urls": [
    {
      "name": "机场A", "url": "https://...", "hash": "a1b2",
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

添加新上游来源。创建时自动执行一次同步。需会话认证。

**请求：** `{ "url": "https://...", "name": "我的来源" }`（`name` 可选）

**返回：** `{ "ok": true, "entry": { ... } }`

### DELETE /api/upstream

删除上游来源及其缓存的节点。需会话认证。

**查询参数：** `?id=<索引>` — 索引为 urls 数组中的位置

**返回：** `{ "ok": true }`

### POST /api/upstream/sync

拉取并刷新一个或所有上游来源的节点缓存。需会话认证。

**查询参数：** `?id=<索引>` 同步单个，省略同步全部

**返回（单个）：** `{ "ok": true, "count": 12 }`  
**返回（全部）：** `{ "results": [{ "name": "...", "ok": true, "count": 12 }, ...] }`

**行为：**
- 拉取 URL（仅 http/https，拦截字面量私网 IP），识别明文/base64/base64url URI 列表，并对不支持的格式/HTTP 错误给出明确原因
- 过滤伪节点、去除重复 URI、记录协议统计和不支持协议
- 每次同步全量替换，非追加；成功更新 `lastSync`，失败保留上次成功缓存和错误元数据
- 添加/删除/手动同步也走与客户端触发的同步相同的进程内同步锁

### 导出时刷新

`/api/export/*` 请求时默认同步上游来源（momo、kernel、windows、android、mihomo，新鲜度优先设计），同一来源**60 秒最小同步间隔**（防止并发请求重复拉取）。加 `?refresh=0` 可完全跳过同步。

`GET /api/countries` 返回国家总数、空闲/已分配数量、按来源 `bySource` 统计和 `unknown`。`GET /api/upstream/nodes` 返回节点库存项（`sourceHash`、`sourceName`、`nodeName`、`country`、`protocol`、`mihomoSupported`、`duplicateName`、`eligible`、`reason`、`status`、`assignedTo`），支持 `source`、`country`、`q`、`status`、`protocol`、`page`、`pageSize` 过滤。

完整配置导出端点（`/api/export/kernel|windows|android|momo` 及 `/api/export/mihomo/{kernel,windows,android}`）支持 `source=<hash>` 参数，只导出指定上游来源的节点。`source` 仅允许主 Token（或管理员会话）使用，scoped token 会返回 `403`。带 `source` 时每次请求都会刷新该来源（不受 60 秒间隔限制），除非显式传入 `refresh=0`；同步失败时返回上次缓存节点并带 `X-Upstream-Warning` 头。

若有来源同步失败，响应会带 `X-Upstream-Warning` 响应头（如 `1/2 upstream sources failed to sync, serving cached nodes`），并降级返回缓存的节点。

### 存储

来源列表存储在 `upstream:urls` KV 键下。每个来源的节点缓存存储在 `upstream:nodes:<hash>`。
