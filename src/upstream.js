/**
 * subhatch — Upstream subscription management
 */

import { analyzeNode, isPseudoNodeName } from "./country.js";
import { MIHOMO_SCHEMES } from "./export.js";
import {
	appendAudit,
	clientIP,
	decodeBase64Utf8,
	getScheme,
	getSessionToken,
	isPrivateHost,
	isValidNode,
	jsonResp,
	KV_UPSTREAM_KEY,
	KV_UPSTREAM_PFX,
	sha256,
	validateSession,
} from "./shared.js";

// ── Upstream storage ──
export async function getUpstreamUrls(store) {
	const raw = await store.get(KV_UPSTREAM_KEY);
	return raw ? JSON.parse(raw) : [];
}

export async function saveUpstreamUrls(store, entries) {
	await store.set(KV_UPSTREAM_KEY, JSON.stringify(entries));
}

export async function getUpstreamNodes(store, hash) {
	const raw = await store.get(KV_UPSTREAM_PFX + hash);
	return raw ? JSON.parse(raw) : [];
}

async function saveUpstreamNodes(store, hash, nodes) {
	await store.set(KV_UPSTREAM_PFX + hash, JSON.stringify(nodes));
}

export async function loadAllUpstreamNodes(store) {
	const urls = await getUpstreamUrls(store);
	const all = [];
	for (const u of urls) {
		if (!u.hash) continue;
		const nodes = await getUpstreamNodes(store, u.hash);
		all.push(...nodes);
	}
	return all;
}

function sourceLabel(url) {
	try {
		return new URL(url).host;
	} catch {
		return "upstream";
	}
}

function entryLabel(u) {
	return u.name || sourceLabel(u.url);
}

// ── Format detection & parsing ──
const SCHEME_LINE_RE = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//;

function splitLines(text) {
	return String(text || "")
		.split(/[\r\n|]+/)
		.map((l) => l.trim())
		.filter(Boolean);
}

function looksLikeYaml(text) {
	return /(^|\n)\s*(proxies|proxy-groups|proxy-providers)\s*:/i.test(text);
}

function looksLikeHtml(text) {
	const head = text.trim().slice(0, 1024);
	return (
		/^<!doctype\s+html/i.test(head) ||
		/^<html[\s>]/i.test(head) ||
		/^<(head|body)[\s>]/i.test(head)
	);
}

function emptyFormatError(message, kind = "unsupported-format") {
	return { ok: false, errorKind: kind, error: message };
}

/**
 * Inspect a subscription body and return its format and parsed node lines.
 * Supported: plain URI list, base64/base64url URI list.
 * Other formats are detected only to produce a clear error.
 */
export function parseUpstreamContent(raw) {
	const text = String(raw || "").trim();
	if (!text) return emptyFormatError("Empty subscription response", "empty");

	if (looksLikeHtml(text)) {
		return {
			...emptyFormatError(
				"Detected HTML response (login/error page), not a subscription. Check the upstream URL.",
			),
			format: "html",
		};
	}

	if (/^[[{]/.test(text)) {
		try {
			const parsed = JSON.parse(text);
			if (parsed && (parsed.outbounds || parsed.endpoints)) {
				return {
					...emptyFormatError(
						"Detected sing-box JSON subscription; only plain/base64 URI lists are supported. Use the airport's generic/V2Ray subscription URL.",
					),
					format: "sing-box-json",
				};
			}
			if (parsed && (parsed.proxies || parsed["proxy-groups"])) {
				return {
					...emptyFormatError(
						"Detected Clash/Mihomo JSON subscription; only plain/base64 URI lists are supported. Use the airport's generic/V2Ray subscription URL.",
					),
					format: "clash-json",
				};
			}
		} catch {
			// not valid JSON, continue detection
		}
	}

	if (looksLikeYaml(text)) {
		return {
			...emptyFormatError(
				"Detected Clash/Mihomo YAML subscription; only plain/base64 URI lists are supported. Use the airport's generic/V2Ray subscription URL or add a separate GPT URI subscription as its own source.",
			),
			format: "clash-yaml",
		};
	}

	const plainLines = splitLines(text);
	const plainSchemeLines = plainLines.filter((l) => SCHEME_LINE_RE.test(l));
	const plainValid = plainLines.filter(isValidNode);
	if (plainValid.length > 0) {
		return {
			ok: true,
			format: "uri-list",
			schemeLines: plainSchemeLines,
			validLines: plainValid,
		};
	}
	if (plainSchemeLines.length > 0) {
		return {
			ok: true,
			format: "uri-list",
			schemeLines: plainSchemeLines,
			validLines: [],
		};
	}

	// Try base64/base64url. Do not rely on atob's Latin-1 result for UTF-8 names.
	try {
		const decoded = decodeBase64Utf8(text);
		if (decoded && decoded !== text) {
			if (looksLikeYaml(decoded)) {
				return {
					...emptyFormatError(
						"Detected Clash/Mihomo YAML subscription; only plain/base64 URI lists are supported. Use the airport's generic/V2Ray subscription URL.",
					),
					format: "clash-yaml",
				};
			}
			const lines = splitLines(decoded);
			const schemeLines = lines.filter((l) => SCHEME_LINE_RE.test(l));
			const validLines = lines.filter(isValidNode);
			if (validLines.length > 0 || schemeLines.length > 0) {
				return {
					ok: true,
					format: "base64-uri",
					schemeLines,
					validLines,
				};
			}
		}
	} catch {
		// not base64
	}

	return {
		...emptyFormatError(
			"No supported proxy URIs found in subscription (expected plain/base64 URI list)",
		),
		format: "unknown",
	};
}

function summarizeProtocols(schemeLines) {
	const protocols = {};
	const unsupportedProtocols = {};
	let mihomoSupported = 0;
	for (const line of schemeLines) {
		const scheme = getScheme(line);
		if (!scheme) continue;
		protocols[scheme] = (protocols[scheme] || 0) + 1;
		if (MIHOMO_SCHEMES.has(scheme) && isValidNode(line)) {
			mihomoSupported++;
		} else {
			unsupportedProtocols[scheme] = (unsupportedProtocols[scheme] || 0) + 1;
		}
	}
	return { protocols, unsupportedProtocols, mihomoSupported };
}

function cleanValidLines(validLines) {
	const seen = new Set();
	const nodes = [];
	let pseudoCount = 0;
	for (const line of validLines) {
		const trimmed = line.trim();
		if (!trimmed || seen.has(trimmed)) continue;
		seen.add(trimmed);
		const name = analyzeNode(trimmed).name;
		if (isPseudoNodeName(name)) {
			pseudoCount++;
			continue;
		}
		nodes.push(trimmed);
	}
	return { nodes, pseudoCount, duplicateCount: validLines.length - seen.size };
}

function setSyncError(entry, patch) {
	entry.lastError = patch.error;
	entry.lastErrorKind = patch.errorKind || "error";
	entry.lastErrorAt = Date.now();
	if (patch.format) entry.lastFormat = patch.format;
	if (patch.httpStatus != null) entry.lastHttpStatus = patch.httpStatus;
}

// ── Sync ──
export async function syncOneUpstream(u, store) {
	try {
		const syncUrl = new URL(u.url);
		if (syncUrl.protocol !== "https:" && syncUrl.protocol !== "http:") {
			throw Object.assign(new Error("disallowed scheme"), {
				errorKind: "invalid-url",
			});
		}
		if (isPrivateHost(syncUrl.hostname)) {
			throw Object.assign(new Error("private host not allowed"), {
				errorKind: "ssrf",
			});
		}
		let r;
		try {
			r = await fetch(u.url, { signal: AbortSignal.timeout(10_000) });
		} catch (e) {
			const msg =
				e.name === "TimeoutError" || e.name === "AbortError"
					? "timeout after 10s"
					: e.message || "fetch failed";
			throw Object.assign(new Error(msg), { errorKind: "timeout" });
		}
		if (!r.ok) {
			throw Object.assign(new Error(`HTTP ${r.status}`), {
				errorKind: "http-error",
				httpStatus: r.status,
			});
		}
		const raw = (await r.text()).trim();
		const parsed = parseUpstreamContent(raw);
		if (!parsed.ok) {
			setSyncError(u, {
				error: parsed.error,
				errorKind: parsed.errorKind,
				format: parsed.format,
				httpStatus: r.status,
			});
			return {
				ok: false,
				error: parsed.error,
				errorKind: parsed.errorKind,
				format: parsed.format,
				httpStatus: r.status,
			};
		}

		const cleaned = cleanValidLines(parsed.validLines || []);
		const stats = summarizeProtocols(cleaned.nodes);
		for (const line of parsed.schemeLines || []) {
			if (isValidNode(line)) continue;
			const scheme = getScheme(line);
			if (!scheme) continue;
			stats.unsupportedProtocols[scheme] =
				(stats.unsupportedProtocols[scheme] || 0) + 1;
		}
		if (cleaned.nodes.length === 0) {
			const unsupported = Object.entries(stats.unsupportedProtocols)
				.map(([s, n]) => `${s}:${n}`)
				.join(", ");
			const msg = unsupported
				? `No supported proxy protocols found (unsupported: ${unsupported})`
				: "No valid proxy nodes found in subscription";
			setSyncError(u, {
				error: msg,
				errorKind: "no-valid-nodes",
				format: parsed.format,
				httpStatus: r.status,
			});
			return {
				ok: false,
				error: msg,
				errorKind: "no-valid-nodes",
				format: parsed.format,
				httpStatus: r.status,
			};
		}

		await saveUpstreamNodes(store, u.hash, cleaned.nodes);
		u.lastSync = Date.now();
		u.lastError = null;
		u.lastErrorKind = null;
		u.lastErrorAt = null;
		u.lastFormat = parsed.format;
		u.lastHttpStatus = r.status;
		u.nodeCount = cleaned.nodes.length;
		u.protocols = stats.protocols;
		u.unsupportedProtocols = stats.unsupportedProtocols;
		u.mihomoSupported = stats.mihomoSupported;
		u.filteredPseudo = cleaned.pseudoCount;
		u.duplicateCount = cleaned.duplicateCount;
		return {
			ok: true,
			count: cleaned.nodes.length,
			format: parsed.format,
			protocols: stats.protocols,
			unsupportedProtocols: stats.unsupportedProtocols,
			mihomoSupported: stats.mihomoSupported,
			filteredPseudo: cleaned.pseudoCount,
			duplicateCount: cleaned.duplicateCount,
		};
	} catch (e) {
		const message =
			e.name === "TimeoutError" || e.name === "AbortError"
				? "timeout after 10s"
				: e.message || "sync failed";
		setSyncError(u, {
			error: message,
			errorKind: e.errorKind || "network",
			httpStatus: e.httpStatus,
		});
		return { ok: false, error: message, errorKind: e.errorKind || "network" };
	}
}

// Serialize sync operations so concurrent client fetches do not hammer upstreams.
let syncChain = Promise.resolve();

export function enqueueSync(task) {
	const p = syncChain.then(task, task);
	syncChain = p.catch(() => {});
	return p;
}

/** Sync selected (or all) sources that are due. `force` ignores the interval. */
export async function syncUpstreamSources(store, hashes = null, opts = {}) {
	const { force = false, minInterval = 60 * 1000 } = opts;
	return enqueueSync(async () => {
		const urls = await getUpstreamUrls(store);
		const wanted = hashes ? new Set(hashes) : null;
		const due = urls.filter(
			(u) =>
				u.hash &&
				(!wanted || wanted.has(u.hash)) &&
				(force || Date.now() - (u.lastSync || 0) > minInterval),
		);
		const results = [];
		await Promise.all(
			due.map(async (u) => {
				const r = await syncOneUpstream(u, store);
				results.push({ hash: u.hash, label: entryLabel(u), ...r });
			}),
		);
		if (due.length > 0) await saveUpstreamUrls(store, urls);
		const failed = results.filter((r) => !r.ok);
		const warning =
			failed.length > 0
				? `${failed.map((r) => r.label).join(", ")} upstream source failed to sync, serving cached nodes`
				: "";
		return { results, failed: failed.length, warning };
	});
}

/** Snapshot sync metadata for a single admin sync / add response. */
export function upstreamPublicEntry(u) {
	return {
		name: u.name,
		url: u.url,
		hash: u.hash,
		lastSync: u.lastSync,
		lastError: u.lastError,
		lastErrorKind: u.lastErrorKind,
		lastFormat: u.lastFormat,
		lastHttpStatus: u.lastHttpStatus,
		lastErrorAt: u.lastErrorAt,
		nodeCount: u.nodeCount,
		protocols: u.protocols,
		unsupportedProtocols: u.unsupportedProtocols,
		mihomoSupported: u.mihomoSupported,
		filteredPseudo: u.filteredPseudo,
		duplicateCount: u.duplicateCount,
	};
}

// ── Handlers ──
export async function handleGetUpstream(req, env) {
	const token = getSessionToken(req);
	if (!(await validateSession(env.store, token)))
		return jsonResp({ error: "Unauthorized" }, 401);
	const urls = await getUpstreamUrls(env.store);
	return jsonResp({ urls });
}

export async function handleAddUpstream(req, env) {
	const token = getSessionToken(req);
	if (!(await validateSession(env.store, token)))
		return jsonResp({ error: "Unauthorized" }, 401);
	let body;
	try {
		body = await req.json();
	} catch {
		return jsonResp({ error: "Invalid JSON" }, 400);
	}
	const url = (body.url || "").trim();
	const name = (body.name || "").trim();
	if (!url) return jsonResp({ error: "url required" }, 400);
	const hash = (await sha256(url)).slice(0, 16);
	const urls = await getUpstreamUrls(env.store);
	if (urls.some((u) => u.hash === hash))
		return jsonResp({ error: "Duplicate URL" }, 409);

	const entry = {
		name,
		url,
		hash,
		lastSync: 0,
		lastError: null,
		lastErrorKind: null,
		lastErrorAt: null,
		lastFormat: null,
		lastHttpStatus: null,
		nodeCount: 0,
		protocols: {},
		unsupportedProtocols: {},
		mihomoSupported: 0,
		filteredPseudo: 0,
		duplicateCount: 0,
	};
	await syncOneUpstream(entry, env.store);
	urls.push(entry);
	await saveUpstreamUrls(env.store, urls);
	await appendAudit(
		env.store,
		"upstream-add",
		clientIP(req),
		name || sourceLabel(url),
	);
	return jsonResp({ entry, ok: true });
}

export async function handleDeleteUpstream(req, env) {
	const token = getSessionToken(req);
	if (!(await validateSession(env.store, token)))
		return jsonResp({ error: "Unauthorized" }, 401);
	const idx = parseInt(new URL(req.url).searchParams.get("id"), 10);
	if (!Number.isFinite(idx))
		return jsonResp({ error: "id query param required" }, 400);
	const urls = await getUpstreamUrls(env.store);
	if (idx < 0 || idx >= urls.length)
		return jsonResp({ error: "Invalid index" }, 400);
	const removed = urls.splice(idx, 1)[0];
	if (removed.hash) await saveUpstreamNodes(env.store, removed.hash, []);
	await saveUpstreamUrls(env.store, urls);
	await appendAudit(
		env.store,
		"upstream-delete",
		clientIP(req),
		removed.name || sourceLabel(removed.url),
	);
	return jsonResp({ ok: true });
}

export async function handleSyncUpstream(req, env) {
	const token = getSessionToken(req);
	if (!(await validateSession(env.store, token)))
		return jsonResp({ error: "Unauthorized" }, 401);
	const idx = parseInt(new URL(req.url).searchParams.get("id"), 10);
	const urls = await getUpstreamUrls(env.store);
	if (Number.isFinite(idx)) {
		if (idx < 0 || idx >= urls.length)
			return jsonResp({ error: "Invalid index" }, 400);
		const r = await syncOneUpstream(urls[idx], env.store);
		await saveUpstreamUrls(env.store, urls);
		await appendAudit(
			env.store,
			"upstream-sync",
			clientIP(req),
			r.ok ? `ok:${r.count}` : `err:${r.error}`,
		);
		return jsonResp(r);
	}
	const results = [];
	for (const u of urls) {
		const r = await syncOneUpstream(u, env.store);
		results.push({ name: u.name, ...r });
	}
	await saveUpstreamUrls(env.store, urls);
	await appendAudit(
		env.store,
		"upstream-sync",
		clientIP(req),
		`all:${results.length}`,
		results.some((r) => !r.ok) ? "ERROR" : "INFO",
	);
	return jsonResp({ results });
}
