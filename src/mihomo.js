/**
 * subhatch — Mihomo (Clash.Meta) config generator
 * Builds a complete YAML config for the Mihomo kernel.
 */

import { exportSingBox } from "./export.js";
import { int, normalizePreset } from "./shared.js";

const PRESETS = {
	ipv4only_realip: {
		ipv6: false,
		fakeip: false,
		fakeipRange: "198.18.0.1/15",
	},
	ipv4only_fakeip: {
		ipv6: false,
		fakeip: true,
		fakeipRange: "198.18.0.1/15",
	},
	ipv4plus_realip: {
		ipv6: true,
		fakeip: false,
		fakeipRange: "198.18.0.1/15",
		fakeip6Range: "2001:2::1/64",
	},
	ipv4plus_fakeip: {
		ipv6: true,
		fakeip: true,
		fakeipRange: "198.18.0.1/15",
		fakeip6Range: "2001:2::1/64",
	},
};

const PLATFORMS = {
	kernel: { clashPort: 9191, controllerListen: "0.0.0.0", device: "stun" },
	windows: { clashPort: 9090, controllerListen: "127.0.0.1", device: "stun" },
	android: { clashPort: 9090, controllerListen: "127.0.0.1" },
};

const RESERVED_NAMES = new Set([
	"direct",
	"reject",
	"reject-drop",
	"pass",
	"compatible",
	"global",
]);

export const MIHOMO_RULE_PROVIDERS = {
	geositeCn: {
		type: "http",
		behavior: "domain",
		format: "mrs",
		url: "https://cdn.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@meta/geo/geosite/cn.mrs",
		path: "./ruleset/geosite-cn.mrs",
		proxy: "DIRECT",
		interval: 86400,
	},
	geositeGeolocationNotCn: {
		type: "http",
		behavior: "domain",
		format: "mrs",
		url: "https://cdn.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@meta/geo/geosite/geolocation-!cn.mrs",
		path: "./ruleset/geosite-geolocation-!cn.mrs",
		proxy: "DIRECT",
		interval: 86400,
	},
	geoipCn: {
		type: "http",
		behavior: "ipcidr",
		format: "mrs",
		url: "https://cdn.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@meta/geo/geoip/cn.mrs",
		path: "./ruleset/geoip-cn.mrs",
		proxy: "DIRECT",
		interval: 86400,
	},
};

const OPENAI_DOMAINS = [
	"openai.com",
	"chatgpt.com",
	"oaistatic.com",
	"oaiusercontent.com",
	"auth.openai.com",
];

const PRIVATE_RULES = [
	"IP-CIDR,127.0.0.0/8,DIRECT,no-resolve",
	"IP-CIDR,10.0.0.0/8,DIRECT,no-resolve",
	"IP-CIDR,172.16.0.0/12,DIRECT,no-resolve",
	"IP-CIDR,192.168.0.0/16,DIRECT,no-resolve",
	"IP-CIDR,169.254.0.0/16,DIRECT,no-resolve",
	"IP-CIDR,100.64.0.0/10,DIRECT,no-resolve",
	"IP-CIDR,224.0.0.0/4,DIRECT,no-resolve",
	"IP-CIDR,255.255.255.255/32,DIRECT,no-resolve",
	"IP-CIDR6,::1/128,DIRECT,no-resolve",
	"IP-CIDR6,fc00::/7,DIRECT,no-resolve",
	"IP-CIDR6,fe80::/10,DIRECT,no-resolve",
	"IP-CIDR6,ff00::/8,DIRECT,no-resolve",
];

function parsePackages(val) {
	if (!val) return [];
	if (Array.isArray(val))
		return val.map((v) => String(v).trim()).filter(Boolean);
	return String(val)
		.split(",")
		.map((v) => v.trim())
		.filter(Boolean);
}

// ── YAML serialization ──

function yamlKey(key) {
	return /^[A-Za-z_][A-Za-z0-9_.-]*$/.test(key) ? key : JSON.stringify(key);
}

function yamlScalar(value) {
	if (value === null) return "null";
	if (typeof value === "boolean" || typeof value === "number")
		return String(value);
	if (typeof value === "string") {
		if (
			/^[A-Za-z0-9_][A-Za-z0-9_./-]*$/.test(value) &&
			!/^(true|false|null|yes|no|on|off|~)$/i.test(value)
		)
			return value;
		return JSON.stringify(value);
	}
	return JSON.stringify(value);
}

function isObject(v) {
	return v !== null && typeof v === "object" && !Array.isArray(v);
}

function emitMapping(obj, indent) {
	const pad = " ".repeat(indent);
	const lines = [];
	for (const [key, value] of Object.entries(obj)) {
		if (value === undefined) continue;
		const k = yamlKey(key);
		if (Array.isArray(value)) {
			if (value.length === 0) {
				lines.push(`${pad}${k}: []`);
			} else {
				lines.push(`${pad}${k}:`);
				lines.push(...emitArray(value, indent + 2));
			}
		} else if (isObject(value)) {
			lines.push(`${pad}${k}:`);
			lines.push(...emitMapping(value, indent + 2));
		} else {
			lines.push(`${pad}${k}: ${yamlScalar(value)}`);
		}
	}
	return lines;
}

function emitArray(arr, indent) {
	const pad = " ".repeat(indent);
	const lines = [];
	for (const item of arr) {
		if (isObject(item)) {
			const sub = emitMapping(item, indent + 2);
			if (sub.length === 0) {
				lines.push(`${pad}- {}`);
			} else {
				lines.push(`${pad}- ${sub[0].slice(indent + 2)}`);
				lines.push(...sub.slice(1));
			}
		} else if (Array.isArray(item)) {
			lines.push(`${pad}-`);
			lines.push(...emitArray(item, indent + 2));
		} else {
			lines.push(`${pad}- ${yamlScalar(item)}`);
		}
	}
	return lines;
}

export function toMihomoYaml(config) {
	return `${emitMapping(config, 0).join("\n")}\n`;
}

// ── sing-box outbound → Mihomo proxy conversion ──

function applyReality(proxy, tls) {
	if (!tls?.reality?.enabled) return;
	const opts = {};
	if (tls.reality.public_key) opts["public-key"] = tls.reality.public_key;
	if (tls.reality.short_id) opts["short-id"] = tls.reality.short_id;
	if (Object.keys(opts).length > 0) proxy["reality-opts"] = opts;
}

function applyClientTls(proxy, tls, { useSni = false } = {}) {
	if (!tls?.enabled) return;
	if (useSni) {
		if (tls.server_name) proxy.sni = tls.server_name;
	} else {
		proxy.tls = true;
		if (tls.server_name) proxy.servername = tls.server_name;
	}
	if (tls.alpn?.length) proxy.alpn = tls.alpn;
	if (tls.insecure) proxy["skip-cert-verify"] = true;
	if (tls.utls?.fingerprint) proxy["client-fingerprint"] = tls.utls.fingerprint;
	applyReality(proxy, tls);
}

function applyTransport(proxy, transport) {
	if (!transport?.type || transport.type === "tcp") return;
	if (transport.type === "ws") {
		proxy.network = "ws";
		const opts = {};
		if (transport.path) opts.path = transport.path;
		const host =
			transport.headers?.Host || transport.headers?.host || transport.host;
		if (host) opts.headers = { Host: host };
		if (Object.keys(opts).length > 0) proxy["ws-opts"] = opts;
	} else if (transport.type === "grpc") {
		proxy.network = "grpc";
		if (transport.service_name)
			proxy["grpc-opts"] = { "grpc-service-name": transport.service_name };
	} else if (transport.type === "httpupgrade") {
		proxy.network = "ws";
		const opts = { "v2ray-http-upgrade": true };
		if (transport.path) opts.path = transport.path;
		const host = transport.host || transport.headers?.Host;
		if (host) opts.headers = { Host: host };
		proxy["ws-opts"] = opts;
	} else if (transport.type === "http" || transport.type === "h2") {
		proxy.network = "h2";
		const opts = {};
		if (transport.path) opts.path = transport.path;
		const host = transport.host || transport.headers?.Host;
		if (host) opts.host = [host];
		if (Object.keys(opts).length > 0) proxy["h2-opts"] = opts;
	}
}

function convertProxy(o, name) {
	switch (o.type) {
		case "vless": {
			const proxy = {
				name,
				type: "vless",
				server: o.server,
				port: o.server_port,
				uuid: o.uuid,
				udp: true,
			};
			if (o.flow) proxy.flow = o.flow;
			applyClientTls(proxy, o.tls);
			applyTransport(proxy, o.transport);
			return proxy;
		}
		case "vmess": {
			const proxy = {
				name,
				type: "vmess",
				server: o.server,
				port: o.server_port,
				uuid: o.uuid,
				udp: true,
				alterId: o.alter_id || 0,
				cipher: o.security || "auto",
			};
			applyClientTls(proxy, o.tls);
			applyTransport(proxy, o.transport);
			return proxy;
		}
		case "trojan": {
			const proxy = {
				name,
				type: "trojan",
				server: o.server,
				port: o.server_port,
				password: o.password,
				udp: true,
			};
			applyClientTls(proxy, o.tls, { useSni: true });
			applyTransport(proxy, o.transport);
			if (o.multiplex?.enabled) proxy.smux = { enabled: true };
			return proxy;
		}
		case "shadowsocks":
			return {
				name,
				type: "ss",
				server: o.server,
				port: o.server_port,
				cipher: o.method,
				password: o.password,
				udp: true,
			};
		case "hysteria2": {
			const proxy = {
				name,
				type: "hysteria2",
				server: o.server,
				port: o.server_port,
				password: o.password,
			};
			if (o.tls?.server_name) proxy.sni = o.tls.server_name;
			if (o.tls?.insecure) proxy["skip-cert-verify"] = true;
			if (o.tls?.alpn?.length) proxy.alpn = o.tls.alpn;
			return proxy;
		}
		case "tuic": {
			const proxy = {
				name,
				type: "tuic",
				server: o.server,
				port: o.server_port,
				uuid: o.uuid,
				password: o.password,
				"congestion-controller": o.congestion_control || "bbr",
			};
			if (o.tls?.server_name) proxy.sni = o.tls.server_name;
			else proxy["disable-sni"] = true;
			if (o.tls?.insecure) proxy["skip-cert-verify"] = true;
			if (o.tls?.alpn?.length) proxy.alpn = o.tls.alpn;
			return proxy;
		}
		case "anytls": {
			const proxy = {
				name,
				type: "anytls",
				server: o.server,
				port: o.server_port,
				password: o.password,
			};
			applyClientTls(proxy, o.tls, { useSni: true });
			return proxy;
		}
		default:
			return null;
	}
}

function uniqueName(base, used) {
	const safeBase = base || "node";
	let name = safeBase;
	let n = 2;
	while (used.has(name.toLowerCase())) {
		name = `${safeBase}-${n}`;
		n++;
	}
	used.add(name.toLowerCase());
	return name;
}

/**
 * @param {string[]} nodeUrls — raw proxy node URIs
 * @param {object} options
 * @param {string} [options.platform="kernel"] — "kernel" | "windows" | "android"
 * @param {string} [options.preset="ipv4only_realip"]
 * @param {string} [options.selectorTag="PROXY"]
 * @param {number} [options.mixedPort=7890]
 * @param {number} [options.dnsPort=1053]
 * @param {number} [options.clashPort] — defaults to 9191 for kernel, 9090 for windows/android
 * @param {string} [options.clashSecret]
 * @param {string} [options.tunName="stun"] — windows/kernel only
 * @param {string} [options.fakeip] — override: "true"/"1" or "false"/"0"
 * @param {string} [options.includePackage] — Android only, comma-separated package names
 * @param {string} [options.excludePackage] — Android only, comma-separated package names
 */
export function buildMihomoConfig(nodeUrls, options = {}) {
	const platformName = PLATFORMS[options.platform]
		? options.platform
		: "kernel";
	const platform = PLATFORMS[platformName];

	const presetName = PRESETS[normalizePreset(options.preset)]
		? normalizePreset(options.preset)
		: "ipv4only_realip";
	const def = PRESETS[presetName];

	const useFakeip =
		options.fakeip === "false" || options.fakeip === "0"
			? false
			: options.fakeip === "true" || options.fakeip === "1"
				? true
				: def.fakeip;

	let selectorTag = options.selectorTag || "PROXY";
	if (RESERVED_NAMES.has(selectorTag.toLowerCase())) selectorTag = "PROXY";

	const mixedPort = int(options.mixedPort, 7890);
	const dnsPort = int(options.dnsPort, 1053);
	const clashPort = int(options.clashPort, platform.clashPort);

	const {
		outbounds,
		errors: exportErrors,
		skipped = [],
	} = exportSingBox(nodeUrls);
	const errors = exportErrors.map((e) => e.replace(/sing-box/g, "Mihomo"));

	const dedicated = Boolean(options.dedicated);
	const used = new Set([...RESERVED_NAMES, selectorTag.toLowerCase()]);
	for (const o of outbounds) {
		const base = dedicated && outbounds.length === 1 ? "ARTIST-EXIT" : o.tag;
		o.tag = uniqueName(base, used);
	}

	const proxies = [];
	for (const o of outbounds) {
		const proxy = convertProxy(o, o.tag);
		if (proxy) {
			proxies.push(proxy);
		} else {
			errors.push(`Unsupported by Mihomo (${o.type}): ${o.tag}`);
		}
	}
	for (const s of skipped || []) {
		if (s) errors.push(`Skipped: ${s.slice(0, 50)}`);
	}

	const nodeNames = proxies.map((p) => p.name);
	const providerNames = useFakeip
		? ["geosite-cn", "geoip-cn"]
		: ["geosite-cn", "geosite-geolocation-!cn", "geoip-cn"];
	const ruleProviders = {};
	for (const key of providerNames) {
		if (key === "geosite-cn")
			ruleProviders["geosite-cn"] = MIHOMO_RULE_PROVIDERS.geositeCn;
		else if (key === "geosite-geolocation-!cn")
			ruleProviders["geosite-geolocation-!cn"] =
				MIHOMO_RULE_PROVIDERS.geositeGeolocationNotCn;
		else if (key === "geoip-cn")
			ruleProviders["geoip-cn"] = MIHOMO_RULE_PROVIDERS.geoipCn;
	}

	const rules = [
		...PRIVATE_RULES,
		...OPENAI_DOMAINS.map((d) => `DOMAIN-SUFFIX,${d},${selectorTag}`),
		`AND,((NETWORK,UDP),(NOT,((RULE-SET,geoip-cn)))),${selectorTag}`,
		"RULE-SET,geosite-cn,DIRECT",
	];
	if (useFakeip) {
		rules.push("RULE-SET,geoip-cn,DIRECT,no-resolve");
	} else {
		rules.push(
			`RULE-SET,geosite-geolocation-!cn,${selectorTag}`,
			"RULE-SET,geoip-cn,DIRECT",
		);
	}
	rules.push(`MATCH,${selectorTag}`);

	const dns = {
		enable: true,
		listen: `127.0.0.1:${dnsPort}`,
		ipv6: def.ipv6,
	};
	if (useFakeip) {
		dns["enhanced-mode"] = "fake-ip";
		dns["fake-ip-range"] = def.fakeipRange;
		if (def.ipv6 && def.fakeip6Range) dns["fake-ip-range6"] = def.fakeip6Range;
		dns["fake-ip-filter"] = [
			"rule-set:geosite-cn",
			"+.lan",
			"+.local",
			"+.localdomain",
			"+.home.arpa",
			"+.msftconnecttest.com",
			"+.msftncsi.com",
			"localhost.ptlogin2.qq.com",
		];
	} else {
		dns["enhanced-mode"] = "redir-host";
	}
	dns["default-nameserver"] = ["223.5.5.5"];
	dns["proxy-server-nameserver"] = ["223.5.5.5"];
	dns.nameserver = [`https://8.8.8.8/dns-query#${selectorTag}`];
	dns["nameserver-policy"] = {
		"rule-set:geosite-cn": ["https://dns.alidns.com/dns-query"],
		"cdn.jsdelivr.net": ["https://dns.alidns.com/dns-query"],
		"+.lan": "system",
		"+.local": "system",
		"+.localdomain": "system",
		"+.home.arpa": "system",
		"+.msftconnecttest.com": "system",
		"+.msftncsi.com": "system",
	};

	const tun = {
		enable: true,
		stack: "mixed",
		"auto-route": true,
		"auto-detect-interface": true,
		"strict-route": true,
		mtu: 9000,
	};
	if (platform.device) tun.device = options.tunName || platform.device;
	tun["dns-hijack"] = ["any:53", "tcp://any:53"];
	tun["inet6-address"] = ["fdfe:dcba:9876::1/126"];
	if (platformName === "android") {
		const include = parsePackages(options.includePackage);
		const exclude = parsePackages(options.excludePackage);
		if (include.length) tun["include-package"] = include;
		if (exclude.length) tun["exclude-package"] = exclude;
	}

	const profile = { "store-selected": true };
	if (useFakeip) profile["store-fake-ip"] = true;

	const config = {
		"mixed-port": mixedPort,
		"bind-address": "127.0.0.1",
		"allow-lan": false,
		mode: "rule",
		"log-level": "info",
		ipv6: true,
		"external-controller": `${platform.controllerListen}:${clashPort}`,
		secret: options.clashSecret || "",
		"external-ui": "ui",
		"external-ui-url":
			"https://codeload.github.com/MetaCubeX/Yacd-meta/zip/refs/heads/gh-pages",
		profile,
		sniffer: {
			enable: true,
			"force-dns-mapping": true,
			"parse-pure-ip": true,
			sniff: {
				HTTP: {
					ports: [80, "8080-8880"],
					"override-destination": true,
				},
				TLS: { ports: [443, 8443] },
				QUIC: { ports: [443, 8443] },
			},
		},
		dns,
		tun,
		proxies,
		"proxy-groups": [
			{
				name: selectorTag,
				type: "select",
				proxies: dedicated ? [...nodeNames] : [...nodeNames, "DIRECT"],
			},
		],
		"rule-providers": ruleProviders,
		rules,
	};

	const yaml = [
		"# Generated by subhatch — Mihomo client configuration",
		`# platform: ${platformName}, preset: ${presetName}`,
		toMihomoYaml(config),
	].join("\n");

	return {
		yaml,
		_meta: {
			nodeCount: proxies.length,
			dedicated,
			errors: errors.length > 0 ? errors : undefined,
		},
	};
}
