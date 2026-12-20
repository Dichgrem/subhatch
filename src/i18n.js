/**
 * subhatch — Web UI localization dictionaries.
 * Keys are flat and namespaced; values may contain {placeholder} vars.
 * Error messages and audit-log entries are intentionally kept in English.
 */

export const DEFAULT_LANG = "zh";

export const LOCALES = {
	en: {
		"app.title": "Sub Manager",

		"login.title": "Administrator Login",
		"login.placeholder": "Enter admin password",
		"login.submit": "Login",
		"login.rateLimit": "Rate limited · 10 attempts / 15 min",

		"update.download": "Download →",
		"update.available": "New version available: v{latest}",

		"tab.subscription": "Subscription",
		"tab.client": "Config",
		"tab.nodes": "Nodes",
		"tab.tokens": "Groups",
		"tab.upstream": "Aggregate",
		"tab.upload": "Receive",
		"tab.log": "Log",

		"action.hide": "Hide sensitive info",
		"action.lang": "Switch language",
		"action.theme": "Toggle light/dark mode",
		"action.logout": "Logout",

		"sub.title": "Subscription URL",
		"sub.rotateTitle": "Regenerate token",
		"sub.copyTitle": "Copy",
		"sub.qrTitle": "QR Code",
		"sub.hint":
			"Import this URL into FlClash / Clash verge rev / Clash Meta etc. Token is embedded in the URL — keep it private.",

		"tokens.title": "Groups",
		"tokens.hint":
			"Create multiple groups — each group binds a set of nodes, so you can share different nodes with different people.",
		"tokens.create": "+ Create Group",
		"tokens.empty": "No groups yet.",
		"tokens.unnamed": "Unnamed",
		"tokens.badge": "{n} nodes",
		"tokens.renameTitle": "Click to rename",
		"tokens.copyTitle": "Click to copy",
		"tokens.copyUrlTitle": "Copy URL",
		"tokens.qrTitle": "QR Code",
		"tokens.rotateTitle": "Rotate",
		"tokens.editNodesTitle": "Edit Nodes",
		"tokens.deleteTitle": "Delete",

		"client.title": "Config Export",
		"client.copyUrlTitle": "Copy URL",
		"client.groupAll": "All",
		"client.hint.kernel":
			"Use this URL in your client — returns the complete configuration for the selected client.",
		"client.hint.windows":
			"Use this URL in your client — returns the complete configuration for the selected client.",
		"client.hint.android":
			"Use this URL in your client — returns the complete configuration for the selected client.",
		"client.hint.momo":
			"Use this URL in your client — returns the complete configuration for the selected client.",

		"upstream.title": "Aggregate Sources",
		"upstream.syncAll": "Sync All",
		"upstream.add": "+ Add",
		"upstream.empty": "No aggregate sources. Click + Add.",
		"upstream.never": "never",
		"upstream.nodes": "{n} nodes",
		"upstream.sync": "Sync",
		"upstream.removeTitle": "Remove",

		"upload.title": "Receive Nodes",
		"upload.copyUrlTitle": "Copy URL",
		"upload.rotateTitle": "Rotate",
		"upload.copyTokenTitle": "Copy Token",
		"upload.hint":
			'<code>POST</code> the endpoint with <code>{"nodes":["vless://..."]}</code> and <code>?token=&lt;TOKEN&gt;</code> to store the nodes in this project.',

		"nodes.title": "Node Storage",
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
		"common.hidden": "Hidden for screenshot",

		"audit.title": "Audit Log",
		"audit.clear": "Clear",
		"audit.refreshTitle": "Refresh",
		"audit.clearTitle": "Clear",
		"audit.empty": "No entries yet.",
		"audit.cleared": "Cleared.",

		"toast.copied": "Copied",
		"toast.copiedClipboard": "Copied to clipboard",
		"toast.copiedBang": "Copied!",
		"toast.tokenCopied": "Token copied",
		"toast.urlCopied": "URL copied",
		"toast.tokenCreated": "Group created",
		"toast.tokenDeleted": "Group deleted",
		"toast.tokenRotated": "Group rotated",
		"toast.nameUpdated": "Name updated",
		"toast.tokenUpdated": "Group updated",
		"toast.uploadTokenRotated": "Receive token rotated",
		"toast.added": "Added · {n} nodes",
		"toast.synced": "Synced · {n} nodes",
		"toast.syncDone": "Sync done",
		"toast.deleted": "Deleted",
		"toast.auditCleared": "Audit log cleared",
		"toast.exported": "Exported {n} outbound(s)",
		"toast.imported": "Imported {n} node(s)",
		"toast.skippedDupes": "skipped {n} dupe(s)",

		"prompt.tokenNameOptional": "Group name (optional):",
		"prompt.tokenName": "Group name:",
		"prompt.subscriptionUrl": "Subscription URL:",
		"prompt.upstreamName": "Name (optional):",

		"confirm.deleteToken": 'Delete group "{prefix}…"?',
		"confirm.rotateToken": 'Rotate group "{prefix}…"?',
		"confirm.rotateSubToken":
			"Rotate subscription token? Existing subscription links will stop working.",
		"confirm.rotateUploadToken": "Rotate receive token?",
		"confirm.deleteUpstream": "Delete this aggregate source?",
		"confirm.clearAudit": "Clear all audit logs?",
	},
	zh: {
		"app.title": "订阅管理",

		"login.title": "管理员登录",
		"login.placeholder": "输入管理员密码",
		"login.submit": "登录",
		"login.rateLimit": "限流 · 15 分钟内最多 10 次尝试",

		"update.download": "下载 →",
		"update.available": "发现新版本：v{latest}",

		"tab.subscription": "订阅",
		"tab.client": "配置",
		"tab.nodes": "节点",
		"tab.tokens": "分组",
		"tab.upstream": "聚合",
		"tab.upload": "接收",
		"tab.log": "日志",

		"action.hide": "隐藏敏感信息",
		"action.lang": "切换语言",
		"action.theme": "切换亮色/暗色主题",
		"action.logout": "退出登录",

		"sub.title": "订阅链接",
		"sub.rotateTitle": "重新生成 Token",
		"sub.copyTitle": "复制",
		"sub.qrTitle": "二维码",
		"sub.hint":
			"将此链接导入 FlClash / Clash verge rev / Clash Meta 等客户端。Token 内嵌在链接中，请勿泄露。",

		"tokens.title": "分组",
		"tokens.hint":
			"可创建多个分组，每个分组绑定一组节点，方便给不同的人分享不同节点。",
		"tokens.create": "+ 创建分组",
		"tokens.empty": "暂无分组。",
		"tokens.unnamed": "未命名",
		"tokens.badge": "{n} 个节点",
		"tokens.renameTitle": "点击重命名",
		"tokens.copyTitle": "点击复制",
		"tokens.copyUrlTitle": "复制链接",
		"tokens.qrTitle": "二维码",
		"tokens.rotateTitle": "轮换",
		"tokens.editNodesTitle": "编辑节点",
		"tokens.deleteTitle": "删除",

		"client.title": "配置导出",
		"client.copyUrlTitle": "复制链接",
		"client.groupAll": "全部",
		"client.hint.kernel": "在客户端中使用此链接 —— 返回对应客户端的完整配置。",
		"client.hint.windows": "在客户端中使用此链接 —— 返回对应客户端的完整配置。",
		"client.hint.android": "在客户端中使用此链接 —— 返回对应客户端的完整配置。",
		"client.hint.momo": "在客户端中使用此链接 —— 返回对应客户端的完整配置。",

		"upstream.title": "聚合来源",
		"upstream.syncAll": "全部同步",
		"upstream.add": "+ 添加",
		"upstream.empty": "暂无聚合来源，点击 + 添加。",
		"upstream.never": "从未",
		"upstream.nodes": "{n} 个节点",
		"upstream.sync": "同步",
		"upstream.removeTitle": "移除",

		"upload.title": "节点接收",
		"upload.copyUrlTitle": "复制链接",
		"upload.rotateTitle": "轮换",
		"upload.copyTokenTitle": "复制 Token",
		"upload.hint":
			'向该地址 <code>POST</code> <code>{"nodes":["vless://..."]}</code> 并附带 <code>?token=&lt;TOKEN&gt;</code> 即可把节点存储在本项目中。',

		"nodes.title": "节点存储",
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
		"common.hidden": "已隐藏（截图）",

		"audit.title": "审计日志",
		"audit.clear": "清空",
		"audit.refreshTitle": "刷新",
		"audit.clearTitle": "清空",
		"audit.empty": "暂无记录。",
		"audit.cleared": "已清空。",

		"toast.copied": "已复制",
		"toast.copiedClipboard": "已复制到剪贴板",
		"toast.copiedBang": "已复制！",
		"toast.tokenCopied": "Token 已复制",
		"toast.urlCopied": "链接已复制",
		"toast.tokenCreated": "分组已创建",
		"toast.tokenDeleted": "分组已删除",
		"toast.tokenRotated": "分组已轮换",
		"toast.nameUpdated": "名称已更新",
		"toast.tokenUpdated": "分组已更新",
		"toast.uploadTokenRotated": "接收 Token 已轮换",
		"toast.added": "已添加 · {n} 个节点",
		"toast.synced": "已同步 · {n} 个节点",
		"toast.syncDone": "同步完成",
		"toast.deleted": "已删除",
		"toast.auditCleared": "审计日志已清空",
		"toast.exported": "已导出 {n} 个出站",
		"toast.imported": "已导入 {n} 个节点",
		"toast.skippedDupes": "跳过 {n} 个重复",

		"prompt.tokenNameOptional": "分组名称（可选）：",
		"prompt.tokenName": "分组名称：",
		"prompt.subscriptionUrl": "订阅链接：",
		"prompt.upstreamName": "名称（可选）：",

		"confirm.deleteToken": '删除分组 "{prefix}…"？',
		"confirm.rotateToken": '轮换分组 "{prefix}…"？',
		"confirm.rotateSubToken": "轮换订阅 Token？现有订阅链接将立即失效。",
		"confirm.rotateUploadToken": "轮换接收 Token？",
		"confirm.deleteUpstream": "删除该聚合来源？",
		"confirm.clearAudit": "清空所有审计日志？",
	},
};

export const SUPPORTED = Object.keys(LOCALES);
