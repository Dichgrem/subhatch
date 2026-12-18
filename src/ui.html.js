import { CSS } from "./css.js";
import { DEFAULT_LANG, LOCALES } from "./i18n.js";

export const HTML_PAGE = /* html */ `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Sub Manager</title>
${CSS}
</head>
<body>
<div class="wrap">
  <header id="main-header">
    <div style="display:flex;justify-content:space-between;align-items:center">
      <h1 style="margin-bottom:2px">Sub Manager <span style="font-size:.55rem;color:var(--muted);font-weight:400;letter-spacing:0" id="ver-tag"></span></h1>
    </div>
    <div style="display:grid;grid-template-columns:1fr auto;align-items:baseline">
      <p style="margin:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0">VLESS · VMess · Trojan · Hysteria2 · TUIC · SS</p>
      <div class="admin-only" id="header-stats" style="align-items:center;gap:12px;font-size:.75rem">
        <span class="user-dot"></span>
        <div class="stats" id="stats-bar">
          <span><span data-i18n="stats.nodes">Nodes</span>: <strong id="stat-total">0</strong></span>
          <span><span data-i18n="stats.env">Env</span>: <strong id="stat-env">0</strong></span>
          <span><span data-i18n="stats.stored">Stored</span>: <strong id="stat-stored">0</strong></span>
        </div>
      </div>
    </div>
  </header>

  <!-- ── Login ── -->
  <div class="view active" id="v-login">
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
        <div class="card-label" style="margin-bottom:0" data-i18n="login.title">Administrator Login</div>
        <button class="btn btn-ghost btn-sm lang-toggle" onclick="toggleLang()">CN</button>
      </div>
      <input type="password" id="pwd-input" placeholder="Enter admin password" data-i18n-placeholder="login.placeholder" autocomplete="current-password">
      <div class="err-msg" id="login-err"></div>
      <div style="margin-top:14px;display:flex;gap:10px;align-items:center">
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
    <div class="topbar">
      <div class="topbar-right">
        <button class="btn btn-ghost btn-sm" id="sub-card-btn" onclick="togglePanel(this)" data-i18n="nav.sub">Sub</button>
        <button class="btn btn-ghost btn-sm" id="client-btn" onclick="togglePanel(this)" title="Show Client URL" data-i18n-title="nav.clientTitle" data-i18n="nav.client">Client</button>
        <button class="btn btn-ghost btn-sm" id="upstream-btn" onclick="togglePanel(this)" title="Show Upstream Sources" data-i18n-title="nav.upstreamTitle" data-i18n="nav.upstream">Upstream</button>
        <button class="btn btn-ghost btn-sm" id="upload-btn" onclick="togglePanel(this)" title="Show Node Upload" data-i18n-title="nav.uploadTitle" data-i18n="nav.upload">Upload</button>
        <button class="btn btn-ghost btn-sm" id="node-card-btn" onclick="togglePanel(this)" data-i18n="nav.nodes">Nodes</button>
        <button class="btn btn-ghost btn-sm" id="log-btn" onclick="togglePanel(this)" title="Show Audit Log" data-i18n-title="nav.logTitle" data-i18n="nav.log">Log</button>
        <button class="btn btn-ghost btn-sm" id="hide-btn" onclick="toggleHide()" data-i18n="nav.hide">Hide</button>
        <button class="btn btn-ghost btn-sm" onclick="doLogout()" data-i18n="nav.logout">Logout</button>
        <button class="btn btn-ghost btn-sm lang-toggle" onclick="toggleLang()" title="Switch language">CN</button>
        <button class="btn btn-ghost btn-sm" onclick="toggleTheme()" id="theme-btn" title="Toggle light/dark mode" data-i18n-title="theme.title">Light</button>
        <a class="btn btn-ghost btn-sm btn-icon" href="https://github.com/Dichgrem/subhatch" target="_blank" rel="noopener" title="GitHub"><svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" style="display:block"><path d="M8 0C3.58 0 0 3.58 0 8a8 8 0 0 0 5.47 7.59c.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg></a>
      </div>
    </div>

    <!-- Sub URL -->
    <div class="card" id="sub-card">
      <div class="card-label" data-i18n="sub.title">Subscription URL</div>
      <div class="sub-url-wrap">
        <code id="sub-url-text">Loading…</code>
        <button class="btn btn-ghost btn-sm btn-icon" onclick="rotateToken()" title="Regenerate token" data-i18n-title="sub.rotateTitle">🎲</button>
        <button class="btn btn-ghost btn-sm btn-icon" onclick="copySubUrl()" title="Copy" data-i18n-title="sub.copyTitle">⎘</button>
        <button class="btn btn-ghost btn-sm btn-icon" onclick="openQR()" title="QR Code" data-i18n-title="sub.qrTitle">▦</button>
      </div>
      <div class="field-hint" data-i18n-html="sub.hint">
        Import this URL into husi / sing-box / NekoBox / Clash Meta etc.<br>
        Token is embedded in the URL — keep it private.
      </div>
      <div id="token-section" style="margin-top:12px;border-top:1px solid var(--border);padding-top:12px">
        <div class="card-label" style="font-size:11px;margin-bottom:6px" data-i18n="tokens.title">Access Tokens</div>
        <div class="field-hint" style="margin-bottom:6px" data-i18n="tokens.hint">
          Create multiple tokens — each with its own node set. Share different nodes with different people.
        </div>
        <div id="token-list" class="token-list"></div>
        <div style="margin-top:12px">
          <button class="btn btn-ghost btn-sm" onclick="createToken()" data-i18n="tokens.create">+ Create Token</button>
        </div>
      </div>
    </div>

    <!-- Client export -->
    <div class="card" id="client-section" style="display:none">
      <div class="card-label" style="margin-bottom:6px" data-i18n="client.title">Client Export</div>
      <div style="display:flex;gap:8px;align-items:center;margin-bottom:6px;flex-wrap:wrap">
        <select id="client-platform" onchange="setClientUrl()" class="select">
          <option value="kernel">Kernel (HPC/Linux)</option>
          <option value="windows">Windows</option>
          <option value="android">Android (SFA)</option>
          <option value="momo">OpenWrt-momo</option>
        </select>
        <select id="client-preset" onchange="setClientUrl()" class="select">
          <option value="ipv4only_realip">IPv4 + RealIP</option>
          <option value="ipv4only_fakeip">IPv4 + FakeIP</option>
          <option value="ipv4plus_realip">IPv4+6 + RealIP</option>
          <option value="ipv4plus_fakeip">IPv4+6 + FakeIP</option>
        </select>
      </div>
      <div class="sub-url-wrap">
        <code id="client-url-text" style="font-size:11px">Loading…</code>
        <button class="btn btn-ghost btn-sm btn-icon" onclick="copyClientUrl()" title="Copy URL" data-i18n-title="client.copyUrlTitle">⎘</button>
      </div>
      <div class="field-hint" id="client-hint">Point sing-box at this URL — returns full config.json.</div>
    </div>

    <!-- Upstream sources -->
    <div class="card" id="upstream-section" style="display:none">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <div class="card-label" style="margin-bottom:0" data-i18n="upstream.title">Upstream Sources</div>
        <div style="display:flex;gap:8px">
          <button class="btn btn-ghost btn-sm" id="upstream-sync-all" onclick="syncAllUpstream()" data-i18n="upstream.syncAll">Sync All</button>
          <button class="btn btn-ghost btn-sm" onclick="showAddUpstream()" data-i18n="upstream.add">+ Add</button>
        </div>
      </div>
      <div id="upstream-list" style="margin-top:12px">
        <div style="text-align:center;color:var(--muted);padding:20px 0" data-i18n="upstream.empty">No upstream sources. Click + Add.</div>
      </div>
    </div>

    <!-- Node upload -->
    <div class="card" id="upload-section" style="display:none">
      <div class="card-label" style="margin-bottom:6px" data-i18n="upload.title">Node Upload</div>
      <div class="sub-url-wrap">
        <span style="font-size:.65rem;color:var(--muted);flex-shrink:0">URL</span>
        <code id="upload-ep-text" style="font-size:11px">—</code>
        <button class="btn btn-ghost btn-sm btn-icon" onclick="copyUploadEp()" title="Copy URL" data-i18n-title="upload.copyUrlTitle">⎘</button>
      </div>
      <div class="sub-url-wrap" style="margin-top:6px">
        <span style="font-size:.65rem;color:var(--muted);flex-shrink:0">Token</span>
        <code id="upload-token-text" style="font-size:11px">—</code>
        <button class="btn btn-ghost btn-sm btn-icon" onclick="rotateUploadToken()" title="Rotate" data-i18n-title="upload.rotateTitle">🎲</button>
        <button class="btn btn-ghost btn-sm btn-icon" onclick="copyUploadToken()" title="Copy Token" data-i18n-title="upload.copyTokenTitle">⎘</button>
      </div>
      <div class="field-hint" data-i18n-html="upload.hint">
        <code>POST</code> the endpoint with <code>{"nodes":["vless://..."]}</code> and <code>?token=&lt;TOKEN&gt;</code> to push nodes.
      </div>
    </div>

    <!-- Node manager -->
    <div class="card" id="node-card">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <div class="card-label" style="margin-bottom:0" data-i18n="nodes.title">Nodes</div>
        <div style="display:flex;gap:8px;align-items:center">
          <span id="save-status"></span>
          <button class="btn btn-ghost btn-sm" onclick="exportSingBox()" data-i18n="nodes.exportJson">Export JSON</button>
        </div>
      </div>

      <!-- Add single node -->
      <div class="add-area" style="margin-top:16px;align-items:flex-start">
        <textarea id="add-input" placeholder="vless://  vmess://  — paste one or more, pipe| or newline separated" data-i18n-placeholder="nodes.addPlaceholder" style="min-height:44px;resize:none;padding-top:10px;padding-bottom:10px;font-size:.78rem" rows="1"></textarea>
        <button class="btn btn-ghost" onclick="addNode()" style="flex-shrink:0" data-i18n="nodes.add">+ Add</button>
      </div>
      <div class="err-msg" id="add-err"></div>

      <!-- Node list -->
      <div id="node-list"></div>
      <div id="empty-hint" style="text-align:center;color:var(--muted);font-size:.78rem;padding:28px 0;display:none" data-i18n="nodes.empty">
        No nodes yet. Paste above — supports multiple nodes and base64.
      </div>
    </div>

  <!-- ── QR modal ── -->
  <div id="qr-bg" style="display:none;position:fixed;inset:0;background:rgba(0,0,0,.8);z-index:100;align-items:center;justify-content:center">
    <div class="card" style="text-align:center;margin:0">
      <div class="card-label" data-i18n="qr.title">Scan to Import</div>
      <div id="qr-container" style="background:#fff;border-radius:8px;padding:12px;display:inline-block;margin-bottom:12px"></div>
      <br>
      <button class="btn btn-ghost btn-sm" onclick="document.getElementById('qr-bg').style.display='none'" data-i18n="common.close">Close</button>
    </div>
  </div>

  <!-- ── Token node selector modal ── -->
  <div id="token-modal-bg" style="display:none;position:fixed;inset:0;background:rgba(0,0,0,.7);z-index:101;align-items:center;justify-content:center;padding:20px">
    <div class="card" style="width:100%;max-width:640px;margin:0">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
        <div class="card-label" style="margin:0" data-i18n="tokenModal.title">Assign Nodes</div>
        <div style="display:flex;gap:8px">
          <button class="btn btn-ghost btn-sm" onclick="selectAllTokenNodes()" data-i18n="tokenModal.all">All</button>
          <button class="btn btn-ghost btn-sm" onclick="deselectAllTokenNodes()" data-i18n="tokenModal.none">None</button>
          <button class="btn btn-ghost btn-sm" onclick="closeTokenModal()" data-i18n="common.close">✕ Close</button>
        </div>
      </div>
      <div id="token-node-selector" style="max-height:50vh;overflow-y:auto"></div>
      <div style="margin-top:14px;display:flex;gap:10px">
        <button class="btn btn-primary" onclick="saveTokenNodes()" data-i18n="common.save">Save</button>
        <button class="btn btn-ghost" onclick="closeTokenModal()" data-i18n="common.cancel">Cancel</button>
      </div>
    </div>
    </div>

    <!-- Audit log -->
    <div class="card" id="log-section" style="display:none;margin-top:16px">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <div class="card-label" style="margin-bottom:0" data-i18n="audit.title">Audit Log</div>
        <div style="display:flex;gap:8px">
          <button class="btn btn-ghost btn-sm" onclick="loadAuditLog()" title="Refresh" data-i18n-title="audit.refreshTitle">↻</button>
          <button class="btn btn-ghost btn-sm" onclick="clearAuditLog()" title="Clear" data-i18n-title="audit.clearTitle" data-i18n="audit.clear">✕ Clear</button>
        </div>
      </div>
      <div id="audit-list" style="margin-top:12px;max-height:400px;overflow-x:hidden;overflow-y:auto;font-size:.7rem;color:var(--text);scrollbar-gutter:stable;padding-right:4px">
        <div style="text-align:center;color:var(--muted);padding:20px 0" data-i18n="common.loading">Loading…</div>
      </div>
    </div>
  </div>

<div id="toast"></div>

<script>
// ── State ──
const VERSION = "5.4.0";
let SESSION = localStorage.getItem('sub_session') || null;
let storedNodes = [];   // nodes from KV (editable)
let envNodes    = [];   // nodes from env vars (read-only)
let subUrl      = '';
let tokens      = {};
let editingToken = null;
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
  document.querySelectorAll('[data-i18n-title]').forEach(el => { el.title = t(el.dataset.i18nTitle); });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => { el.placeholder = t(el.dataset.i18nPlaceholder); });
  document.querySelectorAll('[data-i18n-html]').forEach(el => { el.innerHTML = t(el.dataset.i18nHtml); });
  document.querySelectorAll('.lang-toggle').forEach(el => {
    el.textContent = lang === 'zh' ? 'EN' : 'CN';
    el.title = t('nav.langTitle');
  });
  updateThemeButton();
  if (latestVersion) showUpdateBanner(latestVersion);
}

function refreshDynamicI18n() {
  renderNodes();
  renderTokens();
  if (subUrl) setClientUrl();
  if (document.getElementById('upstream-section').style.display !== 'none') loadUpstream();
  if (document.getElementById('log-section').style.display !== 'none') loadAuditLog();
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

// ── Topbar panels ──
const PANELS = {
  'sub-card-btn':  { el: 'sub-card', defaultOpen: true },
  'client-btn':    { el: 'client-section', onShow: setClientUrl },
  'upstream-btn':  { el: 'upstream-section', onShow() { loadUpstream(); loadUploadUrl(); } },
  'upload-btn':    { el: 'upload-section', onShow() { loadUploadUrl(); } },
  'node-card-btn': { el: 'node-card', defaultOpen: true },
  'log-btn':       { el: 'log-section', onShow: loadAuditLog },
};

// ── Boot ──
;(async () => {
  initLang();
  initTheme();
  if (SESSION) {
    const ok = await verifySession();
    if (ok) { showMain(); await loadAll(); return; }
    SESSION = null; localStorage.removeItem('sub_session');
  }
  switchView('v-login');
  document.getElementById('pwd-input').focus();
})();

// ── Views ──
function syncPanelButtons() {
  for (const [btnId, cfg] of Object.entries(PANELS)) {
    const btn = document.getElementById(btnId);
    const el = document.getElementById(cfg.el);
    if (!btn || !el) continue;
    btn.classList.toggle('btn-toggled', el.style.display !== 'none');
  }
  const hideBtn = document.getElementById('hide-btn');
  if (hideBtn) hideBtn.classList.toggle('btn-toggled', document.body.classList.contains('hide-sensitive'));
}

function togglePanel(btn) {
  const cfg = PANELS[btn.id];
  if (!cfg) return;
  const el = document.getElementById(cfg.el);
  const open = el.style.display === 'none';
  el.style.display = open ? '' : 'none';
  syncPanelButtons();
  if (open && cfg.onShow) cfg.onShow();
}

function switchView(id) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  document.getElementById('header-stats').classList.toggle('show', id === 'v-main');
  if (id === 'v-login') {
    resetPanels();
    document.getElementById('login-err').textContent = '';
  } else if (id === 'v-main') {
    syncPanelButtons();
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
  switchView('v-login');
  document.getElementById('pwd-input').focus();
}

// ── Load data ──
async function loadAll() {
  await Promise.all([loadNodes(), loadSubUrl(), loadTokens()]);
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
  tokens = data.tokens || {};
  renderTokens();
}

function showMain() { switchView('v-main'); checkUpdate(); }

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
    try {
      const hash = n.lastIndexOf('#');
      if (hash !== -1) name = decodeURIComponent(n.slice(hash + 1));
      else {
        const u = new URL(n);
        name = u.hostname + ':' + u.port;
      }
    } catch {}

    row.innerHTML = \`
      <span class="node-scheme">\${schemeLabel}</span>
      <span class="node-name" title="\${escHtml(n)}">\${escHtml(name)}</span>
      <button class="copy-btn" title="\${t('nodes.copyTitle')}">⎘</button>
      <button class="qr-btn" data-uri="\${escHtml(n)}" title="\${t('nodes.qrTitle')}">▦</button>
      \${env ? '' : \`<button class="del-btn" onclick="delNode(\${storedNodes.indexOf(n)})" title="\${t('nodes.removeTitle')}">✕</button>\`}
    \`;

    list.appendChild(row);
    row.addEventListener("click", (e) => {
      if (e.target.closest(".del-btn")) return;
      if (e.target.closest(".qr-btn")) { showQR(e.target.closest(".qr-btn").dataset.uri); return; }
      if (e.target.closest(".copy-btn")) { copyAndToast(n, "toast.copied"); return; }
      copyAndToast(n, "toast.copiedClipboard");
    });
  });

  document.getElementById('stat-total').textContent = all.length;
  document.getElementById('stat-env').textContent = envNodes.length;
  document.getElementById('stat-stored').textContent = storedNodes.length;
}

function escHtml(s) {
  if (s == null) return '';
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// ── Render tokens ──
function renderTokens() {
  const list = document.getElementById('token-list');
  const entries = Object.entries(tokens);
  if (entries.length === 0) {
    list.innerHTML = '<div style="text-align:center;color:var(--muted);font-size:.75rem;padding:12px 0">' + t('tokens.empty') + '</div>';
    return;
  }
  list.innerHTML = entries.map(([token, config]) => {
    const name = config.name || t('tokens.unnamed');
    const nodes = config.nodes || [];
    const tokenUrl = subUrl ? \`\${new URL(subUrl).origin}/sub?token=\${encodeURIComponent(token)}\` : '';
    return \`
      <div class="token-row">
        <div class="token-info">
          <span class="token-name-label" onclick="editTokenName('\${token}')" title="\${t('tokens.renameTitle')}">\${escHtml(name)}</span>
          <code class="token-val" onclick="copyToken('\${token}')" title="\${t('tokens.copyTitle')}">\${token.substring(0,16)}…</code>
          <span class="badge">\${t('tokens.badge', { n: nodes.length })}</span>
        </div>
        <div class="token-acts">
          <button class="btn btn-ghost btn-sm btn-icon" onclick="copyTokenUrl('\${tokenUrl}')" title="\${t('tokens.copyUrlTitle')}">⎘</button>
          <button class="btn btn-ghost btn-sm btn-icon" onclick="showTokenQR('\${token}')" title="\${t('tokens.qrTitle')}">▦</button>
          <button class="btn btn-ghost btn-sm btn-icon" onclick="rotateScopedToken('\${token}')" title="\${t('tokens.rotateTitle')}">🎲</button>
          <button class="btn btn-ghost btn-sm btn-icon" onclick="editTokenNodes('\${token}')" title="\${t('tokens.editNodesTitle')}">✎</button>
          <button class="btn btn-ghost btn-sm btn-icon" onclick="deleteToken('\${token}')" title="\${t('tokens.deleteTitle')}">✕</button>
        </div>
      </div>
    \`;
  }).join('');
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

async function createToken() {
  const name = prompt(t('prompt.tokenNameOptional'), '');
  if (name === null) return;
  const { ok, data } = await api('POST', '/api/sub-tokens', { name: name || '' });
  if (!ok) { toast('Failed to create token', 'err'); return; }
  tokens[data.token] = { name: data.name, nodes: data.nodes };
  renderTokens();
  editTokenNodes(data.token);
  toast(t('toast.tokenCreated'), 'ok');
}

async function deleteToken(token) {
  if (!confirm(t('confirm.deleteToken', { prefix: token.substring(0, 8) }))) return;
  const { ok } = await api('DELETE', \`/api/sub-tokens?token=\${encodeURIComponent(token)}\`);
  if (!ok) { toast('Failed to delete token', 'err'); return; }
  delete tokens[token];
  renderTokens();
  toast(t('toast.tokenDeleted'), 'ok');
}

async function rotateScopedToken(oldToken) {
  if (!confirm(t('confirm.rotateToken', { prefix: oldToken.substring(0, 8) }))) return;
  const { ok, data } = await api('POST', '/api/sub-tokens/rotate', { token: oldToken });
  if (!ok) { toast('Failed to rotate token', 'err'); return; }
  delete tokens[oldToken];
  tokens[data.token] = { name: data.name, nodes: data.nodes };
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
  const { ok, data } = await api("PUT", "/api/sub-token");
  if (!ok) { toast("Failed to rotate token", "err"); return; }
  const base = new URL(subUrl).origin;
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
async function copyClientUrl() {
  if (!subUrl) return;
  const platform = document.getElementById("client-platform").value;
  const preset = document.getElementById("client-preset").value;
  const clientUrl = subUrl.replace("/sub?", "/api/export/" + platform + "?") + "&preset=" + preset;
  await copyAndToast(clientUrl, "toast.urlCopied");
}

function setClientUrl() {
  if (!subUrl) { document.getElementById("client-url-text").textContent = "—"; return; }
  const platform = document.getElementById("client-platform").value;
  const preset = document.getElementById("client-preset").value;
  document.getElementById("client-url-text").textContent = subUrl.replace("/sub?", "/api/export/" + platform + "?") + "&preset=" + preset;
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

function resetPanels() {
  for (const cfg of Object.values(PANELS)) {
    const el = document.getElementById(cfg.el);
    if (el) el.style.display = cfg.defaultOpen ? '' : 'none';
  }
  document.body.classList.remove('hide-sensitive');
  syncPanelButtons();
}

// ── Hide sensitive ──
function toggleHide() {
  document.body.classList.toggle('hide-sensitive');
  syncPanelButtons();
}

// ── Upstream sources ──
async function loadUpstream() {
  const { ok, data } = await api('GET', '/api/upstream');
  if (!ok) return;
  renderUpstream(data.urls || []);
}

function renderUpstream(urls) {
  const list = document.getElementById('upstream-list');
  if (urls.length === 0) {
    list.innerHTML = '<div style="text-align:center;color:var(--muted);padding:20px 0">' + t('upstream.empty') + '</div>';
    return;
  }
  list.innerHTML = urls.map((u, i) => {
    const age = u.lastSync ? fmtTime(u.lastSync) : t('upstream.never');
    const status = u.lastError
      ? \`<span style="color:var(--red)">\${escHtml(u.lastError)}</span>\`
      : \`<span style="color:var(--green)">\${t('upstream.nodes', { n: u.nodeCount || 0 })}</span>\`;
    const name = u.name || u.url.split('/').slice(0, 3).join('/');
    return \`<div style="display:flex;align-items:center;gap:6px;padding:10px 0;border-bottom:1px solid var(--border)">
      <div style="flex:1;min-width:0">
        <div style="font-size:.74rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">\${escHtml(name)}</div>
        <div style="font-size:.65rem;color:var(--muted);margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">\${escHtml(u.url)}</div>
        <div style="font-size:.62rem;color:var(--muted);margin-top:2px">\${age} · \${status}</div>
      </div>
      <button class="btn btn-ghost btn-sm" onclick="syncUpstream(\${i})" style="flex-shrink:0">\${t('upstream.sync')}</button>
      <button class="del-btn" onclick="deleteUpstream(\${i})" title="\${t('upstream.removeTitle')}" style="flex-shrink:0">✕</button>
    </div>\`;
  }).join('');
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
document.getElementById('ver-tag').textContent = 'v' + VERSION;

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
function updateThemeButton() {
  const btn = document.getElementById('theme-btn');
  if (!btn) return;
  btn.textContent = document.documentElement.classList.contains('light')
    ? t('theme.toDark')
    : t('theme.toLight');
}

function initTheme() {
  if (localStorage.getItem('sub_theme') === 'light') {
    document.documentElement.classList.add('light');
  }
  updateThemeButton();
}

function toggleTheme() {
  const html = document.documentElement;
  if (html.classList.contains('light')) {
    html.classList.remove('light');
    localStorage.setItem('sub_theme', 'dark');
  } else {
    html.classList.add('light');
    localStorage.setItem('sub_theme', 'light');
  }
  updateThemeButton();
}

// ── Close modals on bg click ──
document.getElementById('qr-bg').addEventListener('click', e => {
  if (e.target === document.getElementById('qr-bg')) document.getElementById('qr-bg').style.display='none';
});
document.getElementById('token-modal-bg').addEventListener('click', e => {
  if (e.target === document.getElementById('token-modal-bg')) closeTokenModal();
});
</script>
</body>
</html>`;
