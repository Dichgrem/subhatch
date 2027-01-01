/**
 * Unit tests — UI shell / navigation wiring (static checks on HTML_PAGE)
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";

const { HTML_PAGE } = await import("../../src/ui.html.js");
const { CSS } = await import("../../src/css.js");
const { FLAGS_CSS } = await import("../../src/flags.js");

const TABS = [
	"subscription",
	"client",
	"nodes",
	"tokens",
	"upstream",
	"upload",
	"log",
];

describe("UI shell", () => {
	it("renders a rail tab and panel for every tab", () => {
		for (const t of TABS) {
			assert.ok(HTML_PAGE.includes(`data-tab="${t}"`), `missing tab ${t}`);
			assert.ok(
				HTML_PAGE.includes(`id="panel-${t}"`),
				`missing panel ${t}`,
			);
		}
		assert.equal((HTML_PAGE.match(/class="rail-item/g) || []).length, TABS.length);
		assert.equal(
			(HTML_PAGE.match(/class="panel(?: active)?"/g) || []).length,
			TABS.length,
		);
	});

	it("has role=tablist and tabpanel semantics", () => {
		assert.ok(HTML_PAGE.includes('role="tablist"'));
		assert.ok(HTML_PAGE.includes('role="tabpanel"'));
		assert.ok(HTML_PAGE.includes("aria-selected="));
	});

	it("no longer uses the old panel toggle logic", () => {
		assert.ok(!HTML_PAGE.includes("togglePanel("));
		assert.ok(!HTML_PAGE.includes("syncPanelButtons"));
		assert.ok(!HTML_PAGE.includes("resetPanels"));
	});

	it("supports hash routing and keyboard navigation", () => {
		assert.ok(HTML_PAGE.includes("function showTab("));
		assert.ok(HTML_PAGE.includes("function tabFromHash("));
		assert.ok(HTML_PAGE.includes("hashchange"));
		assert.ok(HTML_PAGE.includes("ArrowLeft"));
	});

	it("theme follows prefers-color-scheme and supports reduced motion", () => {
		assert.ok(HTML_PAGE.includes("prefers-color-scheme"));
		assert.ok(CSS.includes("prefers-reduced-motion"));
	});

	it("masks node name and node host in hide-sensitive mode", () => {
		assert.ok(CSS.includes(".hide-sensitive .node-name"));
		assert.ok(CSS.includes(".hide-sensitive .node-host"));
		assert.ok(CSS.includes(".hide-sensitive .node-name::after"));
		assert.ok(CSS.includes(".hide-sensitive .node-host::after"));
	});

	it("supports sing-box / Mihomo core selector in config export", () => {
		assert.ok(HTML_PAGE.includes('id="client-core"'));
		assert.ok(HTML_PAGE.includes('value="singbox"'));
		assert.ok(HTML_PAGE.includes('value="mihomo"'));
		assert.ok(HTML_PAGE.includes("CLIENT_PLATFORMS"));
		assert.ok(HTML_PAGE.includes("onClientCoreChange"));
		assert.ok(HTML_PAGE.includes("/api/export/mihomo/"));
		assert.ok(HTML_PAGE.indexOf('value="mihomo"') < HTML_PAGE.indexOf('value="singbox"'));
		assert.ok(HTML_PAGE.indexOf('value="windows"') < HTML_PAGE.indexOf('value="android"'));
		assert.ok(HTML_PAGE.indexOf('value="android"') < HTML_PAGE.indexOf('value="kernel"'));
		assert.ok(HTML_PAGE.indexOf('value="kernel"') < HTML_PAGE.indexOf('value="momo"'));
	});

	it("supports group selection in config export", () => {
		assert.ok(HTML_PAGE.includes('id="client-group"'));
		assert.ok(HTML_PAGE.includes("client.groupAll"));
		assert.ok(HTML_PAGE.includes("renderClientGroups"));
		assert.ok(HTML_PAGE.includes("clientExportUrl"));
		assert.ok(HTML_PAGE.includes("upstreamSources"));
		assert.ok(!HTML_PAGE.includes("optgroup label"));
		assert.ok(HTML_PAGE.includes("source"));
	});

	it("supports searchable group picker, token filters and node inventory", () => {
		assert.ok(HTML_PAGE.includes('id="client-group-list"'));
		assert.ok(HTML_PAGE.includes("renderClientGroupList"));
		assert.ok(HTML_PAGE.includes('id="token-search"'));
		assert.ok(HTML_PAGE.includes('id="token-kind-filter"'));
		assert.ok(HTML_PAGE.includes('id="country-summary"'));
		assert.ok(HTML_PAGE.includes('id="up-node-list"'));
		assert.ok(HTML_PAGE.includes('id="token-create-bg"'));
		assert.ok(HTML_PAGE.includes("openCreateTokenModal"));
	});

	it("renders self-hosted SVG country flags instead of emoji", () => {
		assert.ok(FLAGS_CSS.includes(".flag-jp"));
		assert.ok(FLAGS_CSS.includes(".flag-us"));
		assert.ok(FLAGS_CSS.includes("data:image/svg+xml;base64,"));
		assert.ok(CSS.includes(".flag-jp"));
		assert.ok(HTML_PAGE.includes("function flagEl"));
		assert.ok(HTML_PAGE.includes("stripFlagEmoji"));
		assert.ok(!HTML_PAGE.includes("c.flag || ''"));
	});
});
