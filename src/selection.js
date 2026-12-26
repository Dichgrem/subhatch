/**
 * subhatch — Shared token storage, upstream selection and inventory helpers.
 */

import { analyzeNode, countryInfo, isKnownCountry } from "./country.js";
import { isMihomoNodeSupported } from "./export.js";
import {
	getSessionToken,
	jsonResp,
	KV_TOKENS_KEY,
	validateSession,
} from "./shared.js";
import {
	getUpstreamNodes,
	getUpstreamUrls,
	syncUpstreamSources,
} from "./upstream.js";

export async function getTokens(store) {
	const raw = await store.get(KV_TOKENS_KEY);
	if (!raw) return {};
	try {
		return JSON.parse(raw);
	} catch {
		return {};
	}
}

export async function saveTokens(store, tokens) {
	await store.set(KV_TOKENS_KEY, JSON.stringify(tokens));
}

export function tokenKind(config) {
	const kind = config?.kind;
	if (kind === "dedicated" || kind === "pool" || kind === "nodes") return kind;
	return "nodes";
}

export function nodeKey(sourceHash, nodeName) {
	return `${sourceHash}\u0000${nodeName}`;
}

/** Map of dedicated reservations: nodeKey -> token config. */
export function occupiedDedicated(tokens) {
	const map = new Map();
	for (const [token, config] of Object.entries(tokens || {})) {
		if (
			tokenKind(config) === "dedicated" &&
			config.sourceHash &&
			config.nodeName
		) {
			map.set(nodeKey(config.sourceHash, config.nodeName), { token, config });
		}
	}
	return map;
}

export function findDedicatedConflict(
	tokens,
	sourceHash,
	nodeName,
	excludeToken = null,
) {
	for (const [token, config] of Object.entries(tokens || {})) {
		if (token === excludeToken) continue;
		if (
			tokenKind(config) === "dedicated" &&
			config.sourceHash === sourceHash &&
			config.nodeName === nodeName
		) {
			return { token, config };
		}
	}
	return null;
}

export function findOwnerConflict(tokens, owner, excludeToken = null) {
	const normalized = String(owner || "")
		.trim()
		.toLowerCase();
	if (!normalized) return null;
	for (const [token, config] of Object.entries(tokens || {})) {
		if (token === excludeToken) continue;
		if (
			tokenKind(config) === "dedicated" &&
			String(config.owner || "")
				.trim()
				.toLowerCase() === normalized
		) {
			return { token, config };
		}
	}
	return null;
}

/** Deduplicate and keep only usable Mihomo nodes, excluding reserved dedicated nodes. */
export function filterPoolNodes(
	nodes,
	{ country = null, occupied = new Map(), sourceHash } = {},
) {
	const out = [];
	for (const uri of nodes || []) {
		const info = analyzeNode(uri);
		if (info.pseudo) continue;
		if (country && info.country.code !== country) continue;
		if (!isMihomoNodeSupported(uri)) continue;
		if (occupied.has(nodeKey(sourceHash, info.name))) continue;
		out.push(uri);
	}
	return out;
}

export async function prepareUpstreamSources(
	store,
	hashes,
	{ refresh = true } = {},
) {
	const urls = await getUpstreamUrls(store);
	const validHashes = [...new Set((hashes || []).filter(Boolean))].filter((h) =>
		urls.some((u) => u.hash === h),
	);
	let sync = { results: [], failed: 0, warning: "" };
	if (refresh && validHashes.length > 0) {
		sync = await syncUpstreamSources(store, validHashes);
	}
	const bySource = {};
	for (const hash of validHashes) {
		bySource[hash] = await getUpstreamNodes(store, hash);
	}
	return { urls, validHashes, bySource, warning: sync.warning, sync };
}

/**
 * Resolve a non-legacy token (dedicated or pool) against upstream cache.
 * Dedicated: exactly one sourceHash + nodeName; missing/duplicate -> empty degraded.
 * Pool: selected sources filtered by optional country, excluding dedicated reservations.
 */
export async function resolveTokenSelection(store, config, options = {}) {
	const kind = tokenKind(config);
	const refresh = options.refresh !== false;

	if (kind === "dedicated") {
		const sourceHash = config.sourceHash;
		if (!sourceHash || !config.nodeName) {
			return {
				nodes: [],
				warning: "",
				degraded: true,
				error: "Invalid dedicated token",
			};
		}
		const prep = await prepareUpstreamSources(store, [sourceHash], { refresh });
		if (!prep.validHashes.includes(sourceHash)) {
			return {
				nodes: [],
				warning: prep.warning,
				degraded: true,
				error: "Upstream source not found",
			};
		}
		const matches = (prep.bySource[sourceHash] || []).filter(
			(uri) => analyzeNode(uri).name === config.nodeName,
		);
		if (matches.length === 0) {
			return {
				nodes: [],
				warning: prep.warning,
				degraded: true,
				error: "Assigned upstream node unavailable",
			};
		}
		if (matches.length > 1) {
			return {
				nodes: [],
				warning: prep.warning,
				degraded: true,
				error: "Assigned upstream node name is duplicated",
			};
		}
		const uri = matches[0];
		const info = analyzeNode(uri);
		if (
			info.pseudo ||
			!isKnownCountry(info.country.code) ||
			!isMihomoNodeSupported(uri)
		) {
			return {
				nodes: [],
				warning: prep.warning,
				degraded: true,
				error: "Assigned upstream node is no longer usable",
			};
		}
		return {
			nodes: [uri],
			warning: prep.warning,
			degraded: false,
			error: null,
		};
	}

	if (kind === "pool") {
		const hashes = Array.isArray(config.sources) ? config.sources : [];
		const prep = await prepareUpstreamSources(store, hashes, { refresh });
		const tokens = await getTokens(store);
		const occupied = occupiedDedicated(tokens);
		const country = config.country || null;
		const out = [];
		for (const hash of prep.validHashes) {
			const nodes = prep.bySource[hash] || [];
			for (const uri of nodes) {
				const info = analyzeNode(uri);
				if (info.pseudo) continue;
				if (country && info.country.code !== country) continue;
				if (!isMihomoNodeSupported(uri)) continue;
				if (occupied.has(nodeKey(hash, info.name))) continue;
				out.push(uri);
			}
		}
		return { nodes: out, warning: prep.warning, degraded: false, error: null };
	}

	return { nodes: [], warning: "", degraded: false, error: null };
}

/** Legacy local nodes token selection. */
export function resolveLegacyNodes(allRegisteredNodes, allowedNodes) {
	return allRegisteredNodes.filter((n) => (allowedNodes || []).includes(n));
}

/** Validate one upstream node before creating/updating a dedicated token. */
export async function findAssignableNode(store, sourceHash, nodeName) {
	const urls = await getUpstreamUrls(store);
	const source = urls.find((u) => u.hash === sourceHash);
	if (!source) return { error: "Unknown upstream source", status: 400 };
	const nodes = await getUpstreamNodes(store, sourceHash);
	const matches = (nodes || []).filter(
		(uri) => analyzeNode(uri).name === nodeName,
	);
	if (matches.length === 0)
		return { error: "Node not found in source", status: 400 };
	if (matches.length > 1) {
		return {
			error: "Node name is duplicated in source; cannot assign uniquely",
			status: 409,
		};
	}
	const uri = matches[0];
	const info = analyzeNode(uri);
	if (info.pseudo)
		return { error: "Pseudo node cannot be assigned", status: 400 };
	if (!isKnownCountry(info.country.code)) {
		return {
			error: "Node country is unknown (unidentified); cannot assign",
			status: 400,
		};
	}
	if (!isMihomoNodeSupported(uri)) {
		return {
			error: `Protocol not supported by Mihomo export (${info.protocol || "unknown"})`,
			status: 400,
		};
	}
	return {
		uri,
		info,
		source,
		country: info.country.code,
	};
}

// ── Inventory ──
async function buildInventory(store) {
	const urls = await getUpstreamUrls(store);
	const tokens = await getTokens(store);
	const occupied = occupiedDedicated(tokens);
	const nodes = [];
	const countries = new Map();
	const unknownNames = [];
	const duplicateCounts = new Map();

	for (const u of urls) {
		const sourceNodes = await getUpstreamNodes(store, u.hash);
		const nameCounts = new Map();
		for (const uri of sourceNodes || []) {
			const info = analyzeNode(uri);
			if (info.pseudo) continue;
			nameCounts.set(info.name, (nameCounts.get(info.name) || 0) + 1);
		}
		for (const uri of sourceNodes || []) {
			const info = analyzeNode(uri);
			if (info.pseudo) continue;
			const duplicateName = (nameCounts.get(info.name) || 0) > 1;
			const supported = isMihomoNodeSupported(uri);
			const countryKnown = isKnownCountry(info.country.code);
			const assignedEntry = occupied.get(nodeKey(u.hash, info.name)) || null;
			const assignedTo = assignedEntry
				? {
						name: assignedEntry.config.name || "",
						owner: assignedEntry.config.owner || "",
						remark: assignedEntry.config.remark || "",
					}
				: null;
			let reason = "";
			if (duplicateName) reason = "Duplicate node name in source";
			else if (!countryKnown) reason = "Unidentified country";
			else if (!supported)
				reason = `Protocol not supported by Mihomo (${info.protocol || "unknown"})`;
			const eligible = !duplicateName && countryKnown && supported;
			const node = {
				sourceHash: u.hash,
				sourceName: u.name || "",
				nodeName: info.name,
				country: info.country,
				protocol: info.protocol,
				mihomoSupported: supported,
				duplicateName,
				eligible,
				reason,
				status: assignedEntry ? "assigned" : "free",
				assignedTo,
			};
			nodes.push(node);
			if (countryKnown) {
				const code = info.country.code;
				if (!countries.has(code)) {
					const meta = countryInfo(code);
					countries.set(code, {
						code,
						label: meta.label,
						flag: meta.flag,
						count: 0,
						free: 0,
						assigned: 0,
						bySource: {},
					});
				}
				const c = countries.get(code);
				c.count++;
				if (assignedEntry) c.assigned++;
				else c.free++;
				c.bySource[u.hash] = (c.bySource[u.hash] || 0) + 1;
			} else {
				unknownNames.push(info.name);
			}
		}
	}

	return { urls, tokens, nodes, countries, unknownNames, duplicateCounts };
}

export async function handleGetCountries(req, env) {
	const token = getSessionToken(req);
	if (!(await validateSession(env.store, token)))
		return jsonResp({ error: "Unauthorized" }, 401);
	const inv = await buildInventory(env.store);
	const countries = [...inv.countries.values()].sort(
		(a, b) => b.count - a.count || a.code.localeCompare(b.code),
	);
	return jsonResp({
		countries,
		unknown: {
			count: inv.unknownNames.length,
			samples: [...new Set(inv.unknownNames)].slice(0, 10),
		},
	});
}

export async function handleGetUpstreamNodes(req, env) {
	const token = getSessionToken(req);
	if (!(await validateSession(env.store, token)))
		return jsonResp({ error: "Unauthorized" }, 401);
	const url = new URL(req.url);
	const source = url.searchParams.get("source") || "";
	const country = (url.searchParams.get("country") || "").toUpperCase();
	const q = (url.searchParams.get("q") || "").trim().toLowerCase();
	const status = url.searchParams.get("status") || "all";
	const protocol = (url.searchParams.get("protocol") || "").toLowerCase();
	const page = Math.max(
		1,
		parseInt(url.searchParams.get("page") || "1", 10) || 1,
	);
	const pageSize = Math.min(
		500,
		Math.max(1, parseInt(url.searchParams.get("pageSize") || "200", 10) || 200),
	);
	const inv = await buildInventory(env.store);
	let nodes = inv.nodes;
	if (source) nodes = nodes.filter((n) => n.sourceHash === source);
	if (country === "ZZ") nodes = nodes.filter((n) => n.country.code === "ZZ");
	else if (country) nodes = nodes.filter((n) => n.country.code === country);
	if (q) {
		nodes = nodes.filter(
			(n) =>
				n.nodeName.toLowerCase().includes(q) ||
				(n.sourceName || "").toLowerCase().includes(q) ||
				(n.assignedTo?.owner || "").toLowerCase().includes(q),
		);
	}
	if (status === "free" || status === "assigned") {
		nodes = nodes.filter((n) => n.status === status);
	}
	if (protocol) nodes = nodes.filter((n) => n.protocol === protocol);
	const total = nodes.length;
	const start = (page - 1) * pageSize;
	const paged = nodes.slice(start, start + pageSize);
	return jsonResp({ nodes: paged, total, page, pageSize });
}
