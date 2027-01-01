import { CSS } from "./css.js";
import { DEFAULT_LANG, LOCALES } from "./i18n.js";

const VERSION = "5.6.0";

export const HTML_PAGE = /* html */ `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Sub Manager</title>
${CSS}
</head>
<body data-view="v-login">
<div class="wrap">
  <header id="main-header">
    <div class="header-bar">
      <h1>Sub Manager <span class="ver-tag" id="ver-tag">v${VERSION}</span></h1>
      <div class="header-actions">
        <button class="icon-btn lang-toggle" onclick="toggleLang()" title="Switch language" data-i18n-title="action.lang" type="button">CN</button>
        <button class="icon-btn" onclick="toggleTheme()" id="theme-btn" title="Toggle light/dark mode" data-i18n-title="action.theme" type="button">
          <svg class="theme-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg>
          <svg class="theme-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
        </button>
        <button class="icon-btn admin-only" id="hide-btn" onclick="toggleHide()" title="Hide sensitive info" data-i18n-title="action.hide" type="button">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3l18 18"/><path d="M10.6 10.6A2 2 0 0 0 13.4 13.4"/><path d="M9.9 5.1A10.6 10.6 0 0 1 12 5c6 0 10 7 10 7a17.2 17.2 0 0 1-3 3.9M6.6 6.6A17 17 0 0 0 2 12s4 7 10 7a10 10 0 0 0 4.1-.9"/></svg>
        </button>
        <button class="icon-btn admin-only" onclick="doLogout()" title="Logout" data-i18n-title="action.logout" type="button">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/></svg>
        </button>
        <a class="icon-btn" href="https://github.com/Dichgrem/subhatch" target="_blank" rel="noopener" title="GitHub" aria-label="GitHub">
          <svg viewBox="0 0 16 16" fill="currentColor" style="width:15px;height:15px"><path d="M8 0C3.58 0 0 3.58 0 8a8 8 0 0 0 5.47 7.59c.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg>
        </a>
      </div>
    </div>
  </header>

  <!-- ── Login ── -->
  <div class="view active" id="v-login">
    <div class="card">
      <div class="card-label" data-i18n="login.title">Administrator Login</div>
      <input type="password" id="pwd-input" placeholder="Enter admin password" data-i18n-placeholder="login.placeholder" autocomplete="current-password">
      <div class="err-msg" id="login-err"></div>
      <div style="margin-top:14px;display:flex;gap:10px;align-items:center;flex-wrap:wrap">
        <button class="btn btn-primary" id="login-btn" onclick="doLogin()">
          <span class="spin"></span><span class="label" data-i18n="login.submit">Login</span>
        </button>
        <span style="font-size:.7rem;color:var(--muted)" data-i18n="login.rateLimit">Rate limited · 10 attempts / 15 min</span>
      </div>
    </div>
  </div>

  <!-- ── Main ── -->
  <div class="view" id="v-main">
    <div class="update-banner" id="update-banner">
      <span id="update-msg"></span>
      <a href="https://github.com/Dichgrem/subhatch/releases/latest" target="_blank" data-i18n="update.download">Download →</a>
    </div>
    <div class="shell">
      <nav class="rail" id="tab-rail" role="tablist" aria-orientation="horizontal">
        <button class="rail-item active" id="tab-subscription" role="tab" type="button" data-tab="subscription" aria-controls="panel-subscription" aria-selected="true" onclick="showTab('subscription')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.07 0l2.83-2.83a5 5 0 0 0-7.07-7.07L11 4.93"/><path d="M14 11a5 5 0 0 0-7.07 0L4.1 13.83a5 5 0 0 0 7.07 7.07L13 19.07"/></svg>
          <span data-i18n="tab.subscription">Subscription</span>
        </button>
        <button class="rail-item" id="tab-client" role="tab" type="button" data-tab="client" aria-controls="panel-client" aria-selected="false" onclick="showTab('client')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>
          <span data-i18n="tab.client">Config</span>
        </button>
        <button class="rail-item" id="tab-nodes" role="tab" type="button" data-tab="nodes" aria-controls="panel-nodes" aria-selected="false" onclick="showTab('nodes')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1"/><circle cx="3.5" cy="12" r="1"/><circle cx="3.5" cy="18" r="1"/></svg>
          <span data-i18n="tab.nodes">Nodes</span>
          <span class="rail-badge" id="tab-badge-nodes"></span>
        </button>
        <button class="rail-item" id="tab-tokens" role="tab" type="button" data-tab="tokens" aria-controls="panel-tokens" aria-selected="false" onclick="showTab('tokens')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="7.5" cy="15.5" r="3.5"/><path d="M10 13l9-9M15 6l2 2M18 3l2 2"/></svg>
          <span data-i18n="tab.tokens">Groups</span>
          <span class="rail-badge" id="tab-badge-tokens"></span>
        </button>
        <button class="rail-item" id="tab-upstream" role="tab" type="button" data-tab="upstream" aria-controls="panel-upstream" aria-selected="false" onclick="showTab('upstream')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/></svg>
          <span data-i18n="tab.upstream">Aggregate</span>
        </button>
        <button class="rail-item" id="tab-upload" role="tab" type="button" data-tab="upload" aria-controls="panel-upload" aria-selected="false" onclick="showTab('upload')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4M7 9l5-5 5 5M4 20h16"/></svg>
          <span data-i18n="tab.upload">Receive</span>
        </button>
        <button class="rail-item" id="tab-log" role="tab" type="button" data-tab="log" aria-controls="panel-log" aria-selected="false" onclick="showTab('log')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h4l3 8 4-16 3 8h4"/></svg>
          <span data-i18n="tab.log">Log</span>
        </button>
      </nav>

      <div class="content">
        <section class="panel active" id="panel-subscription" role="tabpanel" aria-labelledby="tab-subscription">
          <div class="card">
            <div class="card-label" data-i18n="sub.title">Subscription URL</div>
            <div class="sub-url-wrap">
              <code id="sub-url-text">Loading…</code>
              <button class="btn btn-ghost btn-sm btn-icon" onclick="rotateToken()" title="Regenerate token" data-i18n-title="sub.rotateTitle"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg></button>
              <button class="btn btn-ghost btn-sm btn-icon" onclick="copySubUrl()" title="Copy" data-i18n-title="sub.copyTitle"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg></button>
              <button class="btn btn-ghost btn-sm btn-icon" onclick="openQR()" title="QR Code" data-i18n-title="sub.qrTitle"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="5" height="5" x="3" y="3" rx="1"/><rect width="5" height="5" x="16" y="3" rx="1"/><rect width="5" height="5" x="3" y="16" rx="1"/><path d="M21 16h-3a2 2 0 0 0-2 2v3"/><path d="M21 21v.01"/><path d="M12 7v3a2 2 0 0 1-2 2H7"/><path d="M3 12h.01"/><path d="M12 3h.01"/><path d="M12 16v.01"/><path d="M16 12h1"/><path d="M21 12v.01"/><path d="M12 21v-1"/></svg></button>
            </div>
            <div class="field-hint" data-i18n-html="sub.hint">
              This link includes all local nodes (excluding aggregate sources). Import it into FlClash / Clash Verge Rev, etc. The token is embedded in the URL — keep it private.
            </div>
          </div>
        </section>

        <section class="panel" id="panel-client" role="tabpanel" aria-labelledby="tab-client">
          <div class="card">
            <div class="card-label" data-i18n="client.title">Config Export</div>
            <div style="display:flex;gap:8px;align-items:center;margin-bottom:6px;flex-wrap:wrap">
              <select id="client-core" onchange="onClientCoreChange()" class="select" aria-label="Core">
                <option value="mihomo">Mihomo</option>
                <option value="singbox">sing-box</option>
              </select>
              <select id="client-platform" onchange="setClientUrl()" class="select">
                <option value="windows">Windows</option>
                <option value="android">Android</option>
                <option value="kernel">Linux</option>
                <option value="momo">OpenWrt-momo</option>
              </select>
              <select id="client-preset" onchange="setClientUrl()" class="select">
                <option value="ipv4only_realip">IPv4 + RealIP</option>
                <option value="ipv4only_fakeip">IPv4 + FakeIP</option>
                <option value="ipv4plus_realip">IPv4+6 + RealIP</option>
                <option value="ipv4plus_fakeip">IPv4+6 + FakeIP</option>
              </select>
              <div class="combo" id="client-group-combo">
                <input id="client-group" class="select combo-input" type="text" autocomplete="off"
                  placeholder="All" data-i18n-placeholder="client.groupAll"
                  aria-label="Group"
                  onfocus="openClientGroups()" oninput="onClientGroupInput()" onkeydown="onClientGroupKey(event)">
                <div id="client-group-list" class="combo-list" role="listbox"></div>
              </div>
            </div>
            <div class="sub-url-wrap">
              <code id="client-url-text" style="font-size:11px">Loading…</code>
              <button class="btn btn-ghost btn-sm btn-icon" onclick="copyClientUrl()" title="Copy URL" data-i18n-title="client.copyUrlTitle"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg></button>
            </div>
            <div class="field-hint" id="client-hint">Use this URL in your client — returns the complete configuration for the selected client.</div>
          </div>
        </section>

        <section class="panel" id="panel-nodes" role="tabpanel" aria-labelledby="tab-nodes">
          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <div class="card-label" style="margin-bottom:0" data-i18n="nodes.title">Node Storage</div>
              <div style="display:flex;gap:8px;align-items:center">
                <span id="save-status"></span>
                <button class="btn btn-ghost btn-sm" onclick="exportSingBox()" data-i18n="nodes.exportJson">Export JSON</button>
              </div>
            </div>
            <div class="add-area">
              <textarea id="add-input" placeholder="vless://  vmess://  — paste one or more, pipe| or newline separated" data-i18n-placeholder="nodes.addPlaceholder" rows="1"></textarea>
              <button class="btn btn-ghost" onclick="addNode()" data-i18n="nodes.add">+ Add</button>
            </div>
            <div class="err-msg" id="add-err"></div>
            <div id="node-list"></div>
            <div id="empty-hint" style="text-align:center;color:var(--muted);font-size:.78rem;padding:18px 0;display:none" data-i18n="nodes.empty">
              No nodes yet. Paste above — supports multiple nodes and base64.
            </div>
          </div>
        </section>

        <section class="panel" id="panel-tokens" role="tabpanel" aria-labelledby="tab-tokens">
          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
              <div class="card-label" style="margin-bottom:0" data-i18n="tokens.title">Groups</div>
              <button class="btn btn-ghost btn-sm" onclick="openCreateTokenModal()" data-i18n="tokens.create">+ Create Group</button>
            </div>
            <div class="toolbar">
              <input id="token-search" class="select token-search" type="search"
                placeholder="Search name / owner / remark" data-i18n-placeholder="tokens.searchPlaceholder"
                oninput="onTokenFilterChange()">
              <select id="token-kind-filter" class="select" onchange="onTokenFilterChange()">
                <option value="all" data-i18n="tokens.filterAll">All types</option>
                <option value="dedicated" data-i18n="tokens.filterDedicated">Dedicated</option>
                <option value="pool" data-i18n="tokens.filterPool">Daily group</option>
                <option value="nodes" data-i18n="tokens.filterNodes">Local nodes</option>
              </select>
            </div>
            <div id="token-list" class="token-list"></div>
            <div class="field-hint" style="margin-top:12px" data-i18n="tokens.hint">
              Create multiple groups — each group binds a set of nodes, so you can share different nodes with different people.
            </div>
          </div>
        </section>

        <section class="panel" id="panel-upstream" role="tabpanel" aria-labelledby="tab-upstream">
          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <div class="card-label" style="margin-bottom:0" data-i18n="upstream.title">Aggregate Sources</div>
              <div style="display:flex;gap:8px">
                <button class="btn btn-ghost btn-sm" id="upstream-sync-all" onclick="syncAllUpstream()" data-i18n="upstream.syncAll">Sync All</button>
                <button class="btn btn-ghost btn-sm" onclick="showAddUpstream()" data-i18n="upstream.add">+ Add</button>
              </div>
            </div>
            <div id="upstream-list" style="margin-top:12px">
              <div style="text-align:center;color:var(--muted);padding:20px 0" data-i18n="upstream.empty">No aggregate sources. Click + Add.</div>
            </div>
          </div>
          <div class="card" style="margin-top:12px">
            <div class="card-label" data-i18n="inventory.title">Node inventory &amp; allocation</div>
            <div class="toolbar" id="inventory-toolbar">
              <input id="up-node-search" class="select token-search" type="search"
                placeholder="Search node / source / owner" data-i18n-placeholder="inventory.searchPlaceholder"
                oninput="scheduleInventoryLoad()">
              <select id="up-node-source" class="select" onchange="loadUpstreamInventory()">
                <option value="" data-i18n="inventory.allSources">All sources</option>
              </select>
              <select id="up-node-country" class="select" onchange="loadUpstreamInventory()">
                <option value="" data-i18n="inventory.allCountries">All countries</option>
              </select>
              <select id="up-node-status" class="select" onchange="loadUpstreamInventory()">
                <option value="all" data-i18n="inventory.statusAll">All status</option>
                <option value="free" data-i18n="inventory.statusFree">Free</option>
                <option value="assigned" data-i18n="inventory.statusAssigned">Assigned</option>
              </select>
            </div>
            <div id="country-summary" class="country-summary"></div>
            <div id="up-node-list" class="inventory-list"></div>
          </div>
        </section>

        <section class="panel" id="panel-upload" role="tabpanel" aria-labelledby="tab-upload">
          <div class="card">
            <div class="card-label" data-i18n="upload.title">Receive Nodes</div>
            <div class="sub-url-wrap" style="margin-top:0">
              <span style="font-size:.65rem;color:var(--muted);flex-shrink:0">URL</span>
              <code id="upload-ep-text" style="font-size:11px">—</code>
              <button class="btn btn-ghost btn-sm btn-icon" onclick="copyUploadEp()" title="Copy URL" data-i18n-title="upload.copyUrlTitle"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg></button>
            </div>
            <div class="sub-url-wrap" style="margin-top:6px">
              <span style="font-size:.65rem;color:var(--muted);flex-shrink:0">Token</span>
              <code id="upload-token-text" style="font-size:11px">—</code>
              <button class="btn btn-ghost btn-sm btn-icon" onclick="rotateUploadToken()" title="Rotate" data-i18n-title="upload.rotateTitle"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg></button>
              <button class="btn btn-ghost btn-sm btn-icon" onclick="copyUploadToken()" title="Copy Token" data-i18n-title="upload.copyTokenTitle"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg></button>
            </div>
            <div class="field-hint" data-i18n-html="upload.hint">
              <code>POST</code> the endpoint with <code>{"nodes":["vless://..."]}</code> and <code>?token=&lt;TOKEN&gt;</code> to store the nodes in this project.
            </div>
          </div>
        </section>

        <section class="panel" id="panel-log" role="tabpanel" aria-labelledby="tab-log">
          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <div class="card-label" style="margin-bottom:0" data-i18n="audit.title">Audit Log</div>
              <div style="display:flex;gap:8px">
                <button class="btn btn-ghost btn-sm btn-icon" onclick="loadAuditLog()" title="Refresh" data-i18n-title="audit.refreshTitle"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg></button>
                <button class="btn btn-ghost btn-sm" onclick="clearAuditLog()" title="Clear" data-i18n-title="audit.clearTitle"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg><span data-i18n="audit.clear">Clear</span></button>
              </div>
            </div>
            <div id="audit-list" class="audit-list" style="color:var(--text)">
              <div style="text-align:center;color:var(--muted);padding:20px 0" data-i18n="common.loading">Loading…</div>
            </div>
          </div>
        </section>
      </div>
    </div>
  </div>

  <!-- ── QR modal ── -->
  <div id="qr-bg" class="modal-backdrop">
    <div class="card modal-card" style="text-align:center">
      <div class="card-label" data-i18n="qr.title">Scan to Import</div>
      <div id="qr-container" class="qr-box"></div>
      <br>
      <button class="btn btn-ghost btn-sm" onclick="document.getElementById('qr-bg').style.display='none'" data-i18n="common.close">Close</button>
    </div>
  </div>

  <!-- ── Create / edit token modal ── -->
  <div id="token-create-bg" class="modal-backdrop">
    <div class="card modal-card wide">
      <div class="modal-head">
        <div class="card-label" id="token-create-title" data-i18n="tokenCreate.title">Create group</div>
        <button class="btn btn-ghost btn-sm" onclick="closeCreateTokenModal()" data-i18n="common.close">Close</button>
      </div>
      <div class="form-grid">
        <label class="form-field"><span data-i18n="tokenCreate.kind">Type</span>
          <select id="new-token-kind" class="select" onchange="onNewTokenKindChange()">
            <option value="dedicated" data-i18n="tokens.filterDedicated">Dedicated node</option>
            <option value="pool" data-i18n="tokens.filterPool">Daily group</option>
            <option value="nodes" data-i18n="tokens.filterNodes">Local nodes</option>
          </select>
        </label>
        <label class="form-field"><span data-i18n="tokenCreate.name">Name</span>
          <input id="new-token-name" class="select" type="text" maxlength="120">
        </label>
        <label class="form-field"><span data-i18n="tokenCreate.owner">User</span>
          <input id="new-token-owner" class="select" type="text" maxlength="100" placeholder="User name" data-i18n-placeholder="tokenCreate.ownerPlaceholder">
        </label>
        <label class="form-field"><span data-i18n="tokenCreate.remark">Remark</span>
          <input id="new-token-remark" class="select" type="text" maxlength="500" placeholder="Internal note" data-i18n-placeholder="tokenCreate.remarkPlaceholder">
        </label>
      </div>
      <div id="new-token-dedicated-fields" class="form-grid">
        <label class="form-field"><span data-i18n="tokenCreate.source">Source</span>
          <select id="new-token-source" class="select" onchange="onNewTokenSourceChange()"></select>
        </label>
        <label class="form-field"><span data-i18n="tokenCreate.node">Node</span>
          <select id="new-token-node" class="select"></select>
        </label>
      </div>
      <div id="new-token-pool-fields" class="form-grid">
        <div class="form-field"><span data-i18n="tokenCreate.sources">Sources</span>
          <div id="new-token-sources" class="check-list"></div>
        </div>
        <label class="form-field"><span data-i18n="tokenCreate.country">Country</span>
          <select id="new-token-country" class="select"></select>
        </label>
      </div>
      <div class="err-msg" id="token-create-err"></div>
      <div style="margin-top:14px;display:flex;gap:10px">
        <button class="btn btn-primary" onclick="saveNewToken()" data-i18n="common.save">Save</button>
        <button class="btn btn-ghost" onclick="closeCreateTokenModal()" data-i18n="common.cancel">Cancel</button>
      </div>
    </div>
  </div>

  <!-- ── Token node selector modal ── -->
  <div id="token-modal-bg" class="modal-backdrop">
    <div class="card modal-card wide">
      <div class="modal-head">
        <div class="card-label" data-i18n="tokenModal.title">Assign Nodes</div>
        <div style="display:flex;gap:8px">
          <button class="btn btn-ghost btn-sm" onclick="selectAllTokenNodes()" data-i18n="tokenModal.all">All</button>
          <button class="btn btn-ghost btn-sm" onclick="deselectAllTokenNodes()" data-i18n="tokenModal.none">None</button>
          <button class="btn btn-ghost btn-sm" onclick="closeTokenModal()" data-i18n="common.close">Close</button>
        </div>
      </div>
      <div id="token-node-selector" style="max-height:50vh;overflow-y:auto"></div>
      <div style="margin-top:14px;display:flex;gap:10px">
        <button class="btn btn-primary" onclick="saveTokenNodes()" data-i18n="common.save">Save</button>
        <button class="btn btn-ghost" onclick="closeTokenModal()" data-i18n="common.cancel">Cancel</button>
      </div>
    </div>
  </div>
</div>

<div id="toast"></div>

<script>
// ── State ──
const VERSION = ${JSON.stringify(VERSION)};
let SESSION = localStorage.getItem('sub_session') || null;
let storedNodes = [];   // nodes from KV (editable)
let envNodes    = [];   // nodes from env vars (read-only)
let subUrl      = '';
let tokens      = {};
let primarySubToken = '';
let upstreamSources = [];
let countries = [];
let inventoryNodes = [];
let inventoryTotal = 0;
let unknownCountryCount = 0;
let editingToken = null;
let editingTokenForm = null;
let selectedClientGroup = '';
let clientGroupItems = [];
let clientGroupFiltered = [];
let tokenSearch = '';
let tokenKindFilter = 'all';
let inventoryTimer = null;
let latestVersion = null;

// ── i18n ──
const I18N = ${JSON.stringify(LOCALES).replace(/</g, "\\u003c")};
const DEFAULT_LANG = ${JSON.stringify(DEFAULT_LANG)};
let lang = DEFAULT_LANG;

function t(key, vars) {
  const dict = I18N[lang] || I18N[DEFAULT_LANG] || {};
  let s = dict[key];
  if (s == null) s = (I18N[DEFAULT_LANG] || {})[key];
  if (s == null) return key;
  if (vars) s = s.replace(/\\{(\\w+)\\}/g, (m, k) => (vars[k] != null ? String(vars[k]) : m));
  return s;
}

function detectLang() {
  const stored = localStorage.getItem('sub_lang');
  if (stored && I18N[stored]) return stored;
  const nav = (navigator.language || '').toLowerCase();
  return nav.startsWith('zh') ? 'zh' : DEFAULT_LANG;
}

function applyI18n() {
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  document.title = t('app.title');
  document.documentElement.style.setProperty('--hidden-label', JSON.stringify(t('common.hidden')));
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-title]').forEach(el => {
    const val = t(el.dataset.i18nTitle);
    el.title = val;
    el.setAttribute('aria-label', val);
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => { el.placeholder = t(el.dataset.i18nPlaceholder); });
  document.querySelectorAll('[data-i18n-html]').forEach(el => { el.innerHTML = t(el.dataset.i18nHtml); });
  document.querySelectorAll('.lang-toggle').forEach(el => {
    el.textContent = lang === 'zh' ? 'EN' : 'CN';
  });
  if (latestVersion) showUpdateBanner(latestVersion);
}

function refreshDynamicI18n() {
  renderNodes();
  renderTokens();
  if (subUrl) setClientUrl();
  if (activeTab === 'upstream') loadUpstream();
  if (activeTab === 'log') loadAuditLog();
}

function initLang() {
  lang = detectLang();
  applyI18n();
  const subEl = document.getElementById('sub-url-text');
  if (subEl && !subUrl) subEl.textContent = t('common.loading');
}

function setLang(next) {
  if (!I18N[next]) return;
  lang = next;
  localStorage.setItem('sub_lang', lang);
  applyI18n();
  refreshDynamicI18n();
}

function toggleLang() {
  setLang(lang === 'zh' ? 'en' : 'zh');
}

// ⚠️ 与 shared.js VALID_SCHEMES 保持同步（浏览器端内联代码无法 import 服务端模块）
const SCHEMES = ['vless://','vmess://','trojan://','ss://','ssr://','hysteria2://','hy2://','tuic://','anytls://','naive://'];

// ── Tabs ──
const TABS = ['subscription', 'client', 'nodes', 'tokens', 'upstream', 'upload', 'log'];
const TAB_HOOKS = {
  client: setClientUrl,
  upstream() { loadUpstream(); loadUploadUrl(); },
  upload: loadUploadUrl,
  log: loadAuditLog,
};
let activeTab = 'subscription';

// ── Tab navigation ──
function tabFromHash() {
  let h = location.hash || '';
  if (h.startsWith('#')) h = h.slice(1);
  if (h.startsWith('/')) h = h.slice(1);
  return TABS.includes(h) ? h : 'subscription';
}

function showTab(id, opts = {}) {
  if (!TABS.includes(id)) id = 'subscription';
  activeTab = id;
  document.querySelectorAll('.rail-item').forEach(btn => {
    const on = btn.dataset.tab === id;
    btn.classList.toggle('active', on);
    btn.setAttribute('aria-selected', on ? 'true' : 'false');
    btn.tabIndex = on ? 0 : -1;
  });
  document.querySelectorAll('.panel').forEach(p => {
    p.classList.toggle('active', p.id === 'panel-' + id);
  });
  if (TAB_HOOKS[id]) TAB_HOOKS[id]();
  if (opts.updateHash !== false) {
    const hash = '#' + id;
    if (location.hash !== hash) history.replaceState(null, '', hash);
  }
}

function refreshActiveTabData() {
  if (activeTab === 'client') setClientUrl();
  if (activeTab === 'upload') loadUploadUrl();
  if (activeTab === 'upstream') { loadUpstream(); loadUploadUrl(); }
}

function initRailKeys() {
  const rail = document.getElementById('tab-rail');
  if (!rail) return;
  rail.addEventListener('keydown', e => {
    const keys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End'];
    if (!keys.includes(e.key)) return;
    const items = [...rail.querySelectorAll('.rail-item')];
    const idx = items.findIndex(b => b.dataset.tab === activeTab);
    let next = idx < 0 ? 0 : idx;
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = (next - 1 + items.length) % items.length;
    else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = (next + 1) % items.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = items.length - 1;
    e.preventDefault();
    const btn = items[next];
    if (btn) { showTab(btn.dataset.tab); btn.focus(); }
  });
}

// ── Boot ──
;(async () => {
  initLang();
  initTheme();
  initRailKeys();
  ['client-core', 'client-platform', 'client-preset'].forEach(initCustomSelect);
  window.addEventListener('hashchange', () => showTab(tabFromHash(), { updateHash: false }));
  if (SESSION) {
    const ok = await verifySession();
    if (ok) { showMain(); await loadAll(); refreshActiveTabData(); return; }
    SESSION = null; localStorage.removeItem('sub_session');
  }
  switchView('v-login');
  document.getElementById('pwd-input').focus();
})();

// ── Views ──
function switchView(id) {
  document.body.dataset.view = id;
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  document.querySelectorAll('.admin-only').forEach(el => el.classList.toggle('show', id === 'v-main'));
  if (id === 'v-login') {
    document.getElementById('login-err').textContent = '';
  }
}

// ── API ──
async function api(method, path, body) {
  const opts = {
    method,
    headers: { 'Content-Type': 'application/json' },
  };
  if (SESSION) opts.headers['Authorization'] = 'Bearer ' + SESSION;
  if (body !== undefined) opts.body = JSON.stringify(body);
  try {
    const r = await fetch(path, opts);
    const data = await r.json();
    return { ok: r.ok, status: r.status, data };
  } catch {
    return { ok: false, status: 0, data: { error: 'Network error' } };
  }
}

async function verifySession() {
  try {
    const { ok } = await api('GET', '/api/nodes');
    return ok;
  } catch { return false; }
}

// ── Login ──
async function doLogin() {
  const btn = document.getElementById('login-btn');
  const err = document.getElementById('login-err');
  const pwd = document.getElementById('pwd-input').value;
  err.textContent = '';
  if (!pwd) { err.textContent = 'Enter password'; return; }

  btn.classList.add('loading'); btn.disabled = true;
  try {
    const { ok, data } = await api('POST', '/api/login', { password: pwd });
    if (!ok) { err.textContent = data.error || 'Login failed'; return; }
    SESSION = data.token;
    localStorage.setItem('sub_session', SESSION);
    document.getElementById('pwd-input').value = '';
    showMain();
    await loadAll();
    refreshActiveTabData();
  } catch(e) {
    err.textContent = 'Network error';
  } finally {
    btn.classList.remove('loading'); btn.disabled = false;
  }
}

document.getElementById('pwd-input').addEventListener('keydown', e => {
  if (e.key === 'Enter') doLogin();
});

// ── Logout ──
async function doLogout() {
  try { await api('POST', '/api/logout'); } catch {}
  SESSION = null; localStorage.removeItem('sub_session');
  storedNodes = []; envNodes = []; subUrl = '';
  renderNodes();
  activeTab = 'subscription';
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  switchView('v-login');
  document.getElementById('pwd-input').focus();
}

// ── Load data ──
async function loadAll() {
  await Promise.all([loadNodes(), loadSubUrl(), loadTokens(), loadUpstream()]);
}

async function loadNodes() {
  const { ok, data } = await api('GET', '/api/nodes');
  if (!ok) { toast('Failed to load nodes', 'err'); return; }
  envNodes    = data.envNodes    || [];
  storedNodes = data.storedNodes || [];
  renderNodes();
}

async function loadSubUrl() {
  const { ok, data } = await api('GET', '/api/sub-url');
  if (!ok) return;
  subUrl = data.url;
  document.getElementById('sub-url-text').textContent = subUrl;
  setClientUrl();
}

async function loadTokens() {
  const { ok, data } = await api('GET', '/api/sub-tokens');
  if (!ok) return;
  primarySubToken = data.primary || '';
  tokens = data.tokens || {};
  renderTokens();
}

function showMain() { switchView('v-main'); showTab(tabFromHash()); checkUpdate(); }

// ── Render nodes ──
function renderNodes() {
  const list = document.getElementById('node-list');
  const empty = document.getElementById('empty-hint');
  list.innerHTML = '';

  const all = [...envNodes.map(n => ({n, env:true})), ...storedNodes.map(n => ({n, env:false}))];

  if (all.length === 0) { empty.style.display = 'block'; }
  else { empty.style.display = 'none'; }

  all.sort((a, b) => {
    const sa = SCHEMES.find(s => a.n.startsWith(s)) || "";
    const sb = SCHEMES.find(s => b.n.startsWith(s)) || "";
    return sa.localeCompare(sb) || a.n.localeCompare(b.n);
  });

  all.forEach(({n, env}, idx) => {
    const row = document.createElement('div');
    row.className = 'node-row' + (env ? ' env-row' : '');

    const scheme = SCHEMES.find(s => n.startsWith(s)) || '';
    const schemeLabel = scheme.replace('://', '');

    let name = n;
    let host = '';
    try {
      const u = new URL(n);
      host = u.port ? u.hostname + ':' + u.port : u.hostname;
      const hash = n.lastIndexOf('#');
      if (hash !== -1) name = decodeURIComponent(n.slice(hash + 1));
      else name = host;
    } catch {}

    row.innerHTML = \`
      <span class="node-scheme">\${schemeLabel}</span>
      <span class="node-main">
        <span class="node-name" title="\${escHtml(n)}">\${escHtml(name)}</span>
        \${host ? \`<span class="node-host">\${escHtml(host)}</span>\` : ''}
      </span>
      <span class="node-acts">
        <button class="copy-btn" title="\${t('nodes.copyTitle')}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg></button>
        <button class="qr-btn" data-uri="\${escHtml(n)}" title="\${t('nodes.qrTitle')}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="5" height="5" x="3" y="3" rx="1"/><rect width="5" height="5" x="16" y="3" rx="1"/><rect width="5" height="5" x="3" y="16" rx="1"/><path d="M21 16h-3a2 2 0 0 0-2 2v3"/><path d="M21 21v.01"/><path d="M12 7v3a2 2 0 0 1-2 2H7"/><path d="M3 12h.01"/><path d="M12 3h.01"/><path d="M12 16v.01"/><path d="M16 12h1"/><path d="M21 12v.01"/><path d="M12 21v-1"/></svg></button>
        \${env ? '' : \`<button class="del-btn" onclick="delNode(\${storedNodes.indexOf(n)})" title="\${t('nodes.removeTitle')}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg></button>\`}
      </span>
    \`;

    list.appendChild(row);
    row.addEventListener("click", (e) => {
      if (e.target.closest(".del-btn")) return;
      if (e.target.closest(".qr-btn")) { showQR(e.target.closest(".qr-btn").dataset.uri); return; }
      if (e.target.closest(".copy-btn")) { copyAndToast(n, "toast.copied"); return; }
      copyAndToast(n, "toast.copiedClipboard");
    });
  });

  const nodeBadge = document.getElementById('tab-badge-nodes');
  if (nodeBadge) nodeBadge.textContent = all.length ? String(all.length) : '';
}

function escHtml(s) {
  if (s == null) return '';
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function flagHtml(code) {
  const upper = String(code || '').toUpperCase();
  if (!/^[A-Z]{2}$/.test(upper) || upper === 'ZZ') return '';
  return '<span class="flag flag-' + upper.toLowerCase() + '" aria-hidden="true"></span>';
}

function flagEl(code) {
  const upper = String(code || '').toUpperCase();
  if (!/^[A-Z]{2}$/.test(upper) || upper === 'ZZ') return null;
  const span = document.createElement('span');
  span.className = 'flag flag-' + upper.toLowerCase();
  span.setAttribute('aria-hidden', 'true');
  return span;
}

function stripFlagEmoji(name) {
  const raw = String(name || '');
  let out = '';
  for (const ch of raw) {
    const cp = ch.codePointAt(0);
    if (cp >= 0x1f1e6 && cp <= 0x1f1ff) continue;
    out += ch;
  }
  return out.trim() || raw;
}

// ── Client export groups ──
function upstreamLabel(u) {
  if (u.name) return u.name;
  try { return new URL(u.url).hostname; } catch { return "Source " + String(u.hash || "").slice(0, 6); }
}

function clientTokenLabel(config) {
  const parts = [];
  if (config?.name) parts.push(config.name);
  else parts.push(t('tokens.unnamed'));
  if (config?.owner) parts.push(config.owner);
  if (config?.country) parts.push(config.country);
  return parts.join(' · ');
}

function renderClientGroups() {
  const input = document.getElementById("client-group");
  if (!input) return;
  clientGroupItems = [{ value: "", label: t('client.groupAll'), kind: "all" }];
  for (const [token, config] of Object.entries(tokens)) {
    clientGroupItems.push({
      value: token,
      label: clientTokenLabel(config),
      kind: config?.kind || 'nodes',
    });
  }
  for (const u of upstreamSources) {
    if (!u.hash) continue;
    clientGroupItems.push({
      value: "upstream:" + u.hash,
      label: upstreamLabel(u),
      kind: "upstream",
    });
  }
  const exists = clientGroupItems.some(i => i.value === selectedClientGroup);
  if (!exists) selectedClientGroup = "";
  const current = clientGroupItems.find(i => i.value === selectedClientGroup);
  if (document.activeElement !== input) input.value = current ? current.label : '';
  renderClientGroupList("");
  if (subUrl) setClientUrl();
}

function renderClientGroupList(query) {
  const list = document.getElementById("client-group-list");
  if (!list) return;
  const q = String(query || '').trim().toLowerCase();
  clientGroupFiltered = clientGroupItems.filter(item =>
    !q || item.label.toLowerCase().includes(q) || item.value.toLowerCase().includes(q)
  );
  list.innerHTML = '';
  if (clientGroupFiltered.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'combo-empty';
    empty.textContent = t('client.groupEmpty');
    list.appendChild(empty);
    return;
  }
  clientGroupFiltered.forEach((item) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'combo-item' + (item.value === selectedClientGroup ? ' selected' : '');
    btn.textContent = item.label;
    btn.addEventListener('mousedown', (e) => {
      e.preventDefault();
      selectClientGroup(item.value);
    });
    list.appendChild(btn);
  });
}

function openClientGroups() {
  renderClientGroupList('');
  const list = document.getElementById('client-group-list');
  list?.classList.add('open');
  const input = document.getElementById('client-group');
  if (input) input.select();
}

function onClientGroupInput() {
  renderClientGroupList(document.getElementById('client-group')?.value || '');
  document.getElementById('client-group-list')?.classList.add('open');
}

function closeClientGroups() {
  document.getElementById('client-group-list')?.classList.remove('open');
}

function selectClientGroup(value) {
  selectedClientGroup = value || '';
  const input = document.getElementById('client-group');
  const item = clientGroupItems.find(i => i.value === selectedClientGroup);
  if (input) input.value = item ? item.label : '';
  closeClientGroups();
  setClientUrl();
}

function onClientGroupKey(e) {
  if (e.key === 'Escape') { closeClientGroups(); return; }
  if (e.key === 'Enter') {
    const first = clientGroupFiltered[0];
    if (first) { e.preventDefault(); selectClientGroup(first.value); }
  }
  if (e.key === 'ArrowDown') {
    const first = document.querySelector('#client-group-list .combo-item');
    if (first) { e.preventDefault(); first.focus(); }
  }
}

// ── Custom select (config export dropdowns) ──
function closeAllCustomSelects(exceptId) {
  document.querySelectorAll('.custom-select .combo-list.open').forEach((list) => {
    if (exceptId && list.id === exceptId) return;
    list.classList.remove('open');
    const btn = list.parentElement?.querySelector('.custom-select-btn');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  });
}

function toggleCustomSelect(id) {
  const list = document.getElementById(id + '-list');
  const btn = document.getElementById(id + '-btn');
  if (!list || !btn) return;
  const willOpen = !list.classList.contains('open');
  closeAllCustomSelects(list.id);
  closeClientGroups();
  list.classList.toggle('open', willOpen);
  btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
}

function syncCustomSelect(id) {
  const sel = document.getElementById(id);
  const btn = document.getElementById(id + '-btn');
  const list = document.getElementById(id + '-list');
  if (!sel || !btn || !list) return;
  const selected = sel.options[sel.selectedIndex];
  btn.textContent = selected ? selected.textContent : '';
  list.innerHTML = '';
  for (const opt of sel.options) {
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'combo-item' + (opt.value === sel.value ? ' selected' : '');
    item.setAttribute('role', 'option');
    item.textContent = opt.textContent;
    item.addEventListener('mousedown', (e) => e.preventDefault());
    item.addEventListener('click', () => {
      sel.value = opt.value;
      closeAllCustomSelects();
      sel.dispatchEvent(new Event('change', { bubbles: true }));
      syncCustomSelect(id);
    });
    list.appendChild(item);
  }
}

function initCustomSelect(id) {
  const sel = document.getElementById(id);
  if (!sel || sel.dataset.enhanced) return;
  const wrap = document.createElement('div');
  wrap.className = 'combo custom-select';
  wrap.id = id + '-combo';
  sel.parentNode.insertBefore(wrap, sel);
  wrap.appendChild(sel);
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.id = id + '-btn';
  btn.className = 'combo-input custom-select-btn';
  btn.setAttribute('aria-haspopup', 'listbox');
  btn.setAttribute('aria-expanded', 'false');
  const list = document.createElement('div');
  list.className = 'combo-list';
  list.id = id + '-list';
  list.setAttribute('role', 'listbox');
  wrap.appendChild(btn);
  wrap.appendChild(list);
  sel.dataset.enhanced = '1';
  btn.addEventListener('click', () => toggleCustomSelect(id));
  btn.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
      e.preventDefault();
      if (!list.classList.contains('open')) toggleCustomSelect(id);
      const first = list.querySelector('.combo-item');
      if (first) first.focus();
    } else if (e.key === 'Escape') {
      closeAllCustomSelects();
    }
  });
  sel.addEventListener('change', () => syncCustomSelect(id));
  syncCustomSelect(id);
}

// ── Render tokens ──
function tokenKindOf(config) {
  return config?.kind || 'nodes';
}

function renderTokens() {
  renderClientGroups();
  const list = document.getElementById('token-list');
  const entries = Object.entries(tokens);
  const tokenBadge = document.getElementById('tab-badge-tokens');
  if (tokenBadge) tokenBadge.textContent = entries.length ? String(entries.length) : '';
  const q = String(tokenSearch || '').trim().toLowerCase();
  const filtered = entries.filter(([, config]) => {
    const kind = tokenKindOf(config);
    if (tokenKindFilter !== 'all' && kind !== tokenKindFilter) return false;
    if (!q) return true;
    const hay = [config.name, config.owner, config.remark, config.country, config.nodeName, config.sourceHash]
      .filter(Boolean).join(' ').toLowerCase();
    return hay.includes(q);
  });
  if (entries.length === 0) {
    list.innerHTML = '<div style="text-align:center;color:var(--muted);font-size:.75rem;padding:12px 0">' + t('tokens.empty') + '</div>';
    return;
  }
  if (filtered.length === 0) {
    list.innerHTML = '<div style="text-align:center;color:var(--muted);font-size:.75rem;padding:12px 0">' + t('tokens.noMatch') + '</div>';
    return;
  }
  list.innerHTML = filtered.map(([token, config]) => {
    const name = config.name || t('tokens.unnamed');
    const kind = tokenKindOf(config);
    const nodes = config.nodes || [];
    const count = config.resolvedCount != null ? config.resolvedCount : (kind === 'nodes' ? nodes.length : (kind === 'dedicated' ? 1 : 0));
    const tokenUrl = subUrl ? \`\${new URL(subUrl).origin}/sub?token=\${encodeURIComponent(token)}\` : '';
    const country = config.country ? '<span class="token-country">' + flagHtml(config.country) + ' ' + escHtml(config.country) + '</span>' : '';
    const owner = config.owner ? \`<span class="token-owner" title="\${escHtml(config.owner)}">\${escHtml(config.owner)}</span>\` : '';
    const remark = config.remark ? \`<span class="token-remark" title="\${escHtml(config.remark)}">\${escHtml(config.remark)}</span>\` : '';
    const editBtn = kind === 'nodes'
      ? \`<button class="btn btn-ghost btn-sm btn-icon" onclick="editTokenNodes('\${token}')" title="\${t('tokens.editNodesTitle')}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg></button>\`
      : \`<button class="btn btn-ghost btn-sm btn-icon" onclick="openEditTokenModal('\${token}')" title="\${t('tokens.editTitle')}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg></button>\`;
    return \`
      <div class="token-row">
        <div class="token-info">
          <span class="badge kind-\${kind}">\${t('tokens.type.' + kind)}</span>
          \${country}
          <span class="token-name-label" onclick="editToken('\${token}')" title="\${t('tokens.renameTitle')}">\${escHtml(name)}</span>
          \${owner}\${remark}
          <code class="token-val" onclick="copyToken('\${token}')" title="\${t('tokens.copyTitle')}">\${token.substring(0,16)}…</code>
          <span class="badge">\${t('tokens.badge', { n: count })}</span>
        </div>
        <div class="token-acts">
          <button class="btn btn-ghost btn-sm btn-icon" onclick="copyTokenUrl('\${tokenUrl}')" title="\${t('tokens.copyUrlTitle')}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg></button>
          <button class="btn btn-ghost btn-sm btn-icon" onclick="showTokenQR('\${token}')" title="\${t('tokens.qrTitle')}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="5" height="5" x="3" y="3" rx="1"/><rect width="5" height="5" x="16" y="3" rx="1"/><rect width="5" height="5" x="3" y="16" rx="1"/><path d="M21 16h-3a2 2 0 0 0-2 2v3"/><path d="M21 21v.01"/><path d="M12 7v3a2 2 0 0 1-2 2H7"/><path d="M3 12h.01"/><path d="M12 3h.01"/><path d="M12 16v.01"/><path d="M16 12h1"/><path d="M21 12v.01"/><path d="M12 21v-1"/></svg></button>
          <button class="btn btn-ghost btn-sm btn-icon" onclick="rotateScopedToken('\${token}')" title="\${t('tokens.rotateTitle')}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg></button>
          \${editBtn}
          <button class="btn btn-ghost btn-sm btn-icon" onclick="deleteToken('\${token}')" title="\${t('tokens.deleteTitle')}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg></button>
        </div>
      </div>
    \`;
  }).join('');
}

function onTokenFilterChange() {
  tokenSearch = document.getElementById('token-search')?.value || '';
  tokenKindFilter = document.getElementById('token-kind-filter')?.value || 'all';
  renderTokens();
}

// ── Add node ──
function addNode() {
  const input = document.getElementById('add-input');
  const err = document.getElementById('add-err');
  let raw = input.value.trim();
  err.textContent = '';

  if (!raw) { err.textContent = 'Enter one or more node URIs'; return; }

  try {
    const decoded = atob(raw.replace(/\\s/g,''));
    if (SCHEMES.some(s => decoded.includes(s))) raw = decoded;
  } catch {}

  const lines = raw.split(/[\\n\\r|]/).map(l => l.trim()).filter(Boolean);
  const valid = lines.filter(l => SCHEMES.some(s => l.startsWith(s)));

  if (valid.length === 0) {
    err.textContent = 'Unrecognized scheme. Must start with vless://, vmess://, etc.';
    return;
  }

  const dupes = valid.filter(n => storedNodes.includes(n) || envNodes.includes(n));
  const fresh = valid.filter(n => !storedNodes.includes(n) && !envNodes.includes(n));

  fresh.forEach(n => storedNodes.push(n));
  input.value = '';
  renderNodes();
  saveNodes();

  const msgs = [];
  if (fresh.length) msgs.push(t('toast.imported', { n: fresh.length }));
  if (dupes.length) msgs.push(t('toast.skippedDupes', { n: dupes.length }));
  toast(msgs.join(', '), 'ok');
}

// ── Delete node ──
function delNode(idx) {
  storedNodes.splice(idx, 1);
  renderNodes();
  saveNodes();
}

// ── Save nodes ──
async function saveNodes() {
  const s = document.getElementById('save-status');
  s.textContent = t('nodes.saving');
  s.className = 'save-status saving';
  try {
    const { ok, data } = await api('PUT', '/api/nodes', { nodes: storedNodes });
    if (!ok) {
      s.textContent = 'Save error';
      s.className = 'save-status err';
      toast(data.error || 'Save failed', 'err');
      return;
    }
    s.textContent = t('nodes.saved');
    s.className = 'save-status ok';
    setTimeout(() => { s.textContent = ''; s.className = 'save-status'; }, 2000);
  } catch {
    s.textContent = 'Save error';
    s.className = 'save-status err';
    toast('Network error', 'err');
  }
}

// ── Clipboard ──
async function copyToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {}
  }
  // Legacy fallback for when Async Clipboard is unavailable or rejected
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-9999px';
    ta.style.left = '-9999px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    ta.setSelectionRange(0, ta.value.length);
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

async function copyAndToast(text, okKey) {
  const ok = await copyToClipboard(text);
  if (ok) toast(t(okKey), 'ok');
  else toast('Copy failed', 'err');
  return ok;
}

async function copyToken(token) {
  await copyAndToast(token, 'toast.tokenCopied');
}

async function copyTokenUrl(tokenUrl) {
  await copyAndToast(tokenUrl, 'toast.urlCopied');
}

// ── Copy sub URL ──
async function copySubUrl() {
  if (!subUrl) return;
  await copyAndToast(subUrl, 'toast.copiedBang');
}

// ── Token CRUD ──

async function deleteToken(token) {
  if (!confirm(t('confirm.deleteToken', { prefix: token.substring(0, 8) }))) return;
  const { ok } = await api('DELETE', \`/api/sub-tokens?token=\${encodeURIComponent(token)}\`);
  if (!ok) { toast('Failed to delete token', 'err'); return; }
  delete tokens[token];
  renderTokens();
  loadCountries();
  loadUpstreamInventory();
  toast(t('toast.tokenDeleted'), 'ok');
}

async function rotateScopedToken(oldToken) {
  if (!confirm(t('confirm.rotateToken', { prefix: oldToken.substring(0, 8) }))) return;
  const { ok, data } = await api('POST', '/api/sub-tokens/rotate', { token: oldToken });
  if (!ok) { toast('Failed to rotate token', 'err'); return; }
  const fresh = data.token;
  const { token: _ignored, ...config } = data;
  const nextTokens = {};
  for (const [key, value] of Object.entries(tokens)) {
    if (key === oldToken) nextTokens[fresh] = config;
    else nextTokens[key] = value;
  }
  tokens = nextTokens;
  renderTokens();
  toast(t('toast.tokenRotated'), 'ok');
}

async function editTokenName(token) {
  const current = tokens[token]?.name || '';
  const name = prompt(t('prompt.tokenName'), current);
  if (name === null) return;
  const { ok } = await api('PUT', '/api/sub-tokens', { token, name });
  if (!ok) { toast('Failed to update name', 'err'); return; }
  tokens[token].name = name;
  renderTokens();
  toast(t('toast.nameUpdated'), 'ok');
}

function editToken(token) {
  const config = tokens[token];
  if (!config) return;
  if (tokenKindOf(config) === 'nodes') editTokenName(token);
  else openEditTokenModal(token);
}

// ── Create / edit token modal ──
function fillSelect(el, options, selected) {
  el.innerHTML = '';
  options.forEach(([value, label]) => {
    const opt = document.createElement('option');
    opt.value = value;
    opt.textContent = label;
    el.appendChild(opt);
  });
  if (selected !== undefined && options.some(o => o[0] === selected)) el.value = selected;
}

function populateCreateSources(selected) {
  const el = document.getElementById('new-token-source');
  fillSelect(el, upstreamSources.filter(u => u.hash).map(u => [u.hash, upstreamLabel(u)]), selected);
}

function populateCreateCountries(selected) {
  const el = document.getElementById('new-token-country');
  const opts = [['', t('tokenCreate.countryAll')]];
  for (const c of countries) {
    opts.push([c.code, c.code + ' ' + (c.label || c.code) + ' (' + (c.free != null ? c.free + '/' : '') + (c.count || 0) + ')']);
  }
  fillSelect(el, opts, selected || '');
}

function populatePoolSources(selectedList) {
  const box = document.getElementById('new-token-sources');
  box.innerHTML = '';
  const selected = new Set(selectedList || []);
  for (const u of upstreamSources.filter(u => u.hash)) {
    const label = document.createElement('label');
    label.className = 'token-node-check';
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.value = u.hash;
    input.checked = selected.has(u.hash) || (!selectedList && upstreamSources.filter(x => x.hash)[0]?.hash === u.hash);
    const span = document.createElement('span');
    span.textContent = upstreamLabel(u);
    label.appendChild(input);
    label.appendChild(span);
    box.appendChild(label);
  }
  if (!box.children.length) {
    box.innerHTML = '<div class="field-hint">' + t('tokenCreate.noSources') + '</div>';
  }
}

async function loadDedicatedNodeOptions(sourceHash, selectedNode) {
  const el = document.getElementById('new-token-node');
  el.innerHTML = '<option value="">' + escHtml(t('common.loading')) + '</option>';
  if (!sourceHash) {
    fillSelect(el, [['', t('tokenCreate.noNodes')]], '');
    return;
  }
  const { ok, data } = await api('GET', '/api/upstream/nodes?source=' + encodeURIComponent(sourceHash) + '&status=all&pageSize=200');
  if (!ok) { fillSelect(el, [['', t('tokenCreate.noNodes')]], ''); return; }
  const nodes = (data.nodes || []).filter(n => n.eligible && (n.status === 'free' || n.nodeName === selectedNode));
  if (!nodes.length) {
    fillSelect(el, [['', t('tokenCreate.noNodes')]], '');
    return;
  }
  fillSelect(el, nodes.map(n => {
    const where = n.country?.code ? n.country.code + ' ' + (n.country.label || n.country.code) + ' · ' : '';
    const occ = n.status === 'assigned' ? ' · ' + (n.assignedTo?.owner || t('inventory.statusAssigned')) : '';
    return [n.nodeName, where + stripFlagEmoji(n.nodeName) + occ];
  }), selectedNode || nodes[0].nodeName);
}

async function onNewTokenSourceChange() {
  const source = document.getElementById('new-token-source')?.value || '';
  await loadDedicatedNodeOptions(source);
}

function onNewTokenKindChange() {
  const kind = document.getElementById('new-token-kind')?.value || 'dedicated';
  document.getElementById('new-token-dedicated-fields').style.display = kind === 'dedicated' ? '' : 'none';
  document.getElementById('new-token-pool-fields').style.display = kind === 'pool' ? '' : 'none';
}

async function openCreateTokenModal(prefill = {}) {
  editingTokenForm = null;
  document.getElementById('token-create-title').textContent = t('tokenCreate.title');
  const kindEl = document.getElementById('new-token-kind');
  kindEl.disabled = false;
  const kind = prefill.kind || 'dedicated';
  kindEl.value = kind;
  document.getElementById('new-token-name').value = prefill.name || '';
  document.getElementById('new-token-owner').value = prefill.owner || '';
  document.getElementById('new-token-remark').value = prefill.remark || '';
  document.getElementById('token-create-err').textContent = '';
  populateCreateSources(prefill.sourceHash || '');
  populateCreateCountries(prefill.country || '');
  populatePoolSources(prefill.sources || null);
  const sourceSel = document.getElementById('new-token-source');
  sourceSel.disabled = false;
  document.getElementById('new-token-node').disabled = false;
  document.getElementById('new-token-country').disabled = false;
  if (kind === 'dedicated') await loadDedicatedNodeOptions(sourceSel.value, prefill.nodeName || '');
  onNewTokenKindChange();
  document.getElementById('token-create-bg').style.display = 'flex';
}

async function openEditTokenModal(token) {
  const config = tokens[token];
  if (!config) return;
  editingTokenForm = token;
  const kind = tokenKindOf(config);
  document.getElementById('token-create-title').textContent = t('tokenCreate.editTitle');
  const kindEl = document.getElementById('new-token-kind');
  kindEl.value = kind;
  kindEl.disabled = true;
  document.getElementById('new-token-name').value = config.name || '';
  document.getElementById('new-token-owner').value = config.owner || '';
  document.getElementById('new-token-remark').value = config.remark || '';
  document.getElementById('token-create-err').textContent = '';
  populateCreateSources(config.sourceHash || '');
  populateCreateCountries(config.country || '');
  populatePoolSources(config.sources || []);
  document.getElementById('new-token-source').disabled = true;
  document.getElementById('new-token-node').disabled = true;
  if (kind === 'dedicated') await loadDedicatedNodeOptions(config.sourceHash, config.nodeName);
  onNewTokenKindChange();
  document.getElementById('token-create-bg').style.display = 'flex';
}

function closeCreateTokenModal() {
  document.getElementById('token-create-bg').style.display = 'none';
  editingTokenForm = null;
}

async function saveNewToken() {
  const err = document.getElementById('token-create-err');
  err.textContent = '';
  const kind = document.getElementById('new-token-kind').value;
  const name = document.getElementById('new-token-name').value.trim();
  const owner = document.getElementById('new-token-owner').value.trim();
  const remark = document.getElementById('new-token-remark').value.trim();
  if (kind === 'dedicated' && !owner) { err.textContent = t('tokenCreate.ownerRequired'); return; }
  let body = { kind, name, owner, remark };
  if (kind === 'dedicated') {
    const sourceHash = document.getElementById('new-token-source').value;
    const nodeName = document.getElementById('new-token-node').value;
    if (!sourceHash || !nodeName) { err.textContent = t('tokenCreate.nodeRequired'); return; }
    body.sourceHash = sourceHash;
    body.nodeName = nodeName;
  } else if (kind === 'pool') {
    const sources = [...document.querySelectorAll('#new-token-sources input:checked')].map(cb => cb.value);
    if (!sources.length) { err.textContent = t('tokenCreate.sourcesRequired'); return; }
    body.sources = sources;
    body.country = document.getElementById('new-token-country').value || null;
  }
  if (editingTokenForm) {
    body.token = editingTokenForm;
    const { ok, data } = await api('PUT', '/api/sub-tokens', body);
    if (!ok) { err.textContent = data.error || t('toast.failed'); return; }
    const { token: _ignored, ...config } = data;
    tokens[editingTokenForm] = { ...tokens[editingTokenForm], ...config };
    closeCreateTokenModal();
    renderTokens();
    loadTokens();
    loadCountries();
    loadUpstreamInventory();
    toast(t('toast.tokenUpdated'), 'ok');
    return;
  }
  const { ok, data } = await api('POST', '/api/sub-tokens', body);
  if (!ok) { err.textContent = data.error || t('toast.failed'); return; }
  const { token: fresh, ...config } = data;
  tokens[fresh] = config;
  closeCreateTokenModal();
  renderTokens();
  loadTokens();
  loadCountries();
  loadUpstreamInventory();
  if (kind === 'nodes') editTokenNodes(fresh);
  toast(t('toast.tokenCreated'), 'ok');
}

function editTokenNodes(token) {
  editingToken = token;
  const assigned = tokens[token]?.nodes || [];
  const container = document.getElementById('token-node-selector');
  const all = [...envNodes, ...storedNodes];

  container.innerHTML = '';
  if (all.length === 0) {
    container.innerHTML = '<div style="text-align:center;color:var(--muted);padding:24px">' + t('tokenModal.empty') + '</div>';
  } else {
    all.forEach((n) => {
      const scheme = SCHEMES.find(s => n.startsWith(s)) || '';
      const schemeLabel = scheme.replace('://', '');
      let label = n;
      try {
        const hash = n.lastIndexOf('#');
        if (hash !== -1) label = decodeURIComponent(n.slice(hash + 1));
        else { const u = new URL(n); label = u.hostname + ':' + u.port; }
      } catch {}

      const labelEl = document.createElement('label');
      labelEl.className = 'token-node-check';

      const input = document.createElement('input');
      input.type = 'checkbox';
      input.setAttribute('value', n);
      input.checked = assigned.includes(n);

      const schemeSpan = document.createElement('span');
      schemeSpan.className = 'node-scheme';
      schemeSpan.textContent = schemeLabel;

      const nameSpan = document.createElement('span');
      nameSpan.className = 'node-name';
      nameSpan.textContent = label;

      labelEl.appendChild(input);
      labelEl.appendChild(schemeSpan);
      labelEl.appendChild(nameSpan);
      container.appendChild(labelEl);
    });
  }
  document.getElementById('token-modal-bg').style.display = 'flex';
}

function selectAllTokenNodes() {
  document.querySelectorAll('#token-node-selector input[type=checkbox]').forEach(cb => { cb.checked = true; });
}
function deselectAllTokenNodes() {
  document.querySelectorAll('#token-node-selector input[type=checkbox]').forEach(cb => { cb.checked = false; });
}
function closeTokenModal() {
  document.getElementById('token-modal-bg').style.display = 'none';
  editingToken = null;
}

async function saveTokenNodes() {
  const checked = [...document.querySelectorAll('#token-node-selector input[type=checkbox]:checked')]
    .map(cb => cb.value);
  const { ok } = await api('PUT', '/api/sub-tokens', { token: editingToken, nodes: checked });
  if (!ok) { toast('Failed to save', 'err'); return; }
  tokens[editingToken].nodes = checked;
  renderTokens();
  closeTokenModal();
  toast(t('toast.tokenUpdated'), 'ok');
}

// ── Rotate sub token ──
async function rotateToken() {
  if (!confirm(t("confirm.rotateSubToken"))) return;
  const { ok, data } = await api("PUT", "/api/sub-token");
  if (!ok) { toast("Failed to rotate token", "err"); return; }
  const base = new URL(subUrl).origin;
  primarySubToken = data.token || '';
  subUrl = \`\${base}/sub?token=\${encodeURIComponent(data.token)}\`;
  document.getElementById("sub-url-text").textContent = subUrl;
  setClientUrl();
  toast(t("toast.tokenRotated"), "ok");
}

// ── Export Sing-box JSON ──
async function exportSingBox() {
  const { ok, data } = await api("GET", "/api/export/sing-box");
  if (!ok) { toast("Export failed", "err"); return; }

  const blob = new Blob([JSON.stringify({ outbounds: data.outbounds }, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "sing-box-outbounds.json";
  a.click();
  URL.revokeObjectURL(a.href);

  const msg = t("toast.exported", { n: data.count });
  if (data.errors && data.errors.length) toast(msg + \` · \${data.errors.length} parse error(s)\`, "err");
  else toast(msg, "ok");
}

// ── Client URL ──
const CLIENT_PLATFORMS = {
  mihomo: [
    ["windows", "Windows"],
    ["android", "Android"],
    ["kernel", "Linux"],
  ],
  singbox: [
    ["windows", "Windows"],
    ["android", "Android"],
    ["kernel", "Linux"],
    ["momo", "OpenWrt-momo"],
  ],
};

function clientCore() {
  const el = document.getElementById("client-core");
  return el ? el.value : "mihomo";
}

function clientExportPath(platform) {
  return clientCore() === "mihomo"
    ? "/api/export/mihomo/" + platform
    : "/api/export/" + platform;
}

function onClientCoreChange() {
  const core = clientCore();
  const sel = document.getElementById("client-platform");
  const current = sel.value;
  const platforms = CLIENT_PLATFORMS[core] || CLIENT_PLATFORMS.singbox;
  sel.innerHTML = platforms.map(([v, label]) => \`<option value="\${v}">\${label}</option>\`).join("");
  sel.value = platforms.some(([v]) => v === current) ? current : platforms[0][0];
  syncCustomSelect('client-platform');
  setClientUrl();
}

function clientExportUrl(platform, preset) {
  const path = clientExportPath(platform);
  const group = selectedClientGroup || "";
  if (!group) {
    return subUrl.replace("/sub?", path + "?") + "&preset=" + preset;
  }
  const base = new URL(subUrl).origin;
  if (group.startsWith("upstream:")) {
    const hash = group.slice("upstream:".length);
    let token = primarySubToken;
    if (!token) {
      try { token = new URL(subUrl).searchParams.get("token") || ""; } catch {}
    }
    const params = new URLSearchParams();
    if (token) params.set("token", token);
    params.set("source", hash);
    params.set("preset", preset);
    return \`\${base}\${path}?\${params.toString()}\`;
  }
  return \`\${base}\${path}?token=\${encodeURIComponent(group)}&preset=\${encodeURIComponent(preset)}\`;
}

async function copyClientUrl() {
  if (!subUrl) return;
  const platform = document.getElementById("client-platform").value;
  const preset = document.getElementById("client-preset").value;
  const clientUrl = clientExportUrl(platform, preset);
  await copyAndToast(clientUrl, "toast.urlCopied");
}

function setClientUrl() {
  if (!subUrl) { document.getElementById("client-url-text").textContent = "—"; return; }
  const platform = document.getElementById("client-platform").value;
  const preset = document.getElementById("client-preset").value;
  document.getElementById("client-url-text").textContent = clientExportUrl(platform, preset);
  document.getElementById("client-hint").textContent = t("client.hint." + platform);
}

// ── Upload URL ──
let uploadEp = '';
let uploadToken = '';

async function loadUploadUrl() {
  if (!subUrl) return;
  const { ok, data } = await api('GET', '/api/upload-token');
  if (!ok || !data.token) {
    uploadEp = ''; uploadToken = '';
    document.getElementById('upload-ep-text').textContent = '—';
    document.getElementById('upload-token-text').textContent = '—';
    return;
  }
  const origin = new URL(subUrl).origin;
  uploadEp = origin + '/api/upload';
  uploadToken = data.token;
  document.getElementById('upload-ep-text').textContent = uploadEp;
  document.getElementById('upload-token-text').textContent = uploadToken;
}

async function copyUploadEp() {
  if (!uploadEp) return;
  await copyAndToast(uploadEp, 'toast.urlCopied');
}

async function copyUploadToken() {
  if (!uploadToken) return;
  await copyAndToast(uploadToken, 'toast.tokenCopied');
}

async function rotateUploadToken() {
  if (!subUrl || !confirm(t('confirm.rotateUploadToken'))) return;
  const { ok, data } = await api('PUT', '/api/upload-token');
  if (!ok) { toast('Failed to rotate', 'err'); return; }
  uploadToken = data.token;
  document.getElementById('upload-token-text').textContent = uploadToken;
  toast(t('toast.uploadTokenRotated'), 'ok');
}

// ── QR Code ──
async function loadQrLib() {
  if (window.QRCode) return;
  await new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js';
    s.integrity = 'sha384-3zSEDfvllQohrq0PHL1fOXJuC/jSOO34H46t6UQfobFOmxE5BpjjaIJY5F2/bMnU';
    s.crossOrigin = 'anonymous';
    s.onload = res; s.onerror = rej;
    document.head.appendChild(s);
  });
}

async function showQR(url) {
  if (!url) return;
  await loadQrLib();
  const container = document.getElementById('qr-container');
  container.innerHTML = '';
  new QRCode(container, {
    text: url,
    width: 200, height: 200,
    colorDark: '#1a1a2e', colorLight: '#ffffff',
  });
  document.getElementById('qr-bg').style.display = 'flex';
}

async function openQR() {
  await showQR(subUrl);
}

async function showTokenQR(token) {
  const origin = new URL(subUrl).origin;
  await showQR(\`\${origin}/sub?token=\${encodeURIComponent(token)}\`);
}

// ── Hide sensitive ──
function toggleHide() {
  document.body.classList.toggle('hide-sensitive');
  const btn = document.getElementById('hide-btn');
  if (btn) btn.classList.toggle('toggled', document.body.classList.contains('hide-sensitive'));
}

// ── Upstream sources ──
async function loadUpstream() {
  const { ok, data } = await api('GET', '/api/upstream');
  if (!ok) return;
  upstreamSources = data.urls || [];
  renderUpstream(upstreamSources);
  renderClientGroups();
  await loadCountries();
  renderInventoryFilters();
  await loadUpstreamInventory();
}

function formatLabel(format) {
  if (!format) return '';
  return t('upstream.format.' + format) || format;
}

function renderUpstream(urls) {
  const list = document.getElementById('upstream-list');
  if (urls.length === 0) {
    list.innerHTML = '<div style="text-align:center;color:var(--muted);padding:20px 0">' + t('upstream.empty') + '</div>';
    return;
  }
  list.innerHTML = urls.map((u, i) => {
    const age = u.lastSync ? fmtTime(u.lastSync) : t('upstream.never');
    const format = u.lastFormat ? formatLabel(u.lastFormat) : '';
    let status = '';
    if (u.lastError) {
      const cached = u.nodeCount ? ' · ' + t('upstream.usingCache', { n: u.nodeCount }) : '';
      status = \`<span class="upstream-badge err" title="\${escHtml(u.lastError)}">\${escHtml(u.lastError)}\${cached}</span>\`;
    } else {
      status = \`<span class="upstream-badge ok">\${t('upstream.nodes', { n: u.nodeCount || 0 })}</span>\`;
    }
    const protocols = u.protocols && Object.keys(u.protocols).length
      ? Object.entries(u.protocols).map(([k, v]) => \`\${k}:\${v}\`).join(' ')
      : '';
    const unsupported = u.unsupportedProtocols && Object.keys(u.unsupportedProtocols).length
      ? Object.entries(u.unsupportedProtocols).map(([k, v]) => \`\${k}:\${v}\`).join(' ')
      : '';
    const name = u.name || u.url.split('/').slice(0, 3).join('/');
    const showUrl = u.url && u.url !== name;
    return \`<div class="upstream-row">
      <div class="upstream-main">
        <div class="upstream-name" title="\${escHtml(name)}">\${escHtml(name)}</div>
        \${showUrl ? \`<div class="upstream-url" title="\${escHtml(u.url)}">\${escHtml(u.url)}</div>\` : ''}
        <div class="upstream-meta">\${status}<span class="upstream-age">\${age}</span>
          \${format ? \`<span class="upstream-badge">\${escHtml(format)}</span>\` : ''}
          \${u.mihomoSupported != null ? \`<span class="upstream-badge">\${t('upstream.mihomoSupported', { n: u.mihomoSupported })}</span>\` : ''}
          \${protocols ? \`<span class="upstream-protocols">\${escHtml(protocols)}</span>\` : ''}
          \${unsupported ? \`<span class="upstream-badge" style="color:var(--amber)">\${escHtml(t('upstream.unsupported', { list: unsupported }))}</span>\` : ''}
        </div>
      </div>
      <div class="upstream-acts">
        <button class="btn btn-ghost btn-sm" onclick="syncUpstream(\${i})">\${t('upstream.sync')}</button>
        <button class="del-btn" onclick="deleteUpstream(\${i})" title="\${t('upstream.removeTitle')}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg></button>
      </div>
    </div>\`;
  }).join('');
}

// ── Countries & node inventory ──
async function loadCountries() {
  const { ok, data } = await api('GET', '/api/countries');
  if (!ok) return;
  countries = data.countries || [];
  const unknown = data.unknown || { count: 0 };
  unknownCountryCount = unknown.count || 0;
  renderCountrySummary(unknown);
}

function renderCountrySummary(unknown) {
  const box = document.getElementById('country-summary');
  if (!box) return;
  box.innerHTML = '';
  if (!countries.length && !(unknown && unknown.count)) {
    box.innerHTML = '';
    return;
  }
  for (const c of countries) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'country-chip';
    chip.textContent = '';
    const flag = flagEl(c.code);
    if (flag) chip.appendChild(flag);
    chip.appendChild(document.createTextNode(' ' + (c.label || c.code) + ' ' + (c.free != null ? '· ' + c.free : '') + '/' + (c.count || 0)));
    chip.title = t('inventory.countryChipTitle', { free: c.free || 0, total: c.count || 0 });
    chip.addEventListener('click', () => {
      const sel = document.getElementById('up-node-country');
      if (sel) { sel.value = c.code; loadUpstreamInventory(); }
    });
    box.appendChild(chip);
  }
  if (unknown && unknown.count) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'country-chip unknown';
    chip.textContent = t('inventory.unknownChip', { n: unknown.count });
    chip.addEventListener('click', () => {
      const sel = document.getElementById('up-node-country');
      if (sel) { sel.value = 'ZZ'; loadUpstreamInventory(); }
    });
    box.appendChild(chip);
  }
}

function renderInventoryFilters() {
  const sourceSel = document.getElementById('up-node-source');
  if (sourceSel) {
    const prev = sourceSel.value;
    sourceSel.innerHTML = '<option value="">' + escHtml(t('inventory.allSources')) + '</option>' +
      upstreamSources.filter(u => u.hash).map(u => \`<option value="\${escHtml(u.hash)}">\${escHtml(upstreamLabel(u))}</option>\`).join('');
    if ([...sourceSel.options].some(o => o.value === prev)) sourceSel.value = prev;
  }
  const countrySel = document.getElementById('up-node-country');
  if (countrySel) {
    const prev = countrySel.value;
    const opts = ['<option value="">' + escHtml(t('inventory.allCountries')) + '</option>'];
    for (const c of countries) {
      opts.push(\`<option value="\${escHtml(c.code)}">\${escHtml(c.code + ' ' + (c.label || c.code))}</option>\`);
    }
    opts.push('<option value="ZZ">' + escHtml(t('inventory.unknownCountry')) + '</option>');
    countrySel.innerHTML = opts.join('');
    if ([...countrySel.options].some(o => o.value === prev)) countrySel.value = prev;
  }
}

let inventoryReq = 0;
async function loadUpstreamInventory() {
  const list = document.getElementById('up-node-list');
  if (!list) return;
  const hasUpstreamNodes = upstreamSources.some((u) => (u.nodeCount || 0) > 0) || countries.length > 0 || unknownCountryCount > 0;
  const toolbar = document.getElementById('inventory-toolbar');
  if (toolbar) toolbar.style.display = hasUpstreamNodes ? '' : 'none';
  if (!hasUpstreamNodes) {
    list.innerHTML = '<div class="inventory-empty">' + escHtml(t('inventory.noUpstreamNodes')) + '</div>';
    return;
  }
  renderInventoryFilters();
  const params = new URLSearchParams();
  const source = document.getElementById('up-node-source')?.value || '';
  const country = document.getElementById('up-node-country')?.value || '';
  const status = document.getElementById('up-node-status')?.value || 'all';
  const q = document.getElementById('up-node-search')?.value || '';
  if (source) params.set('source', source);
  if (country) params.set('country', country);
  if (status && status !== 'all') params.set('status', status);
  if (q.trim()) params.set('q', q.trim());
  params.set('pageSize', '200');
  const reqId = ++inventoryReq;
  const { ok, data } = await api('GET', '/api/upstream/nodes?' + params.toString());
  if (reqId !== inventoryReq) return;
  if (!ok) { list.innerHTML = '<div class="field-hint">' + t('inventory.loadFailed') + '</div>'; return; }
  inventoryNodes = data.nodes || [];
  inventoryTotal = data.total || inventoryNodes.length;
  renderInventoryList();
}

function renderInventoryList() {
  const list = document.getElementById('up-node-list');
  if (!list) return;
  list.innerHTML = '';
  if (!inventoryNodes.length) {
    list.innerHTML = '<div class="inventory-empty">' + escHtml(t('inventory.emptyNodes')) + '</div>';
    return;
  }
  const countLine = document.createElement('div');
  countLine.className = 'field-hint';
  countLine.style.marginTop = '8px';
  countLine.textContent = t('inventory.showing', { n: inventoryNodes.length, total: inventoryTotal });
  list.appendChild(countLine);
  for (const n of inventoryNodes) {
    const row = document.createElement('div');
    row.className = 'inventory-row';
    const main = document.createElement('div');
    main.className = 'inventory-main';
    const title = document.createElement('div');
    title.className = 'inventory-name';
    title.textContent = '';
    const flag = flagEl(n.country?.code);
    if (flag) title.appendChild(flag);
    title.appendChild(document.createTextNode(' ' + stripFlagEmoji(n.nodeName) + ' · ' + (n.country?.label || t('inventory.unknownCountry'))));
    title.title = stripFlagEmoji(n.nodeName);
    const meta = document.createElement('div');
    meta.className = 'inventory-meta';
    const parts = [n.sourceName || n.sourceHash, n.protocol || ''].filter(Boolean);
    meta.textContent = parts.join(' · ');
    main.appendChild(title);
    main.appendChild(meta);
    if (n.status === 'assigned' && n.assignedTo) {
      const assigned = document.createElement('div');
      assigned.className = 'inventory-assigned';
      const who = [n.assignedTo.owner, n.assignedTo.name, n.assignedTo.remark].filter(Boolean).join(' · ');
      assigned.textContent = t('inventory.assignedTo', { who });
      main.appendChild(assigned);
    } else if (!n.eligible && n.reason) {
      const reason = document.createElement('div');
      reason.className = 'inventory-reason';
      reason.textContent = n.reason;
      main.appendChild(reason);
    }
    row.appendChild(main);
    const acts = document.createElement('div');
    acts.className = 'inventory-acts';
    if (n.status === 'assigned') {
      const badge = document.createElement('span');
      badge.className = 'upstream-badge err';
      badge.textContent = t('inventory.statusAssigned');
      acts.appendChild(badge);
    } else if (n.eligible) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-ghost btn-sm';
      btn.textContent = t('inventory.assign');
      btn.addEventListener('click', () => openCreateTokenModal({
        kind: 'dedicated',
        sourceHash: n.sourceHash,
        nodeName: n.nodeName,
        country: n.country?.code || '',
      }));
      acts.appendChild(btn);
    } else {
      const badge = document.createElement('span');
      badge.className = 'upstream-badge err';
      badge.textContent = t('inventory.notAssignable');
      acts.appendChild(badge);
    }
    row.appendChild(acts);
    list.appendChild(row);
  }
}

function scheduleInventoryLoad() {
  clearTimeout(inventoryTimer);
  inventoryTimer = setTimeout(loadUpstreamInventory, 250);
}


function showAddUpstream() {
  const url = prompt(t('prompt.subscriptionUrl'));
  if (!url) return;
  const name = prompt(t('prompt.upstreamName'), '') || '';
  addUpstream(url.trim(), name.trim());
}

async function addUpstream(url, name) {
  const { ok, data } = await api('POST', '/api/upstream', { url, name });
  if (!ok) { toast(data.error || 'Failed', 'err'); return; }
  toast(t('toast.added', { n: data.entry.nodeCount || 0 }), 'ok');
  loadUpstream();
}

async function syncUpstream(idx) {
  const { ok, data } = await api('POST', '/api/upstream/sync?id=' + idx);
  if (!ok) { toast('Sync failed', 'err'); return; }
  toast(t('toast.synced', { n: data.count || 0 }), 'ok');
  loadUpstream();
}

async function syncAllUpstream() {
  const btn = document.getElementById('upstream-sync-all');
  btn.classList.add('loading'); btn.disabled = true;
  await api('POST', '/api/upstream/sync');
  btn.classList.remove('loading'); btn.disabled = false;
  toast(t('toast.syncDone'), 'ok');
  loadUpstream();
}

async function deleteUpstream(idx) {
  if (!confirm(t('confirm.deleteUpstream'))) return;
  const { ok } = await api('DELETE', '/api/upstream?id=' + idx);
  if (!ok) { toast('Failed to delete', 'err'); return; }
  toast(t('toast.deleted'), 'ok');
  loadUpstream();
}

// ── Version check ──

// ETag 协商缓存：GitHub 304 响应不计入 API 配额 → 每次登录都查，新版立即可见
const UPDATE_CACHE_KEY = 'sub_update_check';

function showUpdateBanner(latest) {
  if (!latest) return;
  latestVersion = latest;
  const parts = VERSION.split('.');
  const latestParts = latest.split('.');
  for (let i = 0; i < 3; i++) {
    const a = parseInt(parts[i]) || 0;
    const b = parseInt(latestParts[i]) || 0;
    if (b > a) {
      document.getElementById('update-msg').textContent = t('update.available', { latest });
      document.getElementById('update-banner').style.display = 'flex';
      return;
    }
    if (a > b) return;
  }
}

async function checkUpdate() {
  let cached = null;
  try { cached = JSON.parse(localStorage.getItem(UPDATE_CACHE_KEY) || 'null'); } catch {}
  try {
    const headers = cached && cached.etag ? { 'If-None-Match': cached.etag } : {};
    const r = await fetch('https://api.github.com/repos/Dichgrem/subhatch/releases/latest', { headers });
    if (r.status === 304) { showUpdateBanner(cached && cached.latest); return; } // 无新版，不占配额
    if (!r.ok) return;
    const release = await r.json();
    const latest = (release.tag_name || '').replace(/^v/, '');
    if (latest) {
      localStorage.setItem(UPDATE_CACHE_KEY, JSON.stringify({ etag: r.headers.get('ETag') || '', latest }));
    }
    showUpdateBanner(latest);
  } catch {
    if (cached && cached.latest) showUpdateBanner(cached.latest); // 网络失败：缓存兜底
  }
}

// ── Toast ──
let toastTimer;
function toast(msg, type = 'ok') {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = 'show ' + type;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.className = '', 2800);
}

// ── Audit log ──
function fmtTime(ts) {
  const d = new Date(ts);
  const pad = n => String(n).padStart(2, '0');
  const parts = [
    d.getFullYear(),
    pad(d.getMonth() + 1),
    pad(d.getDate()),
  ].join('-');
  const time = [pad(d.getHours()), pad(d.getMinutes()), pad(d.getSeconds())].join(':');
  return parts + ' ' + time;
}

async function loadAuditLog() {
  const list = document.getElementById('audit-list');
  const { ok, data } = await api('GET', '/api/audit-log');
  if (!ok) { list.innerHTML = '<div style="text-align:center;color:var(--red);padding:10px">Failed to load</div>'; return; }
  const log = data.log || [];
  if (log.length === 0) {
    list.innerHTML = '<div style="text-align:center;color:var(--muted);padding:20px 0">' + t('audit.empty') + '</div>';
    return;
  }
  list.innerHTML = log.map(e => {
    const ts = fmtTime(e.ts);
    const lv = (e.level || 'INFO');
    const safeLv = /^(INFO|WARN|ERROR|DEBUG)$/.test(lv) ? lv : 'INFO';
    return \`<div class="audit-row" style="display:flex;gap:10px;padding:4px 0;border-bottom:1px solid var(--border);align-items:baseline">
      <span class="audit-ts" style="color:var(--muted);min-width:110px;font-variant-numeric:tabular-nums">\${ts}</span>
      <span class="audit-lv audit-\${safeLv}" style="min-width:40px;font-size:.65rem">\${safeLv}</span>
      <span class="audit-act" style="color:var(--amber);min-width:80px">\${escHtml(e.action)}</span>
      <span class="audit-group" style="display:flex;gap:10px;align-items:baseline">
        <span class="audit-detail" style="color:var(--muted);max-width:200px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">\${escHtml(e.detail || '')}</span>
        <span class="audit-ip" style="font-family:monospace;min-width:110px;flex-shrink:0">\${escHtml(e.ip)}</span>
      </span>
    </div>\`;
  }).join('');
}

async function clearAuditLog() {
  if (!confirm(t('confirm.clearAudit'))) return;
  const { ok } = await api('DELETE', '/api/audit-log');
  if (!ok) { toast('Failed to clear', 'err'); return; }
  document.getElementById('audit-list').innerHTML = '<div style="text-align:center;color:var(--muted);padding:20px 0">' + t('audit.cleared') + '</div>';
  toast(t('toast.auditCleared'), 'ok');
}

// ── Theme toggle ──
function applyTheme(theme) {
  document.documentElement.classList.toggle('light', theme === 'light');
}

function detectTheme() {
  const stored = localStorage.getItem('sub_theme');
  if (stored === 'light' || stored === 'dark') return stored;
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

function initTheme() {
  applyTheme(detectTheme());
  if (window.matchMedia) {
    const mq = window.matchMedia('(prefers-color-scheme: light)');
    if (mq.addEventListener) {
      mq.addEventListener('change', e => {
        if (!localStorage.getItem('sub_theme')) applyTheme(e.matches ? 'light' : 'dark');
      });
    }
  }
}

function toggleTheme() {
  const next = document.documentElement.classList.contains('light') ? 'dark' : 'light';
  localStorage.setItem('sub_theme', next);
  applyTheme(next);
}

// ── Close modals on bg click ──
document.getElementById('qr-bg').addEventListener('click', e => {
  if (e.target === document.getElementById('qr-bg')) document.getElementById('qr-bg').style.display='none';
});
document.getElementById('token-modal-bg').addEventListener('click', e => {
  if (e.target === document.getElementById('token-modal-bg')) closeTokenModal();
});
document.getElementById('token-create-bg').addEventListener('click', e => {
  if (e.target === document.getElementById('token-create-bg')) closeCreateTokenModal();
});
document.addEventListener('click', e => {
  if (!e.target.closest('#client-group-combo')) closeClientGroups();
  if (!e.target.closest('.custom-select')) closeAllCustomSelects();
});
</script>
</body>
</html>`;
