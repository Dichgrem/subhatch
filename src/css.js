import { FLAGS_CSS } from "./flags.js";
import { FONTS_CSS } from "./fonts.js";

export const CSS = `<style>
${FONTS_CSS}
${FLAGS_CSS}

*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}

:root{
  color-scheme:dark;
  --bg:#0a0b11;
  --s0:#11121b;
  --s1:#161824;
  --border:#262a3d;
  --accent:#8b7fff;
  --accent2:#ff7eb3;
  --green:#4ade80;
  --red:#f87171;
  --amber:#fbbf24;
  --text:#e4e2f0;
  --muted:#9694b3;
  --bg-soft:rgba(139,127,255,.1);
  --grid:rgba(139,127,255,.055);
  --mono:'JetBrains Mono',ui-monospace,monospace;
  --sans:'Syne',sans-serif;
  --body:ui-sans-serif,-apple-system,'Segoe UI',Roboto,'Noto Sans SC','Microsoft YaHei',sans-serif;
  --r:12px;
}

html.light{
  color-scheme:light;
  --bg:#f4f3ee;
  --s0:#f1efe8;
  --s1:#fffdf9;
  --border:#dedbd2;
  --text:#25272c;
  --muted:#62646b;
  --accent:#5b4bd6;
  --accent2:#be185d;
  --green:#15803d;
  --red:#b91c1c;
  --amber:#92400e;
  --bg-soft:rgba(91,75,214,.08);
  --grid:rgba(0,0,0,.035);
}

body{
  background:var(--bg);
  color:var(--text);
  font-family:var(--body);
  font-size:14px;
  line-height:1.5;
  -webkit-font-smoothing:antialiased;
  min-height:100vh;
  padding:clamp(24px,22vh,160px) 20px 48px;
  display:grid;
  justify-items:center;
  align-items:start;
}

body::after{
  content:'';
  position:fixed;inset:0;
  background-image:
    linear-gradient(var(--grid) 1px,transparent 1px),
    linear-gradient(90deg,var(--grid) 1px,transparent 1px);
  background-size:32px 32px;
  pointer-events:none;
  z-index:0;
}

.wrap{width:100%;max-width:940px;position:relative;z-index:1}

/* ── header ── */
header#main-header{margin-bottom:22px}
.header-bar{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap}
header h1{
  min-width:0;
  font-family:var(--sans);
  font-size:clamp(1.7rem,5vw,2.4rem);
  font-weight:800;
  letter-spacing:-.05em;
  line-height:1;
  display:flex;align-items:baseline;gap:8px;
  background:linear-gradient(120deg,var(--accent) 0%,var(--accent2) 100%);
  -webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;
}
.ver-tag{font-size:.55rem;font-weight:400;letter-spacing:0}
.header-actions{display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:flex-end;flex:0 0 auto;margin-left:auto;margin-right:0}
body[data-view="v-main"] .header-actions{position:relative;top:10px}

.icon-btn{
  display:inline-flex;align-items:center;justify-content:center;
  width:34px;height:34px;padding:0;border-radius:9px;
  background:transparent;border:1px solid var(--border);color:var(--muted);
  cursor:pointer;font-family:var(--mono);font-size:.66rem;font-weight:600;
  text-decoration:none;
  transition:border-color .15s,color .15s,background .15s;
}
.icon-btn:hover{border-color:var(--accent);color:var(--accent)}
.icon-btn:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.icon-btn.toggled{border-color:var(--accent);color:var(--accent);background:var(--bg-soft)}
.icon-btn svg{width:16px;height:16px;display:block}
.icon-btn.lang-toggle{width:auto;min-width:34px;padding:0 8px;letter-spacing:.03em}
.icon-btn .theme-sun{display:none}
html.light .icon-btn .theme-sun{display:block}
html.light .icon-btn .theme-moon{display:none}

.admin-only{display:none}
.admin-only.show{display:flex}

/* ── views ── */
.view{display:none}
.view.active{display:block}
body[data-view="v-login"] #main-header{max-width:460px;margin:0 auto 22px}
body[data-view="v-login"] .header-bar{justify-content:center;gap:10px}
body[data-view="v-login"] .header-actions{justify-content:center;margin-left:0;margin-right:0;width:100%}
#v-login .card{max-width:460px;margin:0 auto}

/* ── update banner ── */
.update-banner{
  display:none;align-items:center;gap:10px;
  background:var(--bg-soft);
  border:1px solid var(--border);
  border-radius:10px;padding:10px 14px;margin-bottom:14px;
  font-size:.74rem;color:var(--accent);
}
.update-banner a{color:var(--accent2);margin-left:auto}

/* ── shell: top tabs + content ── */
.shell{
  display:flex;flex-direction:column;
  background:var(--s1);border:1px solid var(--border);border-radius:var(--r);overflow:hidden;
}
.rail{
  display:flex;flex-direction:row;align-items:center;gap:4px;
  padding:8px;background:var(--s0);border-bottom:1px solid var(--border);
  overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch;
}
.rail::-webkit-scrollbar{display:none}
.rail-item{
  display:flex;align-items:center;gap:8px;flex:0 0 auto;
  padding:8px 12px;border-radius:8px;border:none;background:transparent;
  color:var(--muted);font-family:var(--body);font-size:.8rem;font-weight:500;
  cursor:pointer;text-align:left;position:relative;white-space:nowrap;
  transition:background .15s,color .15s,box-shadow .15s;
}
.rail-item svg{width:16px;height:16px;flex-shrink:0}
.rail-item:hover{background:var(--s1);color:var(--text)}
.rail-item:focus-visible{outline:2px solid var(--accent);outline-offset:-2px}
.rail-item.active{background:var(--bg-soft);color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent)}
.rail-badge{
  margin-left:2px;font-family:var(--mono);font-size:.6rem;
  padding:1px 6px;border-radius:999px;background:var(--s1);border:1px solid var(--border);color:var(--muted);
}
.rail-badge:empty{display:none}
.rail-item.active .rail-badge{color:var(--accent);border-color:var(--accent)}

.content{min-width:0;padding:22px 24px;background:var(--s1)}
.panel{display:none}
.panel.active{display:block;animation:panelIn .18s ease}
.panel .card{background:transparent;border:none;border-radius:0;padding:0}
@keyframes panelIn{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}

/* ── card ── */
.card{
  background:var(--s1);
  border:1px solid var(--border);
  border-radius:var(--r);
  padding:22px 24px;
}
.card-label{
  font-size:13px;letter-spacing:.12em;text-transform:uppercase;
  color:var(--muted);margin-bottom:14px;font-weight:600;line-height:1.4;
}
.field-hint{font-size:.78rem;color:var(--muted);margin-top:6px;line-height:1.55}
code{font-family:var(--mono)}

/* ── forms ── */
input,textarea{
  display:block;width:100%;
  background:var(--s0);
  border:1px solid var(--border);
  border-radius:9px;
  color:var(--text);
  font-family:var(--body);
  font-size:.82rem;
  padding:11px 14px;
  outline:none;
  transition:border-color .15s,box-shadow .15s;
  -webkit-appearance:none;
}
textarea{
  min-height:220px;resize:vertical;line-height:1.75;font-size:.78rem;font-family:var(--mono);
}
input:focus,textarea:focus{border-color:var(--accent);box-shadow:0 0 0 3px var(--bg-soft)}
input::placeholder,textarea::placeholder{color:var(--muted);opacity:1}
select.select,input.select{
  display:block;width:auto;height:30px;
  font-family:var(--body);font-size:12px;font-weight:400;line-height:1.35;
  background-color:var(--s0);color:var(--text);
  border:1px solid var(--border);border-radius:8px;padding:6px 10px;
  outline:none;transition:border-color .15s,box-shadow .15s;
}
select.select:focus,input.select:focus{border-color:var(--accent);box-shadow:0 0 0 3px var(--bg-soft)}
select.select,.combo-input{
  -webkit-appearance:none;appearance:none;
  padding-right:28px;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%239694b3' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");
  background-repeat:no-repeat;background-position:right 9px center;background-size:12px;
}
select.select option{background:var(--s0);color:var(--text)}

/* ── buttons ── */
.btn{
  display:inline-flex;align-items:center;gap:7px;
  font-family:var(--body);font-size:.78rem;font-weight:600;
  padding:10px 20px;border-radius:9px;border:none;
  cursor:pointer;user-select:none;
  transition:opacity .15s,transform .1s,box-shadow .15s,border-color .15s,color .15s;
  letter-spacing:.01em;
  position:relative;overflow:hidden;
}
.btn:active{transform:scale(.97)}
.btn:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.btn-primary{
  background:linear-gradient(135deg,var(--accent),#6b5ce7);
  color:#fff;
  box-shadow:0 2px 16px rgba(139,127,255,.25);
}
.btn-primary:hover{opacity:.88;box-shadow:0 4px 24px rgba(139,127,255,.35)}
.btn-ghost{background:transparent;border:1px solid var(--border);color:var(--muted)}
.btn-ghost:hover{border-color:var(--accent);color:var(--text)}
.btn-sm{padding:7px 14px;font-size:.72rem}
.btn-icon{padding:7px 10px}
.btn svg{width:14px;height:14px;display:block;flex-shrink:0}
.btn-icon svg{width:16px;height:16px;display:block}
.copy-btn{display:inline-flex;align-items:center;justify-content:center}
.copy-btn svg{width:16px;height:16px;display:block}
.qr-btn{display:inline-flex;align-items:center;justify-content:center}
.qr-btn svg{width:16px;height:16px;display:block}
.del-btn{display:inline-flex;align-items:center;justify-content:center}
.del-btn svg{width:15px;height:15px;display:block}
.btn[disabled]{opacity:.4;pointer-events:none}

.btn .spin{
  width:12px;height:12px;
  border:2px solid currentColor;
  border-top-color:transparent;
  border-radius:50%;
  animation:spin .6s linear infinite;
  display:none;
  opacity:.7;
}
.btn.loading .spin{display:block}
.btn.loading .label{opacity:.5}
@keyframes spin{to{transform:rotate(360deg)}}

/* ── save status ── */
.save-status{font-size:.65rem;opacity:0;transition:opacity .2s}
.save-status.saving{opacity:1;color:var(--amber)}
.save-status.ok{opacity:1;color:var(--green)}
.save-status.err{opacity:1;color:var(--red)}

/* ── audit ── */
.audit-row{font-family:var(--mono);font-size:.68rem}
.audit-list{margin-top:12px;max-height:140px;overflow-x:hidden;overflow-y:auto}
.audit-ERROR{color:var(--red)}
.audit-WARN{color:var(--amber)}
.audit-INFO{color:var(--muted)}
.audit-DEBUG{color:var(--muted)}
.audit-group{margin-left:auto}

/* ── sub URL display ── */
.sub-url-wrap{
  display:flex;align-items:center;gap:10px;
  background:var(--s0);border:1px solid var(--border);border-radius:9px;
  padding:10px 14px;margin-top:12px;
}
.sub-url-wrap code{flex:1;font-family:var(--mono);font-size:.76rem;color:var(--accent);word-break:break-all;line-height:1.5}

/* ── node rows ── */
#node-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:6px;margin-top:12px}
#add-err:empty{display:none}
.node-row{
  display:flex;align-items:center;gap:10px;min-width:0;
  background:var(--s0);border:1px solid var(--border);border-radius:9px;
  padding:8px 12px;cursor:pointer;transition:border-color .15s;
  animation:fadeUp .2s ease;
}
.node-row:hover{border-color:var(--accent)}
@keyframes fadeUp{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:none}}
.node-row.env-row{border-color:rgba(139,127,255,.25)}
.node-scheme{
  font-family:var(--mono);font-size:.62rem;padding:2px 7px;border-radius:5px;white-space:nowrap;
  background:var(--bg-soft);color:var(--accent);
}
.node-row.env-row .node-scheme{background:rgba(251,191,36,.12);color:var(--amber)}
.node-main{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}
.node-name{font-size:.76rem;color:var(--text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.node-host{font-family:var(--mono);font-size:.6rem;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.node-acts{display:flex;align-items:center;gap:2px;flex-shrink:0}
.del-btn,.qr-btn,.copy-btn{
  background:none;border:none;cursor:pointer;
  color:var(--muted);font-size:1rem;padding:2px 6px;border-radius:5px;
  transition:color .15s,background .15s;line-height:1;
}
.del-btn:hover{color:var(--red);background:rgba(248,113,113,.1)}
.qr-btn:hover,.copy-btn:hover{color:var(--accent);background:var(--bg-soft)}

/* ── add node area ── */
.add-area{margin-top:12px;display:flex;align-items:center;gap:8px}
.add-area textarea{flex:1;min-width:0}
#add-input{
  height:38px;min-height:38px;padding:9px 12px;resize:none;border-radius:8px;
  font-family:var(--body);font-size:.78rem;font-weight:400;line-height:1.4;
}
.add-area .btn{height:38px;padding:0 16px;font-size:.76rem;font-weight:500;flex-shrink:0}

/* ── badge ── */
.badge{display:inline-block;font-size:.62rem;padding:2px 8px;border-radius:5px;background:rgba(74,222,128,.12);color:var(--green)}

hr{border:none;border-top:1px solid var(--border);margin:18px 0}

/* ── toast ── */
#toast{
  position:fixed;bottom:24px;left:50%;transform:translateX(-50%) translateY(10px);
  background:var(--s1);border:1px solid var(--border);border-radius:9px;padding:10px 20px;
  font-family:var(--body);font-size:.78rem;max-width:calc(100vw - 32px);white-space:normal;text-align:center;line-height:1.4;
  opacity:0;pointer-events:none;transition:opacity .25s,transform .25s;z-index:999;
}
#toast.show{opacity:1;transform:translateX(-50%) translateY(0)}
#toast.ok{border-color:rgba(74,222,128,.4);color:var(--green)}
#toast.err{border-color:rgba(248,113,113,.4);color:var(--red)}

/* ── error message ── */
.err-msg{font-size:.75rem;color:var(--red);margin-top:8px;min-height:1.2em;transition:opacity .2s}

/* ── modals ── */
.modal-backdrop{
  display:none;position:fixed;inset:0;background:rgba(0,0,0,.72);z-index:100;
  align-items:center;justify-content:center;padding:20px;backdrop-filter:blur(3px);
}
.modal-card{width:100%;max-width:440px;margin:0}
.modal-card.wide{max-width:640px}
.qr-box{background:#fff;border-radius:8px;padding:12px;display:inline-block;margin-bottom:12px}
.modal-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:14px}
.modal-head .card-label{margin-bottom:0}

/* ── token manager ── */
.token-list{display:flex;flex-direction:column;gap:6px;margin-top:12px}
.token-row{
  display:flex;align-items:center;gap:10px;background:var(--s0);border:1px solid var(--border);
  border-radius:9px;padding:10px 14px;justify-content:space-between;flex-wrap:wrap;
}
.token-info{display:flex;align-items:center;gap:8px;flex:1;min-width:0;overflow:hidden}
.token-name-label{font-size:.76rem;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer}
.token-name-label:hover{color:var(--accent)}
.token-val{
  font-family:var(--mono);font-size:.66rem;color:var(--accent);background:var(--bg-soft);
  padding:2px 8px;border-radius:5px;cursor:pointer;white-space:nowrap;user-select:all;
}
.token-acts{display:flex;align-items:center;gap:4px;flex-shrink:0}
.token-node-check{
  display:flex;align-items:center;gap:8px;padding:8px 10px;margin:2px 0;
  background:var(--s0);border:1px solid var(--border);border-radius:7px;cursor:pointer;font-size:.74rem;
}
.token-node-check:hover{border-color:var(--accent)}
.token-node-check:has(input:checked){border-color:var(--accent);background:var(--bg-soft)}
.token-node-check input[type=checkbox]{position:absolute;opacity:0;width:0;height:0;overflow:hidden}
.token-node-check input[type=checkbox]:focus:not(:focus-visible){outline:none}
.token-node-check input[type=checkbox]:focus-visible{outline:2px solid var(--accent);outline-offset:2px}

/* ── upstream sources ── */
#upstream-list{display:flex;flex-direction:column;gap:8px}
.upstream-row{
  display:flex;align-items:center;gap:10px;min-width:0;
  background:var(--s0);border:1px solid var(--border);border-radius:9px;padding:10px 14px;
}
.upstream-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}
.upstream-name{font-size:.76rem;font-weight:600;color:var(--text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.upstream-url{font-family:var(--mono);font-size:.62rem;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.upstream-meta{display:flex;align-items:center;gap:8px;font-size:.62rem;color:var(--muted);flex-wrap:wrap}
.upstream-badge{font-size:.6rem;padding:1px 7px;border-radius:999px;white-space:nowrap;max-width:100%;overflow:hidden;text-overflow:ellipsis}
.upstream-badge.ok{background:rgba(74,222,128,.12);color:var(--green)}
.upstream-badge.err{background:rgba(248,113,113,.12);color:var(--red)}
.upstream-age{color:var(--muted)}
.upstream-protocols{font-family:var(--mono);font-size:.6rem;color:var(--muted)}
.upstream-acts{display:flex;align-items:center;gap:4px;flex-shrink:0}

/* ── toolbar / combobox ── */
.toolbar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:12px}
.token-search{flex:1;min-width:180px}
.combo{position:relative;flex:0 0 auto}
input.select.combo-input{width:120px}
.custom-select{display:inline-block}
.custom-select select{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none;overflow:hidden}
.custom-select-btn{
  display:inline-flex;align-items:center;width:auto;min-width:110px;height:30px;
  font-family:var(--body);font-size:12px;font-weight:400;line-height:1.35;text-align:left;white-space:nowrap;
  background-color:var(--s0);color:var(--text);border:1px solid var(--border);border-radius:8px;
  padding:6px 28px 6px 10px;outline:none;cursor:pointer;transition:border-color .15s,box-shadow .15s;
}
.custom-select-btn:hover,.custom-select-btn:focus{border-color:var(--accent);box-shadow:0 0 0 3px var(--bg-soft)}
.custom-select .combo-list{max-width:min(280px,calc(100vw - 40px))}
.combo-list{
  display:none;position:absolute;left:0;right:auto;top:calc(100% + 4px);z-index:30;
  width:max-content;min-width:100%;max-width:min(360px,calc(100vw - 40px));
  max-height:260px;overflow-y:auto;background:var(--s0);border:1px solid var(--border);
  border-radius:9px;padding:4px;box-shadow:0 12px 30px rgba(0,0,0,.35);
}
#panel-client .card{padding-bottom:18px}
.combo-list.open{display:block}
.combo-item{
  display:block;width:100%;text-align:left;border:0;background:transparent;color:var(--text);
  font-family:var(--body);font-size:.74rem;font-weight:400;padding:7px 10px;border-radius:6px;cursor:pointer;
}
.custom-select .combo-item{font-size:12px}
.combo-item:hover,.combo-item:focus{background:var(--bg-soft);outline:none}
.combo-item.selected{color:var(--accent);background:var(--bg-soft)}
.combo-empty{padding:8px 10px;color:var(--muted);font-size:.72rem}

/* ── token badges / metadata ── */
.badge.kind-dedicated{background:rgba(248,113,113,.14);color:var(--red)}
.badge.kind-pool{background:rgba(74,222,128,.12);color:var(--green)}
.badge.kind-nodes{background:rgba(139,127,255,.14);color:var(--accent)}
.token-owner{font-size:.66rem;color:var(--text);background:var(--bg-soft);padding:1px 6px;border-radius:5px;max-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.token-country{font-size:.66rem;color:var(--amber);font-family:var(--mono)}
.token-remark{font-size:.66rem;color:var(--muted);max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}

/* ── token create modal ── */
.form-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:8px}
.form-field{display:flex;flex-direction:column;gap:5px;font-size:.68rem;color:var(--muted);min-width:0}
.form-field .select,.form-field input{width:100%}
.check-list{display:flex;flex-direction:column;gap:4px;max-height:160px;overflow-y:auto}

/* ── country summary / inventory ── */
.country-summary{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}
.country-chip{
  border:1px solid var(--border);background:var(--s0);color:var(--text);border-radius:999px;
  padding:3px 10px;font-size:.68rem;cursor:pointer;
}
.country-chip:hover{border-color:var(--accent)}
.country-chip.unknown{color:var(--amber)}
.inventory-list{display:flex;flex-direction:column;gap:6px;margin-top:6px}
.inventory-empty{padding:28px 12px;text-align:center;color:var(--muted);font-size:.76rem;border:1px dashed var(--border);border-radius:8px;margin-top:10px}
.inventory-row{
  display:flex;align-items:center;gap:10px;background:var(--s0);border:1px solid var(--border);
  border-radius:8px;padding:8px 12px;flex-wrap:wrap;
}
.inventory-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.inventory-name{font-size:.74rem;color:var(--text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.inventory-meta{font-size:.62rem;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.inventory-assigned{font-size:.64rem;color:var(--amber)}
.inventory-reason{font-size:.64rem;color:var(--red)}
.inventory-acts{display:flex;align-items:center;gap:6px;flex-shrink:0}

/* ── hide sensitive ── */
.hide-sensitive .token-owner,.hide-sensitive .token-remark{filter:blur(4px)}
.hide-sensitive .node-name,.hide-sensitive .node-host{position:relative;overflow:hidden;text-indent:100%;white-space:nowrap}
.hide-sensitive .node-name::after,.hide-sensitive .node-host::after{content:'•••••••';position:absolute;left:0;top:50%;transform:translateY(-50%);font-size:.72rem;color:var(--muted);letter-spacing:4px;text-indent:0}
.hide-sensitive .node-host::after{font-size:.6rem;letter-spacing:3px}
.hide-sensitive #sub-url-text,.hide-sensitive #client-url-text,.hide-sensitive #upload-ep-text,.hide-sensitive #upload-token-text{position:relative}
.hide-sensitive #sub-url-text::before,.hide-sensitive #client-url-text::before,.hide-sensitive #upload-ep-text::before,.hide-sensitive #upload-token-text::before{content:var(--hidden-label,'Hidden for screenshot');position:absolute;inset:0;display:flex;align-items:center;color:var(--muted);font-style:italic;background:var(--s0);border-radius:6px}
.hide-sensitive #upstream-list,.hide-sensitive #audit-list{position:relative}
.hide-sensitive #upstream-list::before,.hide-sensitive #audit-list::before{content:var(--hidden-label,'Hidden for screenshot');position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:var(--muted);font-style:italic;background:var(--s0);border-radius:6px;z-index:1}

/* ── responsive ── */
@media(max-width:720px){
  .header-actions{justify-content:flex-start;margin-left:0;margin-right:0}
}
@media(max-width:900px){
  body{padding:clamp(18px,14vh,80px) 14px 56px}
  .rail{padding:6px;gap:4px}
  .rail-item{padding:7px 10px;font-size:.76rem}
  .content{padding:18px}
}
@media(max-width:480px){
  .add-area{flex-direction:column;align-items:stretch}
  .header-actions{gap:5px;margin-right:0}
  .audit-lv{display:none!important}
  .audit-ts{min-width:78px!important;font-size:.6rem!important}
  .audit-act{min-width:58px!important;font-size:.65rem!important}
  .audit-detail{max-width:120px!important;flex-shrink:1!important}
  .audit-ip{min-width:96px!important;font-size:.6rem!important}
  .audit-group{margin-left:0!important;gap:6px!important}
  .audit-row{gap:6px!important}
  .form-grid{grid-template-columns:1fr}
}

/* ── reduced motion ── */
@media(prefers-reduced-motion:reduce){
  *,*::before,*::after{animation-duration:.001ms!important;animation-iteration-count:1!important;transition-duration:.001ms!important;scroll-behavior:auto!important}
}
</style>
`;
