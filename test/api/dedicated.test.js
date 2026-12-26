/**
 * API tests — country grouping, dedicated/pool tokens, exports.
 */
import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { startServer, cleanup, api } from "../lib/helpers.js";

const JP1 = "vless://11111111-1111-1111-1111-111111111111@1.2.3.4:443?encryption=none#%F0%9F%87%AF%F0%9F%87%B5%20%E4%B8%9C%E4%BA%AC-01";
const JP2 = "vless://22222222-2222-2222-2222-222222222222@1.2.3.5:443?encryption=none#%F0%9F%87%AF%F0%9F%87%B5%20%E4%B8%9C%E4%BA%AC-02";
const US1 = "trojan://pw@2.3.4.5:443#%F0%9F%87%BA%F0%9F%87%B8%20%E6%B4%9B%E6%9D%89%E7%9F%B6-01";
const UNKNOWN = "vless://33333333-3333-3333-3333-333333333333@1.3.3.3:443?encryption=none#%E8%8A%82%E7%82%B901";
const NAIVE = "naive://user:pass@6.6.6.6:443#%F0%9F%87%AF%F0%9F%87%B5%20%E4%B8%9C%E4%BA%AC-naive";
const PSEUDO = "vless://44444444-4444-4444-4444-444444444444@1.4.4.4:443?encryption=none#%E5%89%A9%E4%BD%99%E6%B5%81%E9%87%8F%EF%BC%9A100GB";

let baseUrl, token, mockServer, mockPort, sourceHash;
let nodes = [JP1, JP2, US1, UNKNOWN, NAIVE, PSEUDO];
let mockMode = "base64";

before(async () => {
	mockServer = http.createServer((req, res) => {
		if (req.url === "/clash") {
			res.writeHead(200, { "Content-Type": "text/yaml" });
			res.end("proxies:\n  - name: JP\n    type: vless\n");
			return;
		}
		if (req.url === "/html") {
			res.writeHead(200, { "Content-Type": "text/html" });
			res.end("<!DOCTYPE html><html><body>login</body></html>");
			return;
		}
		if (req.url === "/unauthorized") {
			res.writeHead(401);
			res.end("Unauthorized");
			return;
		}
		res.writeHead(200, { "Content-Type": "text/plain" });
		const body = nodes.join("\n");
		res.end(mockMode === "base64" ? Buffer.from(body, "utf8").toString("base64") : body);
	});
	await new Promise((r) => mockServer.listen(0, r));
	mockPort = mockServer.address().port;
	({ baseUrl } = await startServer());
	const login = await api("/api/login", {
		method: "POST", body: { password: "admin" }, baseUrl,
	});
	token = login.data.token;
});

after(async () => {
	await new Promise((r) => mockServer.close(r));
	await cleanup();
});

describe("country grouping and dedicated tokens", () => {
	it("syncs base64 upstream, filters pseudo nodes and reports protocols", async () => {
		const added = await api("/api/upstream", {
			method: "POST",
			token,
			body: { name: "AirportA", url: `http://localhost:${mockPort}/sub` },
			baseUrl,
		});
		assert.equal(added.status, 200);
		const entry = added.data.entry;
		sourceHash = entry.hash;
		assert.equal(entry.lastFormat, "base64-uri");
		assert.equal(entry.nodeCount, 5); // pseudo node filtered
		assert.equal(entry.protocols.vless, 3);
		assert.equal(entry.protocols.naive, 1);
		assert.equal(entry.mihomoSupported, 4);
		assert.equal(entry.unsupportedProtocols.naive, 1);
		assert.equal(entry.filteredPseudo, 1);
	});

	it("GET /api/countries returns country and unknown counts", async () => {
		const { status, data } = await api("/api/countries", { token, baseUrl });
		assert.equal(status, 200);
		const jp = data.countries.find((c) => c.code === "JP");
		const us = data.countries.find((c) => c.code === "US");
		assert.equal(jp.count, 3); // 2 vless + 1 naive
		assert.equal(jp.free, 3);
		assert.equal(us.count, 1);
		assert.equal(data.unknown.count, 1);
	});

	it("GET /api/upstream/nodes filters country and marks protocol compatibility", async () => {
		const { status, data } = await api(
			`/api/upstream/nodes?source=${sourceHash}&country=JP`,
			{ token, baseUrl },
		);
		assert.equal(status, 200);
		assert.equal(data.total, 3);
		const naive = data.nodes.find((n) => n.nodeName.includes("naive"));
		assert.equal(naive.eligible, false);
		assert.match(naive.reason, /not supported/);
		const jp1 = data.nodes.find((n) => n.nodeName.includes("东京-01"));
		assert.equal(jp1.eligible, true);
		assert.equal(jp1.status, "free");
	});

	it("validates dedicated token creation", async () => {
		const missingOwner = await api("/api/sub-tokens", {
			method: "POST", token,
			body: { kind: "dedicated", sourceHash, nodeName: "🇯🇵 东京-01" },
			baseUrl,
		});
		assert.equal(missingOwner.status, 400);

		const unknown = await api("/api/sub-tokens", {
			method: "POST", token,
			body: {
				kind: "dedicated", sourceHash, nodeName: "节点01", owner: "小王",
			},
			baseUrl,
		});
		assert.equal(unknown.status, 400);

		const naive = await api("/api/sub-tokens", {
			method: "POST", token,
			body: {
				kind: "dedicated", sourceHash, nodeName: "🇯🇵 东京-naive", owner: "小王",
			},
			baseUrl,
		});
		assert.equal(naive.status, 400);
		assert.match(naive.data.error, /not supported/);
	});

	let dedicatedToken, dedicatedOwnerToken;
	it("creates dedicated token and enforces node/owner exclusivity", async () => {
		const created = await api("/api/sub-tokens", {
			method: "POST", token,
			body: {
				kind: "dedicated",
				name: "美术A-日本",
				owner: "小王",
				remark: "设计组 Codex",
				sourceHash,
				nodeName: "🇯🇵 东京-01",
			},
			baseUrl,
		});
		assert.equal(created.status, 200);
		assert.equal(created.data.kind, "dedicated");
		assert.equal(created.data.country, "JP");
		assert.equal(created.data.owner, "小王");
		assert.equal(created.data.remark, "设计组 Codex");
		dedicatedToken = created.data.token;

		const dupNode = await api("/api/sub-tokens", {
			method: "POST", token,
			body: {
				kind: "dedicated", owner: "小李", sourceHash,
				nodeName: "🇯🇵 东京-01",
			},
			baseUrl,
		});
		assert.equal(dupNode.status, 409);

		const dupOwner = await api("/api/sub-tokens", {
			method: "POST", token,
			body: {
				kind: "dedicated", owner: "小王", sourceHash,
				nodeName: "🇯🇵 东京-02",
			},
			baseUrl,
		});
		assert.equal(dupOwner.status, 409);
	});

	it("dedicated config export contains only the assigned node and no internal notes", async () => {
		const res = await fetch(
			`${baseUrl}/api/export/mihomo/windows?token=${dedicatedToken}`,
		);
		assert.equal(res.status, 200);
		assert.equal(res.headers.get("profile-update-interval"), "24");
		assert.match(res.headers.get("cache-control") || "", /no-store/);
		const yaml = await res.text();
		assert.match(yaml, /^  - name: ARTIST-EXIT$/m);
		assert.match(yaml, /type: vless/);
		assert.match(yaml, /uuid: 11111111-1111-1111-1111-111111111111/);
		assert.doesNotMatch(yaml, /东京-02/);
		assert.doesNotMatch(yaml, /洛杉矶/);
		assert.doesNotMatch(yaml, /小王/);
		assert.doesNotMatch(yaml, /设计组/);
		assert.match(yaml, /DOMAIN-SUFFIX,openai\.com,PROXY/);
		const groups = yaml.split("proxy-groups:")[1].split("rule-providers:")[0];
		assert.doesNotMatch(groups, /DIRECT/);
	});

	it("dedicated /sub returns only the assigned node", async () => {
		const res = await fetch(`${baseUrl}/sub?token=${dedicatedToken}`);
		assert.equal(res.status, 200);
		const decoded = decodeURIComponent(Buffer.from(await res.text(), "base64").toString("utf8"));
		assert.match(decoded, /东京-01/);
		assert.doesNotMatch(decoded, /东京-02/);
		assert.doesNotMatch(decoded, /洛杉矶/);
	});

	let poolToken;
	it("pool token aggregates a country across upstream nodes and excludes dedicated nodes", async () => {
		const created = await api("/api/sub-tokens", {
			method: "POST", token,
			body: {
				kind: "pool",
				name: "日常-日本",
				owner: "运营组",
				remark: "日常使用",
				sources: [sourceHash],
				country: "JP",
			},
			baseUrl,
		});
		assert.equal(created.status, 200);
		assert.equal(created.data.kind, "pool");
		poolToken = created.data.token;

		const res = await fetch(
			`${baseUrl}/api/export/mihomo/windows?token=${poolToken}`,
		);
		assert.equal(res.status, 200);
		const yaml = await res.text();
		assert.match(yaml, /东京-02/);
		assert.doesNotMatch(yaml, /东京-01/); // reserved by dedicated token
		assert.doesNotMatch(yaml, /洛杉矶/);
		assert.doesNotMatch(yaml, /naive/);
		assert.match(yaml, /DOMAIN-SUFFIX,chatgpt\.com,PROXY/);

		const sub = await fetch(`${baseUrl}/sub?token=${poolToken}`);
		const decoded = decodeURIComponent(Buffer.from(await sub.text(), "base64").toString("utf8"));
		assert.match(decoded, /东京-02/);
		assert.doesNotMatch(decoded, /东京-01/);
	});

	it("dedicated token rotation keeps assignment and old token stops working", async () => {
		const rotated = await api("/api/sub-tokens/rotate", {
			method: "POST", token,
			body: { token: dedicatedToken },
			baseUrl,
		});
		assert.equal(rotated.status, 200);
		assert.equal(rotated.data.kind, "dedicated");
		assert.equal(rotated.data.nodeName, "🇯🇵 东京-01");
		const fresh = rotated.data.token;
		const oldRes = await fetch(
			`${baseUrl}/api/export/mihomo/windows?token=${dedicatedToken}`,
		);
		assert.equal(oldRes.status, 401);
		const newRes = await fetch(
			`${baseUrl}/api/export/mihomo/windows?token=${fresh}`,
		);
		assert.equal(newRes.status, 200);
		assert.match(await newRes.text(), /name: ARTIST-EXIT/);
		const listed = await api("/api/sub-tokens", { token, baseUrl });
		assert.equal(listed.status, 200);
		assert.equal(listed.data.tokens[poolToken].kind, "pool");
		assert.equal(listed.data.tokens[poolToken].resolvedCount, 1);
		assert.equal(listed.data.tokens[fresh].resolvedCount, 1);
		assert.equal(Object.keys(listed.data.tokens)[0], fresh);
		dedicatedToken = fresh;
	});

	it("same node name with updated URI continues to resolve", async () => {
		const updated = JP1.replace(
			"11111111-1111-1111-1111-111111111111",
			"aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
		);
		nodes = [updated, JP2, US1, UNKNOWN, NAIVE, PSEUDO];
		const synced = await api("/api/upstream/sync?id=0", {
			method: "POST", token, baseUrl,
		});
		assert.equal(synced.status, 200);
		assert.equal(synced.data.ok, true);
		const res = await fetch(
			`${baseUrl}/api/export/mihomo/windows?token=${dedicatedToken}`,
		);
		assert.equal(res.status, 200);
		assert.match(await res.text(), /uuid: aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa/);
	});

	it("missing assigned node returns 503 instead of switching to another IP", async () => {
		nodes = [JP1.replace("%E4%B8%9C%E4%BA%AC-01", "%E4%B8%9C%E4%BA%AC-renamed-01"), JP2, US1];
		await api("/api/upstream/sync?id=0", { method: "POST", token, baseUrl });
		const res = await fetch(
			`${baseUrl}/api/export/mihomo/windows?token=${dedicatedToken}`,
		);
		assert.equal(res.status, 503);
		const body = await res.json();
		assert.match(body.error, /unavailable/);
		// restore
		nodes = [JP1, JP2, US1, UNKNOWN, NAIVE, PSEUDO];
		await api("/api/upstream/sync?id=0", { method: "POST", token, baseUrl });
	});

	it("empty pool export returns 503 instead of a DIRECT-only config", async () => {
		const created = await api("/api/sub-tokens", {
			method: "POST",
			token,
			body: {
				kind: "pool",
				name: "EmptyPool",
				sources: [sourceHash],
				country: "DE",
			},
			baseUrl,
		});
		assert.equal(created.status, 200);
		const res = await fetch(
			`${baseUrl}/api/export/mihomo/windows?token=${created.data.token}`,
		);
		assert.equal(res.status, 503);
		const body = await res.json();
		assert.match(body.error, /No available nodes/);
	});

	it("deleting dedicated token releases node for pool export", async () => {
		const del = await api(`/api/sub-tokens?token=${dedicatedToken}`, {
			method: "DELETE", token, baseUrl,
		});
		assert.equal(del.status, 200);
		const res = await fetch(
			`${baseUrl}/api/export/mihomo/windows?token=${poolToken}`,
		);
		assert.equal(res.status, 200);
		const yaml = await res.text();
		assert.match(yaml, /东京-01/);
		assert.match(yaml, /东京-02/);
	});

	it("detects Clash YAML / HTML / HTTP errors with clear metadata", async () => {
		const clash = await api("/api/upstream", {
			method: "POST", token,
			body: { name: "YamlAirport", url: `http://localhost:${mockPort}/clash` },
			baseUrl,
		});
		assert.equal(clash.status, 200);
		assert.equal(clash.data.entry.lastFormat, "clash-yaml");
		assert.equal(clash.data.entry.lastErrorKind, "unsupported-format");
		assert.match(clash.data.entry.lastError, /Clash\/Mihomo YAML/);

		const html = await api("/api/upstream", {
			method: "POST", token,
			body: { name: "HtmlAirport", url: `http://localhost:${mockPort}/html` },
			baseUrl,
		});
		assert.equal(html.status, 200);
		assert.equal(html.data.entry.lastFormat, "html");
		assert.equal(html.data.entry.lastErrorKind, "unsupported-format");

		const err = await api("/api/upstream", {
			method: "POST", token,
			body: { name: "AuthAirport", url: `http://localhost:${mockPort}/unauthorized` },
			baseUrl,
		});
		assert.equal(err.status, 200);
		assert.equal(err.data.entry.lastErrorKind, "http-error");
		assert.equal(err.data.entry.lastHttpStatus, 401);
		assert.match(err.data.entry.lastError, /HTTP 401/);
	});
});
