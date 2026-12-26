/**
 * Unit tests — upstream subscription format detection.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";

const { parseUpstreamContent } = await import("../../src/upstream.js");

const NODE = "vless://uuid@1.2.3.4:443?encryption=none#🇯🇵 东京 01";
const NODE2 = "trojan://pass@2.3.4.5:443#🇺🇸 洛杉矶 01";

describe("parseUpstreamContent", () => {
	it("parses plain URI list", () => {
		const r = parseUpstreamContent(`${NODE}\n${NODE2}`);
		assert.equal(r.ok, true);
		assert.equal(r.format, "uri-list");
		assert.deepEqual(r.validLines, [NODE, NODE2]);
	});

	it("parses standard base64 with UTF-8 Chinese names", () => {
		const raw = Buffer.from(`${NODE}\n${NODE2}`, "utf8").toString("base64");
		const r = parseUpstreamContent(raw);
		assert.equal(r.ok, true);
		assert.equal(r.format, "base64-uri");
		assert.equal(r.validLines.length, 2);
		assert.match(r.validLines[0], /东京/);
	});

	it("parses base64url without padding", () => {
		const raw = Buffer.from(NODE, "utf8")
			.toString("base64")
			.replace(/\+/g, "-")
			.replace(/\//g, "_")
			.replace(/=+$/, "");
		const r = parseUpstreamContent(raw);
		assert.equal(r.ok, true);
		assert.equal(r.format, "base64-uri");
		assert.equal(r.validLines[0], NODE);
	});

	it("detects Clash YAML with a clear error", () => {
		const yaml = "proxies:\n  - name: JP\n    type: vless\n";
		const r = parseUpstreamContent(yaml);
		assert.equal(r.ok, false);
		assert.equal(r.format, "clash-yaml");
		assert.match(r.error, /Clash\/Mihomo YAML/);
		assert.match(r.error, /URI/);
	});

	it("detects sing-box JSON", () => {
		const json = JSON.stringify({ outbounds: [] });
		const r = parseUpstreamContent(json);
		assert.equal(r.ok, false);
		assert.equal(r.format, "sing-box-json");
		assert.match(r.error, /sing-box JSON/);
	});

	it("detects HTML response", () => {
		const r = parseUpstreamContent("<!DOCTYPE html><html><body>login</body></html>");
		assert.equal(r.ok, false);
		assert.equal(r.format, "html");
		assert.match(r.error, /HTML/);
	});

	it("returns empty error for blank body", () => {
		const r = parseUpstreamContent("   ");
		assert.equal(r.ok, false);
		assert.equal(r.errorKind, "empty");
	});

	it("reports unsupported-only scheme lines", () => {
		const r = parseUpstreamContent("wireguard://abc@1.2.3.4:51820#WG");
		assert.equal(r.ok, true);
		assert.equal(r.validLines.length, 0);
		assert.equal(r.schemeLines.length, 1);
	});
});
