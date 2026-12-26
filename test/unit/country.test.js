/**
 * Unit tests — country classification and node name extraction.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";

const { classifyCountry, analyzeNode, getNodeDisplayName, isPseudoNodeName } =
	await import("../../src/country.js");
const { exportSingBox } = await import("../../src/export.js");

describe("classifyCountry", () => {
	it("detects flag emoji", () => {
		assert.equal(classifyCountry("🇯🇵 东京 01").code, "JP");
		assert.equal(classifyCountry("🇺🇸 洛杉矶 01").code, "US");
		assert.equal(classifyCountry("🇭🇰 香港 01").code, "HK");
	});

	it("detects ISO alpha-2 / alpha-3 codes", () => {
		assert.equal(classifyCountry("JP-Tokyo-01").code, "JP");
		assert.equal(classifyCountry("USA-LA-02").code, "US");
		assert.equal(classifyCountry("HKG-01").code, "HK");
		assert.equal(classifyCountry("SGP 01").code, "SG");
	});

	it("does not match short codes inside common English words", () => {
		assert.equal(classifyCountry("No.1 node").code, "ZZ");
		assert.equal(classifyCountry("This is it").code, "ZZ");
		assert.equal(classifyCountry("Russia Moscow").code, "RU");
	});

	it("detects Chinese and English city/country aliases", () => {
		assert.equal(classifyCountry("日本 大阪").code, "JP");
		assert.equal(classifyCountry("Singapore 01").code, "SG");
		assert.equal(classifyCountry("Hong Kong IPLC").code, "HK");
		assert.equal(classifyCountry("洛杉矶 GPT").code, "US");
		assert.equal(classifyCountry("法兰克福 01").code, "DE");
	});

	it("marks unknown names", () => {
		assert.equal(classifyCountry("节点01").code, "ZZ");
		assert.equal(classifyCountry("").code, "ZZ");
	});

	it("recognizes pseudo nodes", () => {
		assert.equal(isPseudoNodeName("剩余流量：100GB"), true);
		assert.equal(isPseudoNodeName("到期时间：2027-01-01"), true);
		assert.equal(isPseudoNodeName("JP-Tokyo-01"), false);
	});
});

describe("node display names", () => {
	it("decodes URI fragments", () => {
		const uri = "vless://uuid@1.2.3.4:443?encryption=none#" + encodeURIComponent("🇯🇵 东京 01");
		assert.equal(getNodeDisplayName(uri), "🇯🇵 东京 01");
	});

	it("decodes UTF-8 VMess ps (including Chinese)", () => {
		const cfg = {
			v: "2",
			ps: "🇯🇵 日本 东京 01",
			add: "1.2.3.4",
			port: "443",
			id: "uuid",
			aid: "0",
			scy: "auto",
		};
		const uri = "vmess://" + Buffer.from(JSON.stringify(cfg), "utf8").toString("base64");
		assert.equal(getNodeDisplayName(uri), "🇯🇵 日本 东京 01");
		const out = exportSingBox([uri]);
		assert.equal(out.outbounds[0].tag, "🇯🇵 日本 东京 01");
	});

	it("analyzeNode extracts protocol and country", () => {
		const info = analyzeNode("vless://uuid@1.2.3.4:443?encryption=none#🇸🇬 新加坡 01");
		assert.equal(info.protocol, "vless");
		assert.equal(info.country.code, "SG");
		assert.equal(info.pseudo, false);
	});
});
