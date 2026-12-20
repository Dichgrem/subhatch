/**
 * API tests — /api/export/sing-box, /api/export/momo, /api/export/kernel
 */
import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { startServer, cleanup, api } from "../lib/helpers.js";

let baseUrl, token;

before(async () => {
	({ baseUrl } = await startServer());
	const { data } = await api("/api/login", {
		method: "POST", body: { password: "admin" }, baseUrl,
	});
	token = data.token;
	// Add a test node
	await api("/api/nodes", {
		method: "PUT",
		token,
		body: { nodes: ["vless://test@1.2.3.4:443?encryption=none#ExportNode"] },
		baseUrl,
	});
});

after(async () => {
	await cleanup();
});

describe("GET /api/export/sing-box", () => {
	it("requires auth", async () => {
		const { status } = await api("/api/export/sing-box", { baseUrl });
		assert.equal(status, 401);
	});

	it("returns outbounds array", async () => {
		const { status, data } = await api("/api/export/sing-box", { token, baseUrl });
		assert.equal(status, 200);
		assert(data.ok);
		assert(Array.isArray(data.outbounds));
		assert(data.count > 0);
	});
});

describe("GET /api/export/momo", () => {
	it("returns complete config.json", async () => {
		const { status, data } = await api("/api/export/momo", { token, baseUrl });
		assert.equal(status, 200);
		assert(Array.isArray(data.inbounds));
		assert(Array.isArray(data.outbounds));
		assert(data.dns);
		assert(data.ntp);
		assert(data.route);
	});

	it("accepts sub-token via ?token=", async () => {
		const { status, data } = await api("/api/export/momo?token=test", { baseUrl });
		assert.equal(status, 200);
		assert(Array.isArray(data.outbounds));
	});

	it("preset query param works", async () => {
		const { status, data } = await api("/api/export/momo?preset=ipv4plus_fakeip", { token, baseUrl });
		assert.equal(status, 200);
		// FakeIP preset should include fakeip DNS server
		const tags = data.dns.servers.map(s => s.tag);
		assert(tags.includes("fakeip"));
	});

	it("realip preset uses the CN split guard", async () => {
		const { status, data } = await api("/api/export/momo?preset=ipv4only_realip", { token, baseUrl });
		assert.equal(status, 200);
		const rules = data.route.rules;
		assert.equal(rules[0].action, "sniff");
		assert(rules.some((r) => r.action === "resolve"));
		assert(rules.some((r) => r.type === "logical" && r.outbound === "direct"));
	});
});

describe("GET /api/export/kernel", () => {
	it("returns complete config.json", async () => {
		const { status, data } = await api("/api/export/kernel", { token, baseUrl });
		assert.equal(status, 200);
		assert(Array.isArray(data.inbounds));
		assert(data.experimental?.clash_api);
	});

	it("refresh=0 skips upstream sync", async () => {
		const { status } = await api("/api/export/kernel?refresh=0", { token, baseUrl });
		assert.equal(status, 200);
	});

	it("realip preset uses the CN split guard", async () => {
		const { status, data } = await api("/api/export/kernel?preset=ipv4only_realip", { token, baseUrl });
		assert.equal(status, 200);
		const rules = data.route.rules;
		assert.equal(rules[0].action, "sniff");
		const resolveAt = rules.findIndex((r) => r.action === "resolve");
		assert(resolveAt > 0, "resolve runs after the direct CN domain rule");
		assert.deepEqual(rules[resolveAt + 1], {
			type: "logical",
			mode: "and",
			rules: [
				{ rule_set: "geoip-cn" },
				{ rule_set: "geosite-geolocation-!cn", invert: true },
			],
			outbound: "direct",
		});
		const tags = data.route.rule_set.map((r) => r.tag);
		assert(tags.includes("geosite-geolocation-!cn"));
	});

	it("fakeip preset keeps the plain geoip-cn rule", async () => {
		const { status, data } = await api("/api/export/kernel?preset=ipv4only_fakeip", { token, baseUrl });
		assert.equal(status, 200);
		assert.equal(data.route.rules.some((r) => r.action === "resolve"), false);
		assert(data.route.rules.some((r) => r.rule_set === "geoip-cn" && r.outbound === "direct"));
		assert.equal(data.route.rule_set.some((r) => r.tag === "geosite-geolocation-!cn"), false);
	});
});

describe("GET /api/export/windows", () => {
	it("returns complete config.json", async () => {
		const { status, data } = await api("/api/export/windows", { token, baseUrl });
		assert.equal(status, 200);
		assert(Array.isArray(data.inbounds));
		assert(data.experimental?.clash_api);
	});

	it("TUN inbound uses strict_route and auto_route", async () => {
		const { status, data } = await api("/api/export/windows", { token, baseUrl });
		assert.equal(status, 200);
		const tun = data.inbounds.find((i) => i.type === "tun");
		assert(tun);
		assert.equal(tun.auto_route, true);
		assert.equal(tun.strict_route, true);
	});

	it("is TUN only, without a mixed inbound", async () => {
		const { status, data } = await api("/api/export/windows", { token, baseUrl });
		assert.equal(status, 200);
		assert(data.inbounds.some((i) => i.type === "tun"));
		assert.equal(data.inbounds.some((i) => i.type === "mixed"), false);
	});
});

describe("GET /api/export/android", () => {
	it("returns complete config.json", async () => {
		const { status, data } = await api("/api/export/android", { token, baseUrl });
		assert.equal(status, 200);
		assert(Array.isArray(data.inbounds));
		assert(Array.isArray(data.outbounds));
		assert(data.experimental?.clash_api);
	});

	it("TUN uses auto_route/strict_route without interface_name", async () => {
		const { status, data } = await api("/api/export/android", { token, baseUrl });
		assert.equal(status, 200);
		const tun = data.inbounds.find((i) => i.type === "tun");
		assert(tun);
		assert.equal(tun.auto_route, true);
		assert.equal(tun.strict_route, true);
		assert.equal(tun.interface_name, undefined);
		assert.equal(tun.auto_redirect, undefined);
	});

	it("is TUN only, without a mixed inbound", async () => {
		const { status, data } = await api("/api/export/android", { token, baseUrl });
		assert.equal(status, 200);
		assert(data.inbounds.some((i) => i.type === "tun"));
		assert.equal(data.inbounds.some((i) => i.type === "mixed"), false);
	});

	it("sniff rule comes before domain rules", async () => {
		const { status, data } = await api("/api/export/android", { token, baseUrl });
		assert.equal(status, 200);
		assert.equal(data.route.rules[0].action, "sniff");
	});

	it("include_package and override_android_vpn query params work", async () => {
		const { status, data } = await api(
			"/api/export/android?includePackage=com.android.chrome,com.termux&overrideAndroidVpn=1",
			{ token, baseUrl },
		);
		assert.equal(status, 200);
		const tun = data.inbounds.find((i) => i.type === "tun");
		assert.deepEqual(tun.include_package, ["com.android.chrome", "com.termux"]);
		assert.equal(data.route.override_android_vpn, true);
	});
});

describe("GET /api/export/mihomo", () => {
	it("requires auth", async () => {
		const { status } = await api("/api/export/mihomo/kernel", { baseUrl });
		assert.equal(status, 401);
	});

	for (const platform of ["kernel", "windows", "android"]) {
		it(`returns YAML config for ${platform}`, async () => {
			const { status, data } = await api(`/api/export/mihomo/${platform}`, {
				token,
				baseUrl,
			});
			assert.equal(status, 200);
			assert.equal(typeof data, "string");
			assert.match(data, /^# Generated by subhatch/m);
			assert.match(data, /^mixed-port: 7890$/m);
			assert.match(data, /type: vless/);
			assert.ok(data.includes("AND,((NETWORK,UDP),(NOT,((RULE-SET,geoip-cn)))),PROXY"));
		});
	}

	it("accepts sub-token via ?token=", async () => {
		const { status, data } = await api(
			"/api/export/mihomo/kernel?token=test",
			{ baseUrl },
		);
		assert.equal(status, 200);
		assert.match(data, /^mixed-port: 7890$/m);
	});

	it("preset query param switches realip/fakeip", async () => {
		const realip = await api(
			"/api/export/mihomo/windows?preset=ipv4only_realip",
			{ token, baseUrl },
		);
		assert.match(realip.data, /^  enhanced-mode: redir-host$/m);

		const fakeip = await api(
			"/api/export/mihomo/windows?preset=ipv4plus_fakeip",
			{ token, baseUrl },
		);
		assert.match(fakeip.data, /^  enhanced-mode: fake-ip$/m);
		assert.match(fakeip.data, /^  fake-ip-range6: "2001:2::1\/64"$/m);
	});

	it("android includePackage / excludePackage params work", async () => {
		const { status, data } = await api(
			"/api/export/mihomo/android?includePackage=com.android.chrome,com.termux&excludePackage=com.android.vending",
			{ token, baseUrl },
		);
		assert.equal(status, 200);
		assert.match(data, /^  include-package:/m);
		assert.match(data, /^    - com\.android\.chrome$/m);
		assert.match(data, /^  exclude-package:/m);
		assert.match(data, /^    - com\.android\.vending$/m);
	});

	it("scoped token exports only its assigned nodes", async () => {
		const created = await api("/api/sub-tokens", {
			method: "POST",
			token,
			body: {
				name: "Group1",
				nodes: ["vless://test@1.2.3.4:443?encryption=none#ExportNode"],
			},
			baseUrl,
		});
		assert.equal(created.status, 200);
		const { status, data } = await api(
			`/api/export/mihomo/windows?token=${created.data.token}`,
			{ baseUrl },
		);
		assert.equal(status, 200);
		assert.match(data, /^  - name: ExportNode$/m);
	});
});

describe("Upstream source export", () => {
	it("selects one airport group and refreshes it on client fetch", async () => {
		let nodes = ["vless://11111111-1111-1111-1111-111111111111@10.0.0.1:443?encryption=none#AirportA"];
		const srv = http.createServer((req, res) => {
			res.writeHead(200, { "Content-Type": "text/plain" });
			res.end(nodes.join("\n"));
		});
		await new Promise((r) => srv.listen(0, r));
		const port = srv.address().port;
		try {
			const added = await api("/api/upstream", {
				method: "POST",
				token,
				body: { name: "AirportA", url: `http://localhost:${port}/sub` },
				baseUrl,
			});
			assert.equal(added.status, 200);
			assert.equal(added.data.entry.nodeCount, 1);
			const hash = added.data.entry.hash;

			const first = await api(
				`/api/export/mihomo/windows?token=test&source=${hash}&refresh=0`,
				{ baseUrl },
			);
			assert.equal(first.status, 200);
			assert.match(first.data, /^  - name: AirportA$/m);
			assert.doesNotMatch(first.data, /name: ExportNode/);

			nodes = ["vless://22222222-2222-2222-2222-222222222222@10.0.0.2:443?encryption=none#AirportB"];
			const refreshed = await api(
				`/api/export/mihomo/windows?token=test&source=${hash}`,
				{ baseUrl },
			);
			assert.equal(refreshed.status, 200);
			assert.match(refreshed.data, /^  - name: AirportB$/m);
			assert.doesNotMatch(refreshed.data, /AirportA/);

			const scoped = await api("/api/sub-tokens", {
				method: "POST",
				token,
				body: { name: "Group1", nodes: ["vless://test@1.2.3.4:443?encryption=none#ExportNode"] },
				baseUrl,
			});
			const forbidden = await api(
				`/api/export/mihomo/windows?token=${scoped.data.token}&source=${hash}`,
				{ baseUrl },
			);
			assert.equal(forbidden.status, 403);

			const unknown = await api(
				"/api/export/mihomo/windows?token=test&source=doesnotexist",
				{ baseUrl },
			);
			assert.equal(unknown.status, 404);
		} finally {
			await new Promise((r) => srv.close(r));
		}
	});
});
