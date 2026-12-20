/**
 * Node.js adapter — self-hosted / Docker
 *
 * Uses a local JSON file as KV store (no Redis required).
 * For production self-hosting, swap makeFileStore() with makeRedisStore().
 *
 * Usage:
 *   ADMIN_PASSWORD=changeme SUB_TOKEN=mysecret node api/node.js
 *
 * Environment variables:
 *   ADMIN_PASSWORD   — required
 *   SUB_TOKEN        — optional
 *   UPLOAD_TOKEN     — optional, enables POST /api/upload
 *   VLESS_NODES      — optional, pipe/newline separated
 *   PORT             — default 3000
 *   DATA_FILE        — path to JSON store, default ./data.json
 */

import fs from "node:fs/promises";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { handleRequest } from "../src/core.js";

const MAX_BODY = 1 * 1024 * 1024; // 1 MB

// ─── File-based KV store ──────────────────────────────────────────────────────
const DATA_FILE =
	process.env.DATA_FILE ?? path.join(process.cwd(), "data.json");

let _db = null;
let _readLock = null;
let _writeLock = null;

async function loadDB() {
	if (_db) return _db;
	if (_readLock) return _readLock;
	_readLock = (async () => {
		if (_db) return _db;
		try {
			const raw = await fs.readFile(DATA_FILE, "utf8");
			_db = JSON.parse(raw);
		} catch {
			_db = {};
		}
		return _db;
	})();
	try {
		return await _readLock;
	} finally {
		_readLock = null;
	}
}

async function saveDB() {
	// Serialize writes to avoid race conditions between concurrent requests
	const prev = _writeLock;
	let next;
	_writeLock = new Promise((res) => (next = res));
	if (prev) await prev;
	try {
		await fs.writeFile(DATA_FILE, JSON.stringify(_db, null, 2), {
			encoding: "utf8",
			mode: 0o600,
		});
		try {
			await fs.chmod(DATA_FILE, 0o600);
		} catch {}
	} finally {
		next();
	}
}

function makeFileStore() {
	return {
		async get(key) {
			const db = await loadDB();
			const entry = db[key];
			if (!entry) return null;
			if (entry.exp && Date.now() > entry.exp) {
				delete db[key];
				await saveDB();
				return null;
			}
			return entry.val;
		},
		async set(key, value, ttlSeconds) {
			const db = await loadDB();
			db[key] = {
				val: String(value),
				exp: ttlSeconds ? Date.now() + ttlSeconds * 1000 : null,
			};
			await saveDB();
		},
		async del(key) {
			const db = await loadDB();
			delete db[key];
			await saveDB();
		},
	};
}

// ─── Node.js Request → Web API Request adapter ───────────────────────────────
function firstHeader(value) {
	if (!value) return "";
	const raw = Array.isArray(value) ? value[0] : value;
	return String(raw).split(",")[0].trim();
}

function normalizeIP(ip) {
	const s = String(ip || "unknown").trim();
	return s.startsWith("::ffff:") ? s.slice(7) : s;
}

function nodeToWebRequest(req, body) {
	const host =
		firstHeader(req.headers["x-forwarded-host"]) ||
		req.headers.host ||
		`localhost:${process.env.PORT || 3000}`;
	const proto =
		firstHeader(req.headers["x-forwarded-proto"]).toLowerCase() === "https"
			? "https"
			: "http";
	const url = `${proto}://${host}${req.url}`;
	const headers = new Headers();
	for (const [k, v] of Object.entries(req.headers)) {
		if (typeof v === "string") headers.set(k, v);
		else if (Array.isArray(v)) for (const val of v) headers.append(k, val);
	}
	const remote = normalizeIP(req.socket.remoteAddress || "unknown");
	let clientAddr = remote;
	// Local reverse proxy (nginx/caddy on the same host): trust its forwarded IP.
	if (remote === "127.0.0.1" || remote === "::1") {
		const forwarded = firstHeader(req.headers["x-forwarded-for"]);
		if (forwarded) clientAddr = normalizeIP(forwarded);
	}
	headers.set("CF-Connecting-IP", clientAddr);
	return new Request(url, {
		method: req.method,
		headers,
		body: ["GET", "HEAD"].includes(req.method) ? null : body,
	});
}

// ─── Server ──────────────────────────────────────────────────────────────────
const store = makeFileStore();

const {
	ADMIN_PASSWORD,
	SUB_TOKEN,
	UPLOAD_TOKEN,
	VLESS_NODES,
	PORT = "3000",
} = process.env;

if (!ADMIN_PASSWORD) {
	console.error(
		"[subhatch] ERROR: ADMIN_PASSWORD environment variable is not set.",
	);
	process.exit(1);
}

const env = {
	ADMIN_PASSWORD,
	SUB_TOKEN: SUB_TOKEN || "",
	UPLOAD_TOKEN: UPLOAD_TOKEN || "",
	VLESS_NODES: VLESS_NODES || "",
	store,
};

const server = http.createServer(async (req, res) => {
	// Collect body with size limit
	const chunks = [];
	let size = 0;
	for await (const chunk of req) {
		size += chunk.length;
		if (size > MAX_BODY) {
			res.writeHead(413, { "Content-Type": "text/plain" });
			res.end("Payload too large");
			return;
		}
		chunks.push(chunk);
	}
	const body = chunks.length ? Buffer.concat(chunks) : null;

	const webReq = nodeToWebRequest(req, body);

	try {
		const webRes = await handleRequest(webReq, env);

		res.writeHead(webRes.status, Object.fromEntries(webRes.headers.entries()));
		const buf = await webRes.arrayBuffer();
		res.end(Buffer.from(buf));
	} catch (err) {
		console.error("[subhatch] Unhandled error:", err);
		res.writeHead(500, { "Content-Type": "text/plain" });
		res.end("Internal Server Error");
	}
});

server.listen(Number(PORT), () => {
	const addr = server.address();
	const port = addr.port;
	console.log(`[subhatch] Listening on port ${port}`);
	console.log(`[subhatch] Local URL: http://localhost:${port}/`);
	for (const entries of Object.values(os.networkInterfaces())) {
		for (const ni of entries || []) {
			if (!ni.internal && ni.family === "IPv4")
				console.log(`[subhatch] LAN URL:   http://${ni.address}:${port}/`);
		}
	}
	console.log(
		`[subhatch] Subscription auth: ${SUB_TOKEN ? "enabled (token required)" : "disabled (public)"}`,
	);
});
