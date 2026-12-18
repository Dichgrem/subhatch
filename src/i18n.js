/**
 * subhatch — Web UI localization dictionaries.
 * Keys are flat and namespaced; values may contain {placeholder} vars.
 * Error messages and audit-log entries are intentionally kept in English.
 */

export const DEFAULT_LANG = "en";

export const LOCALES = {
	en: {
		"app.title": "Sub Manager",

		"stats.nodes": "Nodes",
		"stats.env": "Env",
		"stats.stored": "Stored",

		"login.title": "Administrator Login",
		"login.placeholder": "Enter admin password",
		"login.submit": "Login",
		"login.rateLimit": "Rate limited · 10 attempts / 15 min",

		"update.download": "Download →",
		"update.available": "New version available: v{latest}",

		"nav.sub": "Sub",
		"nav.client": "Client",
		"nav.clientTitle": "Show Client URL",
		"nav.upstream": "Upstream",
		"nav.upstreamTitle": "Show Upstream Sources",
		"nav.upload": "Upload",
		"nav.uploadTitle": "Show Node Upload",
		"nav.nodes": "Nodes",
		"nav.log": "Log",
		"nav.logTitle": "Show Audit Log",
		"nav.hide": "Hide",
		"nav.logout": "Logout",
		"nav.langTitle": "Switch language",

		"theme.toLight": "Light",
		"theme.toDark": "Dark",
		"theme.title": "Toggle light/dark mode",

		"sub.title": "Subscription URL",
		"sub.rotateTitle": "Regenerate token",
		"sub.copyTitle": "Copy",
		"sub.qrTitle": "QR Code",
		"sub.hint":
			"Import this URL into husi / sing-box / NekoBox / Clash Meta etc.<br>Token is embedded in the URL — keep it private.",

		"tokens.title": "Access Tokens",
		"tokens.hint":
			"Create multiple tokens — each with its own node set. Share different nodes with different people.",
		"tokens.create": "+ Create Token",
		"tokens.empty": "No access tokens yet.",
		"tokens.unnamed": "Unnamed",
		"tokens.badge": "{n} nodes",
		"tokens.renameTitle": "Click to rename",
		"tokens.copyTitle": "Click to copy",
		"tokens.copyUrlTitle": "Copy URL",
		"tokens.qrTitle": "QR Code",
		"tokens.rotateTitle": "Rotate",
		"tokens.editNodesTitle": "Edit Nodes",
		"tokens.deleteTitle": "Delete",

		"client.title": "Client Export",
		"client.copyUrlTitle": "Copy URL",
		"client.hint.kernel":
			"Point sing-box at this URL — returns full config.json for Linux desktop / HPC.",
		"client.hint.windows":
			"Point sing-box at this URL — returns full config.json for Windows desktop.",
		"client.hint.android":
			"Import into sing-box for Android (SFA) — returns full config.json.",
		"client.hint.momo":
			"Paste into momo Subscription URL — returns full config.json.",

		"upstream.title": "Upstream Sources",
		"upstream.syncAll": "Sync All",
		"upstream.add": "+ Add",
		"upstream.empty": "No upstream sources. Click + Add.",
		"upstream.never": "never",
		"upstream.nodes": "{n} nodes",
		"upstream.sync": "Sync",
		"upstream.removeTitle": "Remove",

		"upload.title": "Node Upload",
		"upload.copyUrlTitle": "Copy URL",
		"upload.rotateTitle": "Rotate",
		"upload.copyTokenTitle": "Copy Token",
		"upload.hint":
			'<code>POST</code> the endpoint with <code>{"nodes":["vless://..."]}</code> and <code>?token=&lt;TOKEN&gt;</code> to push nodes.',

		"nodes.title": "Nodes",
		"nodes.exportJson": "Export JSON",
		"nodes.addPlaceholder":
			"vless://  vmess://  — paste one or more, pipe| or newline separated",
		"nodes.add": "+ Add",
		"nodes.saving": "Saving...",
		"nodes.saved": "Saved",
		"nodes.empty":
			"No nodes yet. Paste above — supports multiple nodes and base64.",
		"nodes.copyTitle": "Copy",
		"nodes.qrTitle": "QR Code",
		"nodes.removeTitle": "Remove",

		"qr.title": "Scan to Import",

		"tokenModal.title": "Assign Nodes",
		"tokenModal.all": "All",
		"tokenModal.none": "None",
		"tokenModal.empty": "No nodes available. Add nodes first.",

		"common.loading": "Loading…",
		"common.close": "Close",
		"common.save": "Save",
		"common.cancel": "Cancel",
		"common.copyThisUrl": "Copy this URL:",
		"common.copyPrompt": "Copy:",
		"common.hidden": "Hidden for screenshot",

		"audit.title": "Audit Log",
		"audit.clear": "✕ Clear",
		"audit.refreshTitle": "Refresh",
		"audit.clearTitle": "Clear",
		"audit.empty": "No entries yet.",
		"audit.cleared": "Cleared.",

		"toast.copied": "Copied",
		"toast.copiedClipboard": "Copied to clipboard",
		"toast.copiedBang": "Copied!",
		"toast.tokenCopied": "Token copied",
		"toast.urlCopied": "URL copied",
		"toast.tokenCreated": "Token created",
		"toast.tokenDeleted": "Token deleted",
		"toast.tokenRotated": "Token rotated",
		"toast.nameUpdated": "Name updated",
		"toast.tokenUpdated": "Token updated",
		"toast.uploadTokenRotated": "Upload token rotated",
		"toast.added": "Added · {n} nodes",
		"toast.synced": "Synced · {n} nodes",
		"toast.syncDone": "Sync done",
		"toast.deleted": "Deleted",
		"toast.auditCleared": "Audit log cleared",
		"toast.exported": "Exported {n} outbound(s)",
		"toast.imported": "Imported {n} node(s)",
		"toast.skippedDupes": "skipped {n} dupe(s)",

		"prompt.tokenNameOptional": "Token name (optional):",
		"prompt.tokenName": "Token name:",
		"prompt.subscriptionUrl": "Subscription URL:",
		"prompt.upstreamName": "Name (optional):",

		"confirm.deleteToken": 'Delete token "{prefix}…"?',
		"confirm.rotateToken": 'Rotate token "{prefix}…"?',
		"confirm.rotateUploadToken": "Rotate upload token?",
		"confirm.deleteUpstream": "Delete this upstream source?",
		"confirm.clearAudit": "Clear all audit logs?",
	},
	zh: {
		"app.title": "订阅管理",

		"stats.nodes": "节点",
		"stats.env": "环境",
		"stats.stored": "存储",

		"login.title": "管理员登录",
		"login.placeholder": "输入管理员密码",
		"login.submit": "登录",
		"login.rateLimit": "限流 · 15 分钟内最多 10 次尝试",

		"update.download": "下载 →",
		"update.available": "发现新版本：v{latest}",

		"nav.sub": "订阅",
		"nav.client": "客户端",
		"nav.clientTitle": "显示客户端链接",
		"nav.upstream": "上游",
		"nav.upstreamTitle": "显示上游来源",
		"nav.upload": "上传",
		"nav.uploadTitle": "显示节点上传",
		"nav.nodes": "节点",
		"nav.log": "日志",
		"nav.logTitle": "显示审计日志",
		"nav.hide": "隐藏",
		"nav.logout": "退出登录",
		"nav.langTitle": "切换语言",

		"theme.toLight": "亮色",
		"theme.toDark": "暗色",
		"theme.title": "切换亮色/暗色主题",

		"sub.title": "订阅链接",
		"sub.rotateTitle": "重新生成 Token",
		"sub.copyTitle": "复制",
		"sub.qrTitle": "二维码",
		"sub.hint":
			"将此链接导入 husi / sing-box / NekoBox / Clash Meta 等客户端。<br>Token 内嵌在链接中，请勿泄露。",

		"tokens.title": "访问 Token",
		"tokens.hint":
			"可创建多个 Token，每个绑定不同节点集合，方便给不同的人分享不同节点。",
		"tokens.create": "+ 创建 Token",
		"tokens.empty": "暂无访问 Token。",
		"tokens.unnamed": "未命名",
		"tokens.badge": "{n} 个节点",
		"tokens.renameTitle": "点击重命名",
		"tokens.copyTitle": "点击复制",
		"tokens.copyUrlTitle": "复制链接",
		"tokens.qrTitle": "二维码",
		"tokens.rotateTitle": "轮换",
		"tokens.editNodesTitle": "编辑节点",
		"tokens.deleteTitle": "删除",

		"client.title": "客户端导出",
		"client.copyUrlTitle": "复制链接",
		"client.hint.kernel":
			"在 sing-box 中使用此链接 —— 返回 Linux 桌面 / HPC 的完整 config.json。",
		"client.hint.windows":
			"在 sing-box 中使用此链接 —— 返回 Windows 桌面的完整 config.json。",
		"client.hint.android":
			"导入 sing-box for Android (SFA) —— 返回完整 config.json。",
		"client.hint.momo": "粘贴到 momo 的订阅链接 —— 返回完整 config.json。",

		"upstream.title": "上游来源",
		"upstream.syncAll": "全部同步",
		"upstream.add": "+ 添加",
		"upstream.empty": "暂无上游来源，点击 + 添加。",
		"upstream.never": "从未",
		"upstream.nodes": "{n} 个节点",
		"upstream.sync": "同步",
		"upstream.removeTitle": "移除",

		"upload.title": "节点上传",
		"upload.copyUrlTitle": "复制链接",
		"upload.rotateTitle": "轮换",
		"upload.copyTokenTitle": "复制 Token",
		"upload.hint":
			'向该地址 <code>POST</code> <code>{"nodes":["vless://..."]}</code> 并附带 <code>?token=&lt;TOKEN&gt;</code> 即可推送节点。',

		"nodes.title": "节点",
		"nodes.exportJson": "导出 JSON",
		"nodes.addPlaceholder":
			"vless://  vmess://  —— 粘贴一条或多条，用 | 或换行分隔",
		"nodes.add": "+ 添加",
		"nodes.saving": "保存中...",
		"nodes.saved": "已保存",
		"nodes.empty": "暂无节点。在上方粘贴 —— 支持多条节点与 base64。",
		"nodes.copyTitle": "复制",
		"nodes.qrTitle": "二维码",
		"nodes.removeTitle": "移除",

		"qr.title": "扫码导入",

		"tokenModal.title": "分配节点",
		"tokenModal.all": "全选",
		"tokenModal.none": "清空",
		"tokenModal.empty": "没有可用节点，请先添加节点。",

		"common.loading": "加载中…",
		"common.close": "关闭",
		"common.save": "保存",
		"common.cancel": "取消",
		"common.copyThisUrl": "复制此链接：",
		"common.copyPrompt": "复制：",
		"common.hidden": "已隐藏（截图）",

		"audit.title": "审计日志",
		"audit.clear": "✕ 清空",
		"audit.refreshTitle": "刷新",
		"audit.clearTitle": "清空",
		"audit.empty": "暂无记录。",
		"audit.cleared": "已清空。",

		"toast.copied": "已复制",
		"toast.copiedClipboard": "已复制到剪贴板",
		"toast.copiedBang": "已复制！",
		"toast.tokenCopied": "Token 已复制",
		"toast.urlCopied": "链接已复制",
		"toast.tokenCreated": "Token 已创建",
		"toast.tokenDeleted": "Token 已删除",
		"toast.tokenRotated": "Token 已轮换",
		"toast.nameUpdated": "名称已更新",
		"toast.tokenUpdated": "Token 已更新",
		"toast.uploadTokenRotated": "上传 Token 已轮换",
		"toast.added": "已添加 · {n} 个节点",
		"toast.synced": "已同步 · {n} 个节点",
		"toast.syncDone": "同步完成",
		"toast.deleted": "已删除",
		"toast.auditCleared": "审计日志已清空",
		"toast.exported": "已导出 {n} 个出站",
		"toast.imported": "已导入 {n} 个节点",
		"toast.skippedDupes": "跳过 {n} 个重复",

		"prompt.tokenNameOptional": "Token 名称（可选）：",
		"prompt.tokenName": "Token 名称：",
		"prompt.subscriptionUrl": "订阅链接：",
		"prompt.upstreamName": "名称（可选）：",

		"confirm.deleteToken": '删除 Token "{prefix}…"？',
		"confirm.rotateToken": '轮换 Token "{prefix}…"？',
		"confirm.rotateUploadToken": "轮换上传 Token？",
		"confirm.deleteUpstream": "删除该上游来源？",
		"confirm.clearAudit": "清空所有审计日志？",
	},
};

export const SUPPORTED = Object.keys(LOCALES);
