# 部署指南

## Cloudflare Workers

```bash
# 1. 克隆项目
git clone https://github.com/Dichgrem/subhatch.git
cd subhatch

# 2. 安装 wrangler
npm install -g wrangler
wrangler login

# 3. 创建 KV 命名空间
wrangler kv namespace create VLESS_KV
# → 将 wrangler.toml.example 复制为 wrangler.toml 并填入 id

# 4. 部署（创建 Worker；设置 secret 前会返回 500）
wrangler deploy api/cloudflare.js

# 5. 设置密钥
wrangler secret put ADMIN_PASSWORD
wrangler secret put SUB_TOKEN        # 可选，但强烈建议

# 6. （可选）固定节点
# 在 wrangler.toml 的 [vars] 中：
# VLESS_NODES = "vless://...#MyNode1|vmess://...#MyNode2"

# 7. 重新部署使密钥生效
wrangler deploy api/cloudflare.js
```

访问 `https://your-worker.workers.dev` → 登录 → 管理节点。

---

## Node.js / Docker

**直接运行 Node.js：**
```bash
ADMIN_PASSWORD=changeme SUB_TOKEN=mytoken node api/node.js
# 监听 :3000 端口
```

**Docker（推荐，使用预构建镜像）：**
```bash
docker pull brantcoat/subhatch:latest

docker run -d \
  -p 3000:3000 \
  -v subhatch-data:/data \
  -e ADMIN_PASSWORD=your_strong_password \
  -e SUB_TOKEN=your_random_token \
  --name subhatch \
  brantcoat/subhatch:latest
```

**Docker（自行构建）：**
```bash
docker build -t subhatch .

docker run -d \
  -p 3000:3000 \
  -v subhatch-data:/data \
  -e ADMIN_PASSWORD=your_strong_password \
  -e SUB_TOKEN=your_random_token \
  --name subhatch \
  subhatch
```

**Docker Compose：**
```yaml
services:
  subhatch:
    image: brantcoat/subhatch:latest
    ports:
      - "3000:3000"
    volumes:
      - subhatch-data:/data
    environment:
      - ADMIN_PASSWORD=your_strong_password
      - SUB_TOKEN=your_random_token
      - VLESS_NODES=vless://...#node1|vmess://...#node2
    restart: unless-stopped

volumes:
  subhatch-data:
```

---

## 环境变量

| 变量            | 必填   | 说明                                         |
|-----------------|--------|----------------------------------------------|
| `ADMIN_PASSWORD`| ✅ 是  | Web 管理界面登录密码                           |
| `SUB_TOKEN`     | 否     | 访问 `/sub` 所需的密钥，强烈建议配置             |
| `UPLOAD_TOKEN`  | 否     | 节点上传接口 Token（`POST /api/upload`），未设置时禁用上传 |
| `VLESS_NODES`   | 否     | 固定节点（`\|` 或换行分隔），在 UI 中只读        |
| `PORT`          | 否     | 仅 Node.js。默认：`3000`                       |
| `DATA_FILE`     | 否     | 仅 Node.js。JSON 存储文件路径。默认：`./data.json` |

---

## 内网 / 无域名部署

Subhatch 不依赖公网域名或 TLS 证书：

- 直接通过 `http://<内网IP>:<PORT>` 或 `http://localhost:<PORT>` 访问即可。
- 订阅和导出链接根据请求的 Origin（`Host` / `X-Forwarded-Host` 与 `X-Forwarded-Proto`）生成，会自动使用当前访问的内网 IP/本机地址。
- Node.js 启动日志会打印 `http://localhost:<PORT>/` 以及可用的局域网地址，**不会打印任何 token/密钥**。
- 审计日志 IP：
  - Node.js 适配器使用 socket 远端地址，自动规范化 IPv4 映射地址（`::ffff:1.2.3.4` → `1.2.3.4`）；仅当请求来自本机回环反向代理时才信任 `X-Forwarded-For`。
  - Cloudflare Workers 使用 `CF-Connecting-IP`。
- 同机反向代理（nginx/caddy）：转发 `Host`、`X-Forwarded-Proto`、`X-Forwarded-For`；没有域名时直接用 `IP:端口` 访问也可。
- `data.json` 包含管理员密码哈希、会话 Token、订阅 Token 和上游 URL。Node.js 适配器会以 `0600` 权限创建；请放在受保护的卷上，不要提交到仓库。
- 内网 HTTP 部署下，订阅/配置 URL 中的 token 会以明文传输。请限制来源网段、避免反向代理记录 query string、泄露后及时轮换 token，条件允许时加一层自签 TLS 反向代理。UI 响应已带 `Cache-Control: no-store`（包括 HTML）避免缓存旧页面。
- 上游 SSRF 防护会拦截字面量私网/保留 IP；如果要在内网中使用 `http://192.168.x.x/...` 之类的上游订阅，会被该策略拒绝；请换用可控的外部地址，或在充分评估安全影响后再调整防护。
