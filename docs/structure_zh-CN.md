# 项目结构

```
subhatch/
├── src/
│   ├── core.js           # 平台无关业务逻辑（路由 + 认证 + 节点/上传/导出处理）
│   ├── shared.js         # 常量、加密、认证、存储基础函数、sing-box 路由辅助函数
│   ├── upstream.js       # 外部订阅同步、格式检测、协议统计 + CRUD
│   ├── tokens.js         # Token CRUD + /sub（本地 scoped、独占、日常 pool）、用户/备注
│   ├── selection.js      # 共享 Token 解析、独占占用校验 + 库存/国家接口
│   ├── country.js        # 国家识别（国旗 / ISO / 别名）+ 节点名称提取
│   ├── export.js         # Sing-box JSON 出站转换器 + Mihomo 协议兼容判断
│   ├── kernel.js          # HPC/桌面 sing-box config.json 生成器
│   ├── windows.js         # Windows 桌面 sing-box config.json 生成器
│   ├── android.js         # Android (SFA) sing-box config.json 生成器
│   ├── momo.js           # OpenWrt-momo config.json 生成器
│   ├── mihomo.js         # Mihomo YAML 配置生成器
│   ├── i18n.js           # Web UI 本地化字典（en / zh）
│   ├── fonts.js          # 内嵌 base64 字体 CSS
│   ├── ui.html.js        # Web UI HTML 模板 + JavaScript
│   └── css.js            # Web UI 样式表
├── api/
│   ├── cloudflare.js     # Cloudflare Workers 入口
│   └── node.js           # Node.js HTTP 服务器
├── test/                 # 自动化测试（node:test，零依赖）
│   ├── lib/              # 测试工具（服务器生命周期 + API）
│   ├── unit/             # 单元测试（shared、export、mihomo、country、upstream-format、i18n、ui）
│   ├── api/              # HTTP 端点测试
│   └── integration/      # 端到端流程
├── docs/                 # 文档
├── wrangler.toml.example # Cloudflare Workers 配置模板
├── Dockerfile
├── docker-compose.yml
├── justfile              # 开发命令
└── package.json
```
