# Project Structure

```
subhatch/
├── src/
│   ├── core.js           # Platform-agnostic business logic (router + auth + node/upload/export handlers)
│   ├── shared.js         # Constants, crypto helpers, auth, storage primitives, sing-box route helpers
│   ├── upstream.js       # External subscription sync, format detection, protocol stats + CRUD
│   ├── tokens.js         # Token CRUD + /sub (local scoped, dedicated, pool), owner/remark
│   ├── selection.js      # Shared token resolver, exclusive reservation + inventory/country APIs
│   ├── country.js        # Country classification (flags / ISO / aliases) + node name extraction
│   ├── export.js         # Sing-box JSON outbound converter + Mihomo protocol compatibility
│   ├── kernel.js          # HPC/desktop sing-box config.json generator
│   ├── windows.js         # Windows desktop sing-box config.json generator
│   ├── android.js         # Android (SFA) sing-box config.json generator
│   ├── momo.js           # OpenWrt-momo config.json generator
│   ├── mihomo.js         # Mihomo YAML config generator
│   ├── i18n.js           # Web UI localization dictionaries (en / zh)
│   ├── fonts.js          # Embedded base64 web fonts CSS
│   ├── ui.html.js        # Web UI HTML template + JavaScript
│   └── css.js            # Web UI stylesheet
├── api/
│   ├── cloudflare.js     # Cloudflare Workers entry
│   └── node.js           # Node.js HTTP server
├── test/                 # Automated tests (node:test, zero deps)
│   ├── lib/              # Test helpers (server lifecycle + API)
│   ├── unit/             # Unit tests (shared, export, mihomo, country, upstream-format, i18n, ui)
│   ├── api/              # HTTP endpoint tests
│   └── integration/      # End-to-end flow
├── docs/                 # Documentation
├── wrangler.toml.example # Cloudflare Workers config template
├── Dockerfile
├── docker-compose.yml
├── justfile              # Dev commands
└── package.json
```
