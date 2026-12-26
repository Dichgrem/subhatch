/**
 * subhatch — Token management (subscription, scoped tokens, dedicated/pool groups)
 */

import { isKnownCountry } from "./country.js";
import {
	findAssignableNode,
	findDedicatedConflict,
	findOwnerConflict,
	getTokens,
	resolveLegacyNodes,
	resolveTokenSelection,
	saveTokens,
	tokenKind,
} from "./selection.js";
import {
	appendAudit,
	checkBrute,
	clientIP,
	getNodes,
	getSessionToken,
	getSubToken,
	isValidNode,
	jsonResp,
	parseEnvNodes,
	randomToken,
	recordBrute,
	setSubToken,
	textResp,
	toBase64,
	validateSession,
} from "./shared.js";
import { getUpstreamUrls } from "./upstream.js";

const MAX_OWNER = 100;
const MAX_NAME = 120;
const MAX_REMARK = 500;

function cleanText(value, max) {
	return String(value == null ? "" : value)
		.trim()
		.slice(0, max);
}

async function listAllLocalNodes(env) {
	const envNodes = parseEnvNodes(env.VLESS_NODES);
	const stored = await getNodes(env.store);
	return [...envNodes, ...stored].filter(Boolean);
}

async function resolvedCountFor(env, config) {
	if (tokenKind(config) === "nodes") return (config.nodes || []).length;
	const res = await resolveTokenSelection(env.store, config, {
		refresh: false,
	});
	return res.nodes.length;
}

// ── Handlers ──
export async function handleSubToken(req, env) {
	const token = getSessionToken(req);
	if (!(await validateSession(env.store, token))) {
		return jsonResp({ error: "Unauthorized" }, 401);
	}
	const newToken = randomToken(16);
	await setSubToken(env.store, newToken);
	await appendAudit(env.store, "token-rotate", clientIP(req), "primary");
	return jsonResp({ token: newToken });
}

export async function handleSub(req, env) {
	const url = new URL(req.url);
	const t = url.searchParams.get("token") || "";
	const primary = await getSubToken(env.store, env.SUB_TOKEN);
	const scoped = await getTokens(env.store);

	let allowed;
	let who = "";
	let tokenConfig = null;

	// 判定访问权限：主 token 存在时强制鉴权（requireToken）；否则无 token 匿名放行（public）
	const requireToken = Boolean(primary);
	if (requireToken && !t) return textResp("Unauthorized", 401);

	if (primary && t === primary) {
		allowed = "all";
		who = "primary";
	} else if (t && scoped[t]) {
		tokenConfig = scoped[t];
		allowed = scoped[t].nodes || [];
		who = scoped[t].name || t.slice(0, 8);
	} else if (!requireToken && !t) {
		allowed = "all";
		who = "public";
	} else {
		const ip = clientIP(req);
		const brute = await checkBrute(env.store, ip);
		if (brute.blocked) {
			await appendAudit(env.store, "blocked", ip, "sub", "WARN");
			return textResp("Too many requests", 429);
		}
		await recordBrute(env.store, ip);
		return textResp("Unauthorized", 401);
	}

	const all = await listAllLocalNodes(env);
	let selected;
	let upstreamWarning = "";

	if (tokenConfig && tokenKind(tokenConfig) !== "nodes") {
		const res = await resolveTokenSelection(env.store, tokenConfig, {
			refresh: url.searchParams.get("refresh") !== "0",
		});
		selected = res.nodes;
		upstreamWarning = res.warning || "";
	} else if (allowed === "all") {
		selected = all;
	} else {
		selected = resolveLegacyNodes(all, allowed);
	}

	const subIP = clientIP(req);
	await appendAudit(
		env.store,
		"sub",
		subIP,
		`${who}: ${selected.length} nodes`,
	);

	const headers = {
		"Content-Type": "text/plain; charset=utf-8",
		"Profile-Update-Interval": "24",
		"Cache-Control": "no-store",
	};
	if (upstreamWarning) headers["X-Upstream-Warning"] = upstreamWarning;

	if (selected.length === 0) {
		return textResp("", 200, headers);
	}

	const content = toBase64(selected.join("\n"));
	return textResp(content, 200, headers);
}

export async function handleSubUrl(req, env) {
	const token = getSessionToken(req);
	if (!(await validateSession(env.store, token))) {
		return jsonResp({ error: "Unauthorized" }, 401);
	}
	const subToken = await getSubToken(env.store, env.SUB_TOKEN);
	const base = new URL(req.url).origin;
	const subPath = subToken
		? `/sub?token=${encodeURIComponent(subToken)}`
		: "/sub";
	return jsonResp({ url: base + subPath });
}

export async function handleGetTokens(req, env) {
	const token = getSessionToken(req);
	if (!(await validateSession(env.store, token))) {
		return jsonResp({ error: "Unauthorized" }, 401);
	}
	const primary = await getSubToken(env.store, env.SUB_TOKEN);
	const tokens = await getTokens(env.store);
	const withCounts = {};
	for (const [key, config] of Object.entries(tokens)) {
		withCounts[key] = {
			...config,
			resolvedCount: await resolvedCountFor(env, config),
		};
	}
	return jsonResp({ primary, tokens: withCounts });
}

function validateTokenText(body, { requireOwner = false } = {}) {
	const name = cleanText(body.name, MAX_NAME);
	const owner = cleanText(body.owner, MAX_OWNER);
	const remark = cleanText(body.remark, MAX_REMARK);
	if (requireOwner && !owner) return { error: "owner required" };
	return { name, owner, remark };
}

export async function handleCreateToken(req, env) {
	const token = getSessionToken(req);
	if (!(await validateSession(env.store, token))) {
		return jsonResp({ error: "Unauthorized" }, 401);
	}
	let body;
	try {
		body = await req.json();
	} catch {
		return jsonResp({ error: "Invalid JSON" }, 400);
	}
	body = body || {};
	const kind = body.kind || "nodes";
	if (!["nodes", "dedicated", "pool"].includes(kind)) {
		return jsonResp({ error: "Invalid token kind" }, 400);
	}

	const tokens = await getTokens(env.store);
	const newToken = randomToken(24);

	if (kind === "nodes") {
		const nodes = Array.isArray(body.nodes)
			? body.nodes.filter((n) => typeof n === "string" && isValidNode(n))
			: [];
		const text = validateTokenText(body);
		tokens[newToken] = {
			kind: "nodes",
			name: text.name,
			owner: text.owner,
			remark: text.remark,
			nodes,
		};
		await saveTokens(env.store, tokens);
		await appendAudit(
			env.store,
			"token-create",
			clientIP(req),
			text.name || "scoped",
		);
		return jsonResp({
			token: newToken,
			...tokens[newToken],
			resolvedCount: await resolvedCountFor(env, tokens[newToken]),
		});
	}

	if (kind === "dedicated") {
		const text = validateTokenText(body, { requireOwner: true });
		if (text.error) return jsonResp({ error: text.error }, 400);
		const sourceHash = cleanText(body.sourceHash, 64);
		const nodeName = cleanText(body.nodeName, 300);
		if (!sourceHash || !nodeName) {
			return jsonResp({ error: "sourceHash and nodeName required" }, 400);
		}
		const found = await findAssignableNode(env.store, sourceHash, nodeName);
		if (found.error)
			return jsonResp({ error: found.error }, found.status || 400);
		const nodeConflict = findDedicatedConflict(tokens, sourceHash, nodeName);
		if (nodeConflict) return jsonResp({ error: "Node already assigned" }, 409);
		const ownerConflict = findOwnerConflict(tokens, text.owner);
		if (ownerConflict) {
			return jsonResp(
				{ error: "Owner already has an active dedicated token" },
				409,
			);
		}
		const config = {
			kind: "dedicated",
			name: text.name || text.owner,
			owner: text.owner,
			remark: text.remark,
			sourceHash,
			nodeName,
			country: found.country,
			createdAt: Date.now(),
		};
		tokens[newToken] = config;
		await saveTokens(env.store, tokens);
		await appendAudit(
			env.store,
			"token-create",
			clientIP(req),
			`dedicated:${config.country}:${config.name}`,
		);
		return jsonResp({
			token: newToken,
			...config,
			resolvedCount: await resolvedCountFor(env, config),
		});
	}

	// pool
	const text = validateTokenText(body);
	const sourceHashes = Array.isArray(body.sources)
		? [
				...new Set(
					body.sources.map((s) => String(s || "").trim()).filter(Boolean),
				),
			]
		: [];
	if (sourceHashes.length === 0) {
		return jsonResp({ error: "sources required" }, 400);
	}
	const urls = await getUpstreamUrls(env.store);
	if (sourceHashes.some((h) => !urls.some((u) => u.hash === h))) {
		return jsonResp({ error: "Unknown upstream source" }, 400);
	}
	let country = cleanText(body.country, 8).toUpperCase();
	if (country) {
		if (!isKnownCountry(country)) {
			return jsonResp({ error: "Invalid country code" }, 400);
		}
	} else {
		country = null;
	}
	const config = {
		kind: "pool",
		name: text.name || (country ? `Pool ${country}` : "Pool"),
		owner: text.owner,
		remark: text.remark,
		sources: sourceHashes,
		country,
		createdAt: Date.now(),
	};
	tokens[newToken] = config;
	await saveTokens(env.store, tokens);
	await appendAudit(
		env.store,
		"token-create",
		clientIP(req),
		`pool:${country || "ALL"}:${config.name}`,
	);
	return jsonResp({
		token: newToken,
		...config,
		resolvedCount: await resolvedCountFor(env, config),
	});
}

export async function handleUpdateToken(req, env) {
	const session = getSessionToken(req);
	if (!(await validateSession(env.store, session))) {
		return jsonResp({ error: "Unauthorized" }, 401);
	}
	let body;
	try {
		body = await req.json();
	} catch {
		return jsonResp({ error: "Invalid JSON" }, 400);
	}

	const { token } = body || {};
	if (!token) return jsonResp({ error: "token required" }, 400);

	const tokens = await getTokens(env.store);
	if (!tokens[token]) return jsonResp({ error: "Token not found" }, 404);
	const config = tokens[token];
	const kind = tokenKind(config);

	if (body.kind !== undefined && body.kind !== kind) {
		return jsonResp({ error: "Token kind cannot be changed" }, 400);
	}
	if (body.name !== undefined) config.name = cleanText(body.name, MAX_NAME);
	if (body.owner !== undefined) {
		const owner = cleanText(body.owner, MAX_OWNER);
		if (kind === "dedicated") {
			if (!owner) return jsonResp({ error: "owner required" }, 400);
			const conflict = findOwnerConflict(tokens, owner, token);
			if (conflict) {
				return jsonResp(
					{ error: "Owner already has an active dedicated token" },
					409,
				);
			}
		}
		config.owner = owner;
	}
	if (body.remark !== undefined)
		config.remark = cleanText(body.remark, MAX_REMARK);

	if (kind === "nodes") {
		if (body.nodes !== undefined) {
			if (!Array.isArray(body.nodes))
				return jsonResp({ error: "nodes must be an array" }, 400);
			config.nodes = body.nodes.filter(
				(n) => typeof n === "string" && isValidNode(n),
			);
		}
	} else if (kind === "pool") {
		if (body.sources !== undefined) {
			if (!Array.isArray(body.sources))
				return jsonResp({ error: "sources must be an array" }, 400);
			const sources = [
				...new Set(
					body.sources.map((s) => String(s || "").trim()).filter(Boolean),
				),
			];
			if (sources.length === 0) {
				return jsonResp({ error: "sources required" }, 400);
			}
			const urls = await getUpstreamUrls(env.store);
			if (sources.some((h) => !urls.some((u) => u.hash === h))) {
				return jsonResp({ error: "Unknown upstream source" }, 400);
			}
			config.sources = sources;
		}
		if (body.country !== undefined) {
			const country = cleanText(body.country, 8).toUpperCase();
			if (country && !isKnownCountry(country)) {
				return jsonResp({ error: "Invalid country code" }, 400);
			}
			config.country = country || null;
		}
	} else if (kind === "dedicated") {
		if (
			(body.nodeName !== undefined && body.nodeName !== config.nodeName) ||
			(body.sourceHash !== undefined && body.sourceHash !== config.sourceHash)
		) {
			return jsonResp({ error: "Recreate token to change assigned node" }, 400);
		}
	}

	await saveTokens(env.store, tokens);
	await appendAudit(
		env.store,
		"token-update",
		clientIP(req),
		token.slice(0, 8),
	);
	return jsonResp({
		token,
		...config,
		resolvedCount: await resolvedCountFor(env, config),
	});
}

export async function handleRotateToken(req, env) {
	const session = getSessionToken(req);
	if (!(await validateSession(env.store, session))) {
		return jsonResp({ error: "Unauthorized" }, 401);
	}
	let body;
	try {
		body = await req.json();
	} catch {
		return jsonResp({ error: "Invalid JSON" }, 400);
	}

	const old = body?.token;
	if (!old) return jsonResp({ error: "token required" }, 400);

	const tokens = await getTokens(env.store);
	if (!tokens[old]) return jsonResp({ error: "Token not found" }, 404);

	const config = tokens[old];
	const fresh = randomToken(24);
	// Preserve token ordering so rotating one group does not move its row.
	const nextTokens = {};
	for (const [key, value] of Object.entries(tokens)) {
		if (key === old) nextTokens[fresh] = config;
		else nextTokens[key] = value;
	}
	await saveTokens(env.store, nextTokens);
	await appendAudit(
		env.store,
		"token-rotate",
		clientIP(req),
		config.name || old.slice(0, 8),
	);
	return jsonResp({
		token: fresh,
		...config,
		resolvedCount: await resolvedCountFor(env, config),
	});
}

export async function handleDeleteToken(req, env) {
	const session = getSessionToken(req);
	if (!(await validateSession(env.store, session))) {
		return jsonResp({ error: "Unauthorized" }, 401);
	}
	const url = new URL(req.url);
	const t = url.searchParams.get("token");
	if (!t) return jsonResp({ error: "token query param required" }, 400);

	const tokens = await getTokens(env.store);
	if (!tokens[t]) return jsonResp({ error: "Token not found" }, 404);

	const removed = tokens[t];
	delete tokens[t];
	await saveTokens(env.store, tokens);
	await appendAudit(
		env.store,
		"token-delete",
		clientIP(req),
		removed?.name || t.slice(0, 8),
	);
	return jsonResp({ ok: true });
}
