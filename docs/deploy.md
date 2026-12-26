# Deployment

## Cloudflare Workers

```bash
# Clone and enter the project
git clone https://github.com/Dichgrem/subhatch.git
cd subhatch

# Install wrangler
npm install -g wrangler
wrangler login

# Create KV namespace
wrangler kv namespace create VLESS_KV
# → copy wrangler.toml.example to wrangler.toml and paste your id

# Deploy (creates the Worker; will 500 until secrets are set)
wrangler deploy api/cloudflare.js

# Set secrets
wrangler secret put ADMIN_PASSWORD
wrangler secret put SUB_TOKEN        # optional but recommended

# (Optional) static nodes via env var
# In wrangler.toml [vars]:
# VLESS_NODES = "vless://...#MyNode1|vmess://...#MyNode2"

# Redeploy to apply secrets
wrangler deploy api/cloudflare.js
```

Visit `https://your-worker.workers.dev` → login → manage nodes.

---

## Node.js / Docker

**Direct Node.js:**
```bash
ADMIN_PASSWORD=changeme SUB_TOKEN=mytoken node api/node.js
# Listens on :3000
```

**Docker (pre-built image, recommended):**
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

**Docker (build from source):**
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

**Docker Compose:**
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

## Environment Variables

| Variable        | Required | Description                                                |
|-----------------|----------|------------------------------------------------------------|
| `ADMIN_PASSWORD`| ✅ Yes   | Password for the Web UI admin login                        |
| `SUB_TOKEN`     | No       | Secret token required to access `/sub`. Highly recommended |
| `UPLOAD_TOKEN`  | No       | Token for `POST /api/upload`; upload disabled when unset |
| `VLESS_NODES`   | No       | Static nodes (pipe `\|` or newline separated). Read-only in UI |
| `PORT`          | No       | Node.js only. Default: `3000`                              |
| `DATA_FILE`     | No       | Node.js only. Path to JSON store. Default: `./data.json`   |

---

## Intranet / No-domain Deployment

Subhatch works without a public domain or TLS certificate:

- Access directly via `http://<LAN-IP>:<PORT>` or `http://localhost:<PORT>`.
- Subscription and export links are generated from the request origin (`Host` / `X-Forwarded-Host` and `X-Forwarded-Proto`), so they automatically use the intranet IP or local IP you opened the UI with.
- Node.js startup logs print `http://localhost:<PORT>/` and available LAN URLs without printing any token/secrets.
- Audit log IP handling:
  - Node.js adapter uses the socket remote address, normalizes IPv4-mapped addresses (`::ffff:1.2.3.4` → `1.2.3.4`), and trusts `X-Forwarded-For` only when the request comes from a local loopback reverse proxy.
  - Cloudflare Workers uses `CF-Connecting-IP`.
- Reverse proxy on the same host (nginx/caddy): forward `Host`, `X-Forwarded-Proto`, `X-Forwarded-For`; no domain is required if you use the proxy's IP:port.
- `data.json` stores the admin password hash, session tokens, subscription tokens and upstream URLs. The Node adapter creates it with mode `0600`; keep it on a protected volume and never commit it.
- Plain HTTP means tokens in `/sub?token=...` and config export URLs travel in clear text on the LAN. Restrict network/source access, avoid logging query strings in reverse proxies, rotate tokens if exposed, and use an internal self-signed TLS proxy when possible. The UI sends `Cache-Control: no-store` (including for HTML) to avoid stale pages.
- Upstream SSRF guard blocks literal private/reserved IP addresses. For intranet upstream subscriptions (e.g. `http://192.168.x.x/...`), this guard intentionally rejects them; place subscriptions behind a public/controlled endpoint or review the security tradeoff before changing the guard.
