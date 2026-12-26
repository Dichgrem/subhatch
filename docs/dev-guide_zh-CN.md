# 开发指南

## 环境要求

- Node.js >= 18
- [just](https://github.com/casey/just) — 任务运行器
- [Biome](https://biomejs.dev/) — 格式化 + 代码检查

## 快速启动

```bash
# 本地运行（Node.js 适配器）
ADMIN_PASSWORD=test SUB_TOKEN=test node api/node.js
# 或通过 just：
just run
```

## 开发命令

| 命令 | 说明 |
|---|---|
| `just lint` | 用 Biome 格式化 + 代码检查（自动修复） |
| `just format` | 用 Biome 格式化 JS |
| `just test` | 运行全部测试（单元 + API + 集成） |
| `just test-unit` | 仅运行单元测试（快速，无需服务器） |
| `just run` | 本地启动 Node.js 适配器（:3000） |
| `just clean` | 删除 `data.json` |
| `just deploy` | 部署到 Cloudflare Workers |

## 代码概述

`src/` 下的模块：
- **`shared.js`** — 常量、加密工具、认证基础函数、KV 存储适配器（被所有其他模块引用）
- **`core.js`** — 登录/登出、节点上传、配置导出、路由分发
- **`upstream.js`** — 外部订阅同步、格式检测（URI/base64 与 Clash YAML/sing-box JSON/HTML 错误区分）、协议统计、缓存与进程内同步锁
- **`tokens.js`** — Token CRUD 与 `/sub`，支持本地旧式 Token、独占 `dedicated` Token 和日常 `pool` 分组
- **`selection.js`** — 共享 Token 选择解析、独占节点占用辅助、国家/节点库存处理
- **`country.js`** — 节点显示名提取与基于名称的国家识别（未识别节点不可分配）
- **`export.js`** — Sing-box JSON 出站转换器（逐节点 URL 解析）+ Mihomo 协议兼容判断
- **`kernel.js`** — HPC/桌面 sing-box config.json 生成器
- **`windows.js`** — Windows 桌面 sing-box config.json 生成器
- **`android.js`** — Android (SFA) sing-box config.json 生成器
- **`momo.js`** — OpenWrt-momo config.json 生成器
- **`mihomo.js`** — Mihomo (Clash.Meta) YAML 配置生成器
- **`i18n.js`** — Web UI 本地化字典（en / zh）
- **`fonts.js`** — 内嵌 base64 字体 CSS
- **`ui.html.js`** — Web UI HTML 模板 + 内联 JavaScript
- **`css.js`** — Web UI 样式表

平台适配器位于 `api/`：
- `api/cloudflare.js` — Cloudflare Workers（KV 绑定）
- `api/node.js` — Node.js HTTP 服务器（文件存储）

每个适配器规范化平台环境，将 `{ ADMIN_PASSWORD, SUB_TOKEN, UPLOAD_TOKEN, VLESS_NODES, store }` 传递给 `handleRequest()`。

## 添加新平台

1. 创建 `api/<platform>.js`
2. 实现 `store` 适配器：`get(key)`、`set(key, value, ttlSeconds?)`、`del(key)`
3. 从平台原生 API 规范化环境变量
4. 调用 `src/core.js` 的 `handleRequest(request, env)`
5. 如需添加平台配置文件（如 `fly.toml`）

## 添加新语言

1. 在 `src/i18n.js` 的 `LOCALES` 中添加语言（从 `en` 复制全部 key）
2. 静态 HTML 用 `data-i18n` / `data-i18n-title` / `data-i18n-placeholder` / `data-i18n-html` 标注
3. 动态字符串在 `src/ui.html.js` 中用 `t("key", { var })` 包裹
4. 运行 `just test` —— `test/unit/i18n.test.js` 会校验 key 与占位符一致性
