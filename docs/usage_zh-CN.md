# 使用指南

## 登录

首次打开 Web 界面看到管理员登录页面。输入 `ADMIN_PASSWORD` 环境变量设置的密码登录。登录成功后获得 2 小时有效期的会话 Token，存储在浏览器 localStorage 中。关闭浏览器后再次打开会自动恢复会话。

同 IP 密码错误超过 10 次后限流 15 分钟，返回 429。

顶栏右侧的 **Logout** 图标按钮用于结束当前会话。

---

## 界面总览

登录后采用控制台风格布局：顶部为快捷操作，下方是单一矩形面板，内含顶部标签条（窄屏下可横向滑动）与当前面板内容。

| 区域 | 说明 |
|------|------|
| 顶栏 | 品牌 + 版本，以及图标操作：语言（CN/EN）、主题、隐藏、退出、GitHub |
| 标签栏 | 订阅 · 客户端 · 节点 · Token · 上游 · 上传 · 日志 —— 当前项高亮显示 |
| 订阅 | 订阅链接、轮换 / 复制 / 二维码 |
| 配置 | Mihomo YAML / sing-box JSON 完整配置导出（Windows / Android / Linux / OpenWrt-momo；Mihomo：Windows / Android / Linux） |
| 节点 | 本地节点增删改查 + 导出 JSON（导航栏带数量徽标） |
| 分组 | Token 管理：本地分 Token、日常 `pool`、独占 `dedicated`（导航栏带数量徽标） |
| 聚合 | 上游订阅来源、国家分组、节点库存与分配 |
| 接收 | 节点推送 API 地址和 Token |
| 日志 | 操作审计记录 |

**配置** 标签页的可搜索分组选择器可选择「全部」（本地节点 + 未被独占占用的上游节点）、某个 Token 分组（本地/日常 pool/独占 dedicated），或某个聚合机场；选择机场时只导出该机场的节点，且客户端每次刷新该 URL 都会真正同步该上游（加 `&refresh=0` 可跳过同步使用缓存）。配置链接只能在这里导出，分组列表中不再提供配置链接按钮。

标签使用 hash 路由（`#subscription`、`#client`、`#nodes`、`#tokens`、`#upstream`、`#upload`、`#log`），刷新或分享链接会直接打开对应面板；标签栏获得焦点时可用方向键切换。

首次访问时主题跟随系统明暗偏好；顶栏开关可手动覆盖并记住选择。

---

## 界面语言

Web 界面支持 English 与 中文。点击顶栏（或登录卡片）的 **CN / EN** 按钮切换，选择保存在 `localStorage` 的 `sub_lang` 中。

首次访问默认中文界面。错误消息、API 响应与审计日志内容保持英文。

---

## Subscription URL

登录后第一张卡片，显示主订阅地址。

### 订阅链接

格式：`https://你的域名/sub?token=<32位随机hex>`

操作按钮：

- 🎲 **轮换** — 生成新 Token，旧 Token 立即失效。所有客户端需更新订阅地址
- ⎘ **复制** — 复制订阅地址到剪贴板
- ▦ **二维码** — 弹出二维码，手机扫码导入

此订阅链接只包含本地节点（env + stored），不包含聚合来源。可填入 FlClash / Clash Verge Rev / Clash Meta 等客户端；上游/独占/日常分组请使用「配置」页导出链接。

### Hide 截图模式

顶栏 **Hide** 图标按钮将节点名称、订阅链接、配置链接等敏感信息替换为 `•••••••` 或 `Hidden for screenshot` 遮罩，方便截图分享时不暴露隐私。

---

## OpenWrt-momo

打开 **Client** 标签并在平台下拉中选择 **OpenWrt-momo**。用于生成 OpenWrt 路由器上 luci-app-momo 的完整 sing-box config.json。

### 预设选择

下拉菜单 4 个选项：

| 预设 | IPv6 | DNS | TUN 接口 |
|------|------|-----|----------|
| `IPv4 + RealIP` | 无 | 真实 DNS | `momo` |
| `IPv4 + FakeIP` | 无 | FakeIP（198.18.0.0/15） | `momo` |
| `IPv4+6 + RealIP` | 有 | 真实 DNS | `momo` |
| `IPv4+6 + FakeIP` | 有 | FakeIP + v6 range | `momo` |

### 使用方法

1. 选择预设
2. 点 ⎘ 复制链接
3. 粘贴到 momo 的「订阅」或「文件」配置中

momo 每次请求该地址时会自动同步上游来源（存在上游来源时），同一来源 60 秒最小间隔去重；可加 `?refresh=0` 跳过。同步失败的来源降级返回缓存节点，并带 `X-Upstream-Warning` 响应头。

链接格式：

```
https://你的域名/api/export/momo?token=<sub_token>&preset=ipv4only_realip
```

### 生成的配置包含

- `log`：日志（info 级别，带时间戳）
- `dns`：真实 DNS（local UDP → 阿里 DoH → Google DoH）；FakeIP 预设时追加 FakeIP 服务器和 A/AAAA 重写
- `ntp`：时间同步（time.apple.com）
- `inbounds`：dns-in（1053）、redirect-in（7890）、tproxy-in（7891）、tun-in（momo 接口）
- `outbounds`：所有节点 + GLOBAL selector + direct
- `route`：嗅探 → 劫持 DNS → 私有 IP 直连 → geosite-cn → resolve →（geoip-cn ∧ ¬geosite-geolocation-!cn）→ selector

  FakeIP 预设省略 `resolve` 和 geolocation 守卫，仍用 `geoip-cn → direct`：目标是假 IP，解析没有意义。
- `experimental`：cache_file + clash_api（Yacd-meta 面板，端口 9095）

---

## Linux（sing-box 内核）

打开 **Client** 标签，核心下拉选择 **sing-box**，再在平台下拉中选择 **Linux**。用于 Linux 桌面 / HPC 上的 sing-box 内核（`/etc/sing-box/config.json`）。

同样 4 种预设，与 Momo 的区别：

| 特性 | Momo | Kernel |
|------|------|--------|
| redirect-in | 有 | 无 |
| tproxy-in | 有 | 无 |
| TUN auto_route | 否 | 是 |
| TUN 接口名 | `momo` | `stun` |
| TUN IPv4 | 172.31.0.1/30 | 172.19.0.1/30 |
| NTP | 有 | 无 |
| auto_detect_interface | 否 | 是 |
| Clash API 端口 | 9095 | 9191 |

链接格式：

```
https://你的域名/api/export/kernel?token=<sub_token>&preset=ipv4only_realip
```

---

## Windows

打开 **Client** 标签，核心下拉选择 **sing-box**，再在平台下拉中选择 **Windows**。用于生成 Windows 桌面上 sing-box 的完整 `config.json`。

同样 4 种预设。与 Kernel 的区别：`strict_route: true`、Clash API 端口 9090、相对路径 `cache.db`。

链接格式：

```
https://你的域名/api/export/windows?token=<sub_token>&preset=ipv4only_realip
```

---

## Android（sing-box）

打开 **Client** 标签，核心下拉选择 **sing-box**，再在平台下拉中选择 **Android**。用于生成官方 [sing-box for Android](https://github.com/SagerNet/sing-box-for-android) 应用的完整 `config.json`。

同样 4 种预设。与 Windows 的主要区别：

| 特性 | Windows | Android |
|------|---------|---------------|
| TUN 接口名 | `stun` | 省略（由 Android VpnService 托管）|
| 分应用代理 | — | `include_package` / `exclude_package` |
| Clash API 端口 | 9090 | 9090 |

链接格式：

```
https://你的域名/api/export/android?token=<sub_token>&preset=ipv4only_realip
```

### 额外查询参数

| 参数 | 说明 |
|------|------|
| `includePackage` | 需要代理的包名，逗号分隔（如 `com.android.chrome,com.termux`）|
| `excludePackage` | 需要绕过的包名，逗号分隔 |
| `overrideAndroidVpn` | `1` 表示接受其它 VPN 作为上游（`route.override_android_vpn`）|

分应用代理也可在 SFA 自身的「Overrides」设置中覆盖。

### 生成的配置包含

- `log`、`dns`、`outbounds`、`http_clients`：与 Windows 相同
- `inbounds`：dns-in（1053）、tun-in（VpnService，`auto_route` + `strict_route`）
- `route`：嗅探 → 劫持 DNS → 私有 IP 直连 → geosite-cn → resolve →（geoip-cn ∧ ¬geosite-geolocation-!cn）→ selector
- `experimental`：cache_file（`cache.db`）+ clash_api（Yacd-meta 面板，端口 9090）

---


## Mihomo (YAML)

打开 **Client** 标签，先在核心下拉中选择 **Mihomo**，再选择 Windows（桌面）、Android（CMFA/FlClash）或 Linux（内核）。Mihomo 导出为 YAML 配置，可直接用于 Mihomo 客户端或内核。

预设与其他平台一致，共 4 种（`IPv4 + RealIP` / `IPv4 + FakeIP` / `IPv4+6 + RealIP` / `IPv4+6 + FakeIP`）。

URL 格式：

```
https://your-domain.com/api/export/mihomo/windows?token=<sub_token>&preset=ipv4only_realip
```

生成的配置包含：

- DNS（`redir-host` / `fake-ip`）、TUN（IPv4 + IPv6 接管）、`force-dns-mapping` / `parse-pure-ip` 嗅探
- 远程 MRS 规则集（`geosite-cn`、`geoip-cn`，realip 额外包含 `geosite-geolocation-!cn`）
- `openai.com`、`chatgpt.com`、`oaistatic.com`、`oaiusercontent.com` 等相关域名显式走 `PROXY`
- 域名直连规则之前的结构性 UDP 防泄露兜底（非国内 IP 的 UDP 统一走策略组）
- 普通/日常分组导出：`PROXY` selector 包含所有节点与 `DIRECT`（Mihomo 内置保留 `GLOBAL`）
- 独占 Token 导出：仅包含绑定的单个节点，代理名固定为 `ARTIST-EXIT`，selector 只有该节点、没有 `DIRECT` 选项，避免客户端切换到其他 IP
- 响应头包含 `Profile-Update-Interval: 24`、`Cache-Control: no-store`；无可用节点时返回 `503`，不会生成仅含 `DIRECT` 的配置

## Node Upload

打开 **Upload** 标签。显示通过 API 推送节点的地址和 Token。

### 获取 Token

上传功能由 `UPLOAD_TOKEN` 环境变量控制。未设置时显示"—（UPLOAD_TOKEN not set）"，上传 API 返回 403。

已设置时显示完整 URL，包含 Token：

```
POST https://你的域名/api/upload?token=<upload_token>
```

- 🎲 **轮换** — 生成新上传 Token，旧 Token 立即失效
- ⎘ **复制** — 复制上传地址

### 上传格式

```bash
curl -X POST "https://你的域名/api/upload?token=<upload_token>" \
  -H "Content-Type: application/json" \
  -d '{"nodes":["vless://uuid@server:port?params#Name"]}'
```

返回：`{"ok": true, "added": 3, "dupes": 1}`

### 上传规则

- 仅接受合法 scheme 的节点 URI
- 已在存储中的节点视为重复，计入 `dupes`
- 相同 `#名称` 自动追加 `-2`、`-3` 后缀
- 每次上传写入审计日志，标为 `upload`
- Token 独立于会话和订阅，仅能上传不能查看

---

## Upstream Sources

打开 **Upstream** 标签。将外部订阅 URL 作为上游来源导入。

### 为什么要用

将外部机场作为聚合来源导入。节点可按国家识别、在节点库存中查看分配，并供日常 `pool` Token、独占 `dedicated` Token 或主 Token 完整配置导出使用。上游节点不会进入订阅页的主 `/sub` 本地订阅链接。

### 添加来源

点击 **+ Add**：

1. 输入订阅 URL（如 `https://airport.com/sub?token=xxx`）
2. 输入名称（可选，不填会从 URL 中提取）
3. 首次添加时自动同步一次

支持明文 URI 列表和 base64/base64url URI 列表。Clash/Mihomo YAML、sing-box JSON、HTML 页面和 HTTP 错误会被识别并给出明确报错，不进行解析。节点名无法识别国家的节点会标为「未识别」，不能分配给独占/指定国家 Token。

### 管理来源

每个来源显示：名称、URL、上次同步时间、节点数、识别格式、Mihomo 支持数、协议分布、不支持协议统计与错误状态。同步失败时保留上次成功缓存的节点。

| 按钮 | 作用 |
|------|------|
| **Sync** | 同步单个来源。成功：更新节点缓存；失败：保留上次缓存 |
| **Sync All** | 同步全部来源 |
| ✕ | 删除来源及其缓存节点 |

来源列表下方为 **节点库存与分配**：

- 可按来源、国家、空闲/已分配状态筛选，或搜索节点/来源/用户
- 国家标签显示空闲/总数（以及「未识别」数量）
- 每个节点显示国家、来源、协议、是否可分配/原因及分配状态
- 点击 **分配** 可直接创建预填该节点的独占 Token

### 同步行为

- 每次同步**全量替换**，不是追加；会过滤伪节点（剩余流量/到期时间等）、精确 URI 去重并记录协议统计
- 失败时保留上一次成功缓存和错误元数据；后续导出继续使用缓存并带 `X-Upstream-Warning`
- 同步任务在进程内串行执行（同步锁），同一来源 60 秒最小间隔；管理端添加/删除/同步也走同一同步锁
- 同步结果写入审计日志（`upstream-sync`），级别：成功 → INFO，失败 → ERROR
- 配置导出及 dedicated/pool 的 `/sub` 默认同步到期上游（60 秒节流；加 `?refresh=0` 跳过）
- 在配置分组选择器中选中某个机场会带 `&source=<hash>`：该来源每次客户端刷新都会同步（不受 60 秒限制），且只导出该机场的节点

---

## 分组 / Access Tokens

在 **分组** 标签管理订阅访问 Token。Token 分三种类型：

- **本地（`nodes`）** — 旧式本地节点白名单（env/stored 节点 URI）
- **日常（`pool`）** — 按选中的上游来源和可选国家动态聚合，多节点、可多人共用；自动排除 dedicated 占用的节点
- **独占（`dedicated`）** — 每个 Token 只绑定一个上游节点，带后台专用 `owner`/`remark`；节点和用户均互斥（冲突返回 409），同一用户只能有一个 active 独占 Token

三种类型都支持 `owner` / `remark`，仅后台可见，不会写入导出的 YAML。

### 主 Token

由 `SUB_TOKEN` 初始化，可在 UI 轮换。`/sub` 中只包含本地节点；完整配置导出中包含本地节点 + 未被独占占用的上游节点。轮换后旧 Token 立即失效。

### 创建与管理分组

点击 **+ 创建分组** 并选择类型：

1. **独占节点** — 选择上游来源与一个空闲可分配节点；必须填写用户；名称/备注可选。节点消失或重名时导出返回 `503`，不会自动换 IP。
2. **日常分组** — 勾选来源（可多选），国家可选（留空表示全部国家），名称/用户/备注可选。
3. **本地节点** — 创建本地白名单 Token，再通过节点选择弹窗分配节点。

每行操作：

- **复制订阅 URL** — 该分组的 `/sub?token=...`
- **二维码** — 该分组的订阅二维码
- **轮换** — 生成新密钥，保留节点分配、元数据和列表顺序；日常分组节点数立即更新
- **编辑** — 独占/日常打开编辑弹窗（名称/用户/备注；日常可改来源/国家），本地打开节点选择器
- **删除** — 删除 Token；删除独占 Token 会立即释放节点
- 分组列表中**没有配置链接按钮**，配置导出链接只从 **配置** 标签获取。

### 节点变化与失效处理

- 节点名不变但 URI/凭证变化：独占 Token 自动使用同名新节点；日常分组使用更新后的节点
- 节点改名/消失：独占 Token 导出返回 `503`（不自动替换），日常分组动态剔除
- 不做 IP 质量/可用性探测，IP 质量交给上游机场。要下线被封 Token：先把备注标记为被封，删除旧 Token 释放节点，再为同一用户创建新的独占 Token 绑定其他空闲节点（旧独占 Token 保留 active 会导致 409）。
- 无节点时配置导出返回 `503`，不会生成仅含 `DIRECT` 的配置。

---

## Nodes

节点管理卡片。所有节点操作在这里完成。

### 添加节点

在输入框粘贴节点 URI（`vless://...`），按 Enter 或点 **+ Add**。自动保存，状态栏显示 `Saving...` → `Saved`。

### 批量导入

在添加文本框粘贴一条或多条 URI：

- 多行粘贴，每行一个 URI
- 管道符 `|` 或换行分隔
- base64 编码的订阅内容（自动检测解码）

点 **+ Add** 导入，重复节点自动跳过。

### 导出 JSON

点 **Export JSON** 下载所有节点为 sing-box outbounds JSON 文件。节点中非法 URI 会在导出时记录错误但不影响其他节点。

### 节点列表

每行显示：

- **协议标签**（vless/vmess/trojan 等）
- **节点名称**（从 URI 的 `#` 提取，或 hostname:port）
- **来源标记**：⚙ env（环境变量注入） / ✎ stored（手动添加）
- ✕ **删除按钮**（仅 stored 节点可删除）

点击节点行可复制完整 URI 到剪贴板。

节点列表按协议类型排序，再按名称排序。标签栏的节点数量徽标会自动更新。

### 支持的协议

`vless://` `vmess://` `trojan://` `ss://` `ssr://` `hysteria2://` `hy2://` `tuic://` `anytls://` `naive://`

---

## Audit Log

打开 **Log** 标签。记录所有管理操作。

### 日志格式

每条记录包含：

| 字段 | 说明 |
|------|------|
| 时间戳 | 精确到秒 |
| 级别 | INFO / WARN / ERROR（颜色标记） |
| 操作 | 动作类型 |
| IP | 请求来源 IP |
| 详情 | 补充信息（节点数、Token 名称等） |

### 日志级别

| 级别 | 颜色 | 含义 |
|------|------|------|
| ERROR | 红色 | 上游同步失败 |
| WARN | 琥珀色 | 密码错误、触发频率限制 |
| INFO | 暗色 | 所有正常操作 |

### 记录的操作

| 操作 | 级别 | 触发时机 |
|------|------|----------|
| `login` | INFO | 登录成功 |
| `login-failed` | WARN | 密码错误 |
| `blocked` | WARN | 触发频率限制（429） |
| `logout` | INFO | 登出 |
| `sub` | INFO | 订阅被访问 |
| `nodes-save` | INFO | 节点更新 |
| `token-create` | INFO | 创建 Token（本地/pool/dedicated） |
| `token-update` | INFO | 修改 Token |
| `token-rotate` | INFO | 轮换 Token |
| `token-delete` | INFO | 删除 Token |
| `export-momo` | INFO | 导出 Momo 配置 |
| `export-kernel` | INFO | 导出 Kernel 配置 |
| `export-json` | INFO | 导出 sing-box JSON |
| `upload` | INFO | 通过 API 上传节点 |
| `upstream-add` | INFO | 添加上游来源 |
| `upstream-sync` | INFO/ERROR | 上游同步（失败时为 ERROR） |
| `upstream-delete` | INFO | 删除上游来源 |

最多保留 500 条。操作按钮：

- ↻ — 刷新日志
- ✕ Clear — 清空全部日志
