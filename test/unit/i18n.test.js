/**
 * Unit tests — src/i18n.js + UI i18n wiring
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";

const { DEFAULT_LANG, LOCALES, SUPPORTED } = await import("../../src/i18n.js");
const { HTML_PAGE } = await import("../../src/ui.html.js");

function placeholders(str) {
	return [...String(str).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
}

describe("i18n", () => {
	it("has en and zh locales", () => {
		assert.deepEqual([...SUPPORTED].sort(), ["en", "zh"]);
		assert(LOCALES.en && LOCALES.zh);
	});

	it("default language is supported", () => {
		assert.ok(SUPPORTED.includes(DEFAULT_LANG));
	});

	it("en and zh have identical keys", () => {
		const en = Object.keys(LOCALES.en).sort();
		const zh = Object.keys(LOCALES.zh).sort();
		assert.deepEqual(zh, en);
	});

	it("all values are non-empty strings", () => {
		for (const lang of SUPPORTED) {
			for (const [k, v] of Object.entries(LOCALES[lang])) {
				assert.equal(typeof v, "string", `${lang}:${k}`);
				assert.ok(v.trim().length > 0, `${lang}:${k}`);
			}
		}
	});

	it("placeholders match across locales", () => {
		for (const k of Object.keys(LOCALES.en)) {
			assert.deepEqual(
				placeholders(LOCALES.zh[k]),
				placeholders(LOCALES.en[k]),
				k,
			);
		}
	});

	it("HTML data-i18n keys exist in both locales", () => {
		const re = /data-i18n(?:-title|-placeholder|-html)?="([^"]+)"/g;
		const keys = [...HTML_PAGE.matchAll(re)].map((m) => m[1]);
		assert.ok(keys.length > 40, `expected many i18n keys, got ${keys.length}`);
		for (const k of keys) {
			assert.ok(k in LOCALES.en, `missing en key: ${k}`);
			assert.ok(k in LOCALES.zh, `missing zh key: ${k}`);
		}
	});

	it("HTML t() calls reference existing keys", () => {
		const re = /\bt\(\s*["']([A-Za-z0-9_.]+)["']\s*[,)]/g;
		const keys = [...HTML_PAGE.matchAll(re)].map((m) => m[1]);
		assert.ok(keys.length > 20, `expected many t() calls, got ${keys.length}`);
		for (const k of keys) {
			assert.ok(k in LOCALES.en, `missing en key: ${k}`);
			assert.ok(k in LOCALES.zh, `missing zh key: ${k}`);
		}
	});

	it("HTML embeds both locale dictionaries", () => {
		assert.ok(HTML_PAGE.includes("const I18N ="));
		assert.ok(HTML_PAGE.includes("管理员登录"));
	});
});
