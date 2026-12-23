/**
 * @file src/index.mts
 * @description Lumi TypeScript Shell entrypoint for `io.github.awesome-os.cap-sectium-browser`.
 *
 * Unifies the original Awesome-OS Sectium Browser v11 CAS implementation:
 *   - `shell/virtual-frame-shell.mts` (`SectiumVirtualFrameShell` — vertical tab sidebar,
 *     tab groups, horizontal split panes, signal-driven ACTIVE->IDLE->FROZEN->CHECKPOINTED scheduler)
 *   - `app/newtab/lumi.svg` (authentic Lumi White Dragon mascot & New Tab)
 *   - `cap-chromium-content` (`//content`-only shared component shards — zero `//chrome` bloat)
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  SectiumVirtualFrameShell,
  type FrameSignalKind,
  type LifecycleThresholds,
  type PaneRect,
  type ShellLayoutRects,
  type ShellStats,
  type TabGroup,
  type VirtualFrame,
  type VirtualFrameKind,
  type VirtualFrameLifecycle,
} from '../shell/virtual-frame-shell.mts';

export {
  SectiumVirtualFrameShell,
  type FrameSignalKind,
  type LifecycleThresholds,
  type PaneRect,
  type ShellLayoutRects,
  type ShellStats,
  type TabGroup,
  type VirtualFrame,
  type VirtualFrameKind,
  type VirtualFrameLifecycle,
};

export interface HostDevicePreset {
  id: string;
  label: string;
  endpoint: string;
  kind: 'local' | 'proxmox-mtls' | 'ssh' | 'wsl';
}

export interface ChromiumContentBridgeSpec {
  contentCapability: 'io.github.awesome-os.cap-chromium-content';
  skiaCapability: 'io.github.awesome-os.cap-skia';
  dawnCapability: 'io.github.awesome-os.cap-dawn';
  wmCapability: 'io.github.awesome-os.cap-wm';
  zeroChromeBloat: true;
  shellEntrypoint: 'lumi-ts-shell';
  casLayout: 'v11';
}

export interface LumiShellPortalOptions {
  title?: string;
  defaultUrl?: string;
  repoUrl?: string;
}

export const CHROMIUM_CONTENT_BRIDGE: ChromiumContentBridgeSpec = {
  contentCapability: 'io.github.awesome-os.cap-chromium-content',
  skiaCapability: 'io.github.awesome-os.cap-skia',
  dawnCapability: 'io.github.awesome-os.cap-dawn',
  wmCapability: 'io.github.awesome-os.cap-wm',
  zeroChromeBloat: true,
  shellEntrypoint: 'lumi-ts-shell',
  casLayout: 'v11',
};

export const HOST_DEVICE_PRESETS: readonly HostDevicePreset[] = [
  { id: 'local', label: 'local · sectium-dev', endpoint: '\\\\.\\pipe\\sectium-dev', kind: 'local' },
  { id: 'pve', label: 'pve-sectium-01 · mTLS', endpoint: 'tls://pve-sectium-01:7443', kind: 'proxmox-mtls' },
  { id: 't2', label: 't2-linux · ssh', endpoint: 'ssh://t2-linux:22', kind: 'ssh' },
  { id: 'wsl', label: 'crostini · vsock', endpoint: 'vsock://2:7498', kind: 'wsl' },
];

export const LUMI_QUICK_LINKS: ReadonlyArray<{ title: string; url: string; tag: string; color: string }> = [
  { title: 'Awesome-OS Desktop', url: 'https://awesome-os.github.io/cap-desktop/', tag: 'SHELL', color: '#38bdf8' },
  { title: 'Notebooks Hub', url: 'https://awesome-os.github.io/cap-notebook/', tag: '15 LABS', color: '#34d399' },
  { title: 'Game DNA Lab', url: 'https://awesome-os.github.io/cap-game-dna/', tag: '128 MODS', color: '#f472b6' },
  { title: 'Capability Registry', url: 'https://awesome-os.github.io/capability-registry/', tag: 'CATALOG', color: '#fbbf24' },
  { title: 'Infra Org DAG', url: 'https://awesome-os.github.io/infra/', tag: '35 REPOS', color: '#a78bfa' },
  { title: 'Direct-Drop Installer', url: 'https://awesome-os.github.io/installer/', tag: 'v11 CAS', color: '#38bdf8' },
];

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

function loadLumiSvgDataUri(): string {
  try {
    const svg = readFileSync(join(root, 'app', 'newtab', 'lumi.svg'), 'utf8');
    return 'data:image/svg+xml;base64,' + Buffer.from(svg, 'utf8').toString('base64');
  } catch {
    return '';
  }
}

/**
 * Boots the headless TypeScript Lumi Shell (`SectiumVirtualFrameShell`) with
 * default Awesome-OS tab groups and a Lumi New Tab frame.
 */
export function createLumiShell(thresholds?: LifecycleThresholds): SectiumVirtualFrameShell {
  const shell = new SectiumVirtualFrameShell(thresholds);
  shell.createTabGroup('core', 'Awesome-OS', '#38bdf8');
  shell.createTabGroup('web', 'Web Pages', '#a78bfa');
  shell.createFrame({
    id: 'lumi-newtab',
    title: 'New Tab — Lumi',
    url: 'sectium://newtab',
    kind: 'web',
    groupId: 'core',
    baseRamMb: 42,
  });
  return shell;
}

function escapeAttr(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function serializeJson(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
}

/**
 * Renders the 100% self-contained interactive **Lumi Sectium Browser Shell** HTML5 portal
 * (`https://awesome-os.github.io/cap-sectium-browser/`), backed by the same tab-group,
 * split-pane, and host-device concepts as `SectiumVirtualFrameShell` + `cap-chromium-content`.
 */
export function renderLumiShellHtml(options: LumiShellPortalOptions = {}): string {
  const title = escapeAttr(options.title ?? 'Sectium Browser — Lumi Shell');
  const repoUrl = escapeAttr(options.repoUrl ?? 'https://github.com/awesome-os/cap-sectium-browser');
  const lumiUri = loadLumiSvgDataUri();
  const quickLinksJson = serializeJson(LUMI_QUICK_LINKS);
  const devicesJson = serializeJson(HOST_DEVICE_PRESETS);

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${title}</title>
${lumiUri ? `<link rel="icon" type="image/svg+xml" href="${lumiUri}" />` : ''}
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { height: 100%; overflow: hidden; background: #070b14; color: #e2e8f0; font-family: system-ui, -apple-system, 'Segoe UI', sans-serif; font-size: 13px; }
  .bar {
    position: fixed; top: 0; left: 0; right: 0; height: 46px;
    display: flex; align-items: center; gap: 7px; padding: 0 10px;
    background: linear-gradient(180deg, #131b2c 0%, #0c1220 100%);
    border-bottom: 1px solid rgba(148, 163, 184, 0.16);
    z-index: 30;
  }
  .btn {
    height: 30px; min-width: 30px; padding: 0 8px; border: 1px solid transparent; border-radius: 7px;
    background: transparent; color: #cbd5e1; cursor: pointer; font-size: 13px; font-weight: 600;
    display: inline-flex; align-items: center; justify-content: center; gap: 5px;
  }
  .btn:hover { background: rgba(148, 163, 184, 0.16); color: #fff; }
  .btn.active { background: rgba(56, 189, 248, 0.2); border-color: rgba(56, 189, 248, 0.45); color: #7dd3fc; }
  .omni { flex: 1; display: flex; }
  .omni input {
    width: 100%; height: 30px; padding: 0 14px; border-radius: 999px;
    border: 1px solid rgba(148, 163, 184, 0.25); background: #09101f; color: #f8fafc;
    font-size: 12.5px; outline: none;
  }
  .omni input:focus { border-color: #38bdf8; box-shadow: 0 0 0 2px rgba(56, 189, 248, 0.18); }
  .badge {
    font-size: 10.5px; font-weight: 700; color: #38bdf8; background: rgba(56, 189, 248, 0.12);
    border: 1px solid rgba(56, 189, 248, 0.28); padding: 3px 9px; border-radius: 999px; white-space: nowrap;
  }

  .sidebar {
    position: fixed; top: 46px; left: 0; bottom: 0; width: 238px;
    background: #0d1424; border-right: 1px solid rgba(148, 163, 184, 0.14);
    display: flex; flex-direction: column; padding: 10px 8px; gap: 8px; z-index: 20;
    transition: width 160ms ease;
  }
  .sidebar.collapsed { width: 52px; }
  .sidebar.collapsed .hide-col { display: none; }
  .sb-hdr { font-size: 10px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; color: #64748b; padding: 0 6px; }
  .tab-list { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 4px; }
  .tab-item {
    display: flex; align-items: center; gap: 8px; padding: 7px 8px; border-radius: 8px;
    border: 1px solid transparent; background: rgba(255, 255, 255, 0.03); color: #cbd5e1;
    cursor: pointer; font-size: 12px;
  }
  .tab-item:hover { background: rgba(148, 163, 184, 0.14); }
  .tab-item.active { background: rgba(56, 189, 248, 0.18); border-color: rgba(56, 189, 248, 0.42); color: #fff; }
  .tab-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; background: #34d399; }
  .tab-title { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .tab-x { background: transparent; border: 0; color: #64748b; cursor: pointer; font-size: 12px; }
  .tab-x:hover { color: #fb7185; }
  .device-pill {
    display: flex; align-items: center; gap: 6px; width: 100%; padding: 7px 9px;
    background: #09101f; border: 1px solid #1e293b; border-radius: 8px; color: #94a3b8;
    font-size: 11px; cursor: pointer; font-family: ui-monospace, Consolas, monospace;
  }
  .device-pill:hover { border-color: #38bdf8; color: #e2e8f0; }

  .stage {
    position: fixed; top: 46px; left: 238px; right: 0; bottom: 0;
    display: flex; background: #060a14; transition: left 160ms ease;
  }
  .stage.wide { left: 52px; }
  .pane { flex: 1; position: relative; display: flex; flex-direction: column; min-width: 0; border-right: 1px solid #1e293b; }
  .pane:last-child { border-right: 0; }
  .pane iframe { width: 100%; height: 100%; border: 0; background: #fff; flex: 1; }
  .newtab {
    flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center;
    padding: 28px; text-align: center; overflow-y: auto;
    background:
      radial-gradient(640px 420px at 20% 20%, rgba(56, 189, 248, 0.16), transparent 60%),
      radial-gradient(620px 420px at 80% 80%, rgba(167, 139, 250, 0.16), transparent 60%),
      #070b14;
  }
  .lumi-logo { width: 88px; height: 88px; margin-bottom: 10px; filter: drop-shadow(0 0 22px rgba(56, 189, 248, 0.45)); }
  .clock { font-size: 46px; font-weight: 800; letter-spacing: -0.03em; color: #f8fafc; font-variant-numeric: tabular-nums; }
  .date { color: #94a3b8; font-size: 13px; margin-bottom: 18px; }
  .hero-omni { width: min(560px, 92%); height: 44px; padding: 0 18px; border-radius: 999px; border: 1px solid rgba(56, 189, 248, 0.42); background: rgba(15, 23, 42, 0.9); color: #f8fafc; font-size: 14px; outline: none; margin-bottom: 22px; }
  .hero-omni:focus { border-color: #38bdf8; box-shadow: 0 0 0 3px rgba(56, 189, 248, 0.2); }
  .links-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(175px, 1fr)); gap: 10px; width: min(760px, 96%); }
  .qcard {
    text-align: left; background: rgba(15, 23, 42, 0.78); border: 1px solid #1e293b; border-radius: 12px;
    padding: 12px 13px; cursor: pointer; color: #f8fafc; transition: border-color 140ms ease, transform 140ms ease;
  }
  .qcard:hover { border-color: #38bdf8; transform: translateY(-2px); }
  .qtag { font-size: 9.5px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; margin-bottom: 4px; }
  .watermark { margin-top: 26px; font-size: 10.5px; letter-spacing: 0.26em; color: #475569; }
  .watermark a { color: #38bdf8; text-decoration: none; letter-spacing: 0.04em; }
  .sb-notice { font-size: 10.5px; color: #64748b; padding: 0 6px; }
</style>
</head>
<body>
<awesome-os-nav active="download" src="https://awesome-os.github.io/nav.json"></awesome-os-nav>
<header class="bar">
  <button id="btn-sidebar" class="btn active" title="Toggle Vertical Tab Sidebar">◧</button>
  <button id="btn-newtab" class="btn" title="New Lumi Tab">＋</button>
  <button id="btn-reload" class="btn" title="Reload Active Frame">↻</button>
  <form id="omni-form" class="omni" autocomplete="off">
    <input id="omni-input" type="text" placeholder="Enter URL or search Awesome-OS (sectium://newtab)" spellcheck="false" />
  </form>
  <button id="btn-split" class="btn" title="Toggle Dual-Pane Split View">◫ Split</button>
  <span class="badge">//content · v11 CAS</span>
</header>

<aside id="sidebar" class="sidebar">
  <div class="sb-hdr hide-col">Lumi Virtual Frames</div>
  <div id="tab-list" class="tab-list"></div>
  <div class="sb-notice hide-col" id="ram-stats">1 active · 0 frozen</div>
  <button id="device-pill" class="device-pill" title="Switch Sectium Host Device">
    <span>&gt;&lt;</span>
    <span id="device-label" class="hide-col">local · sectium-dev</span>
  </button>
</aside>

<main id="stage" class="stage"></main>

<script>
const QUICK_LINKS = ${quickLinksJson};
const DEVICES = ${devicesJson};
const LUMI_URI = ${JSON.stringify(lumiUri)};

const state = {
  tabs: [
    { id: 't-1', title: 'New Tab — Lumi', url: 'sectium://newtab', state: 'ACTIVE' },
    { id: 't-2', title: 'Awesome-OS Desktop', url: 'https://awesome-os.github.io/cap-desktop/', state: 'IDLE' },
  ],
  activeId: 't-1',
  splitMode: false,
  sidebarCollapsed: false,
  deviceIdx: 0,
  seq: 3,
};

const sidebarEl = document.getElementById('sidebar');
const stageEl = document.getElementById('stage');
const tabListEl = document.getElementById('tab-list');
const omniInput = document.getElementById('omni-input');
const ramStatsEl = document.getElementById('ram-stats');
const deviceLabelEl = document.getElementById('device-label');

function normalizeUrl(raw) {
  const s = (raw || '').trim();
  if (!s || s === 'sectium://newtab') return 'sectium://newtab';
  if (/^https?:\\/\\//i.test(s)) return s;
  if (/^[a-z0-9.-]+\\.[a-z]{2,}(\\/.*)?$/i.test(s)) return 'https://' + s;
  return 'https://www.google.com/search?q=' + encodeURIComponent(s);
}

function titleFromUrl(url) {
  if (url === 'sectium://newtab') return 'New Tab — Lumi';
  try {
    const u = new URL(url);
    return u.hostname + (u.pathname !== '/' ? u.pathname : '');
  } catch {
    return url.slice(0, 28);
  }
}

function openTab(urlRaw) {
  const url = normalizeUrl(urlRaw);
  const id = 't-' + state.seq++;
  state.tabs.push({ id, title: titleFromUrl(url), url, state: 'ACTIVE' });
  state.activeId = id;
  render();
}

function navigateActive(urlRaw) {
  const url = normalizeUrl(urlRaw);
  const tab = state.tabs.find((t) => t.id === state.activeId);
  if (!tab) return openTab(url);
  tab.url = url;
  tab.title = titleFromUrl(url);
  tab.state = 'ACTIVE';
  render();
}

function renderTabs() {
  tabListEl.innerHTML = '';
  let activeCount = 0;
  let idleCount = 0;
  state.tabs.forEach((t) => {
    if (t.id === state.activeId) { t.state = 'ACTIVE'; activeCount++; }
    else { t.state = 'IDLE'; idleCount++; }
    const row = document.createElement('div');
    row.className = 'tab-item' + (t.id === state.activeId ? ' active' : '');
    row.innerHTML =
      '<span class="tab-dot" style="background:' + (t.state === 'ACTIVE' ? '#34d399' : '#64748b') + '"></span>' +
      '<span class="tab-title hide-col"></span>' +
      '<button class="tab-x hide-col" title="Close tab">×</button>';
    row.querySelector('.tab-title').textContent = t.title;
    row.onclick = (e) => {
      if (e.target.classList.contains('tab-x')) return;
      state.activeId = t.id;
      render();
    };
    row.querySelector('.tab-x').onclick = () => {
      state.tabs = state.tabs.filter((x) => x.id !== t.id);
      if (state.tabs.length === 0) {
        state.tabs.push({ id: 't-' + state.seq++, title: 'New Tab — Lumi', url: 'sectium://newtab', state: 'ACTIVE' });
      }
      if (state.activeId === t.id) state.activeId = state.tabs[0].id;
      render();
    };
    tabListEl.appendChild(row);
  });
  ramStatsEl.textContent = activeCount + ' active · ' + idleCount + ' idle';
}

function buildNewTabElement() {
  const wrap = document.createElement('div');
  wrap.className = 'newtab';
  const now = new Date();
  const hhmm = now.toTimeString().slice(0, 5);
  const dateStr = now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
  wrap.innerHTML =
    (LUMI_URI ? '<img class="lumi-logo" src="' + LUMI_URI + '" alt="Lumi" />' : '') +
    '<div class="clock">' + hhmm + '</div>' +
    '<div class="date">' + dateStr + '</div>' +
    '<input class="hero-omni" placeholder="Search the web or enter URL (e.g. awesome-os.github.io)" />' +
    '<div class="links-grid"></div>' +
    '<div class="watermark">SECTIUM · LUMI TS SHELL · <a href="${repoUrl}" target="_blank" rel="noopener">awesome-os/cap-sectium-browser</a></div>';

  const heroOmni = wrap.querySelector('.hero-omni');
  heroOmni.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      navigateActive(heroOmni.value);
    }
  });
  const grid = wrap.querySelector('.links-grid');
  QUICK_LINKS.forEach((ql) => {
    const card = document.createElement('button');
    card.className = 'qcard';
    card.innerHTML =
      '<div class="qtag" style="color:' + ql.color + '">' + ql.tag + '</div>' +
      '<div style="font-weight:700;font-size:13px">' + ql.title + '</div>' +
      '<div style="font-size:11px;color:#64748b;margin-top:3px;overflow:hidden;text-overflow:ellipsis">' + ql.url.replace(/^https?:\\/\\//, '') + '</div>';
    card.onclick = () => navigateActive(ql.url);
    grid.appendChild(card);
  });
  return wrap;
}

function buildPane(tab) {
  const pane = document.createElement('div');
  pane.className = 'pane';
  if (tab.url === 'sectium://newtab') {
    pane.appendChild(buildNewTabElement());
  } else {
    const iframe = document.createElement('iframe');
    iframe.src = tab.url;
    iframe.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups');
    iframe.title = tab.title;
    pane.appendChild(iframe);
  }
  return pane;
}

function render() {
  sidebarEl.classList.toggle('collapsed', state.sidebarCollapsed);
  stageEl.classList.toggle('wide', state.sidebarCollapsed);
  document.getElementById('btn-sidebar').classList.toggle('active', !state.sidebarCollapsed);
  document.getElementById('btn-split').classList.toggle('active', state.splitMode);

  const active = state.tabs.find((t) => t.id === state.activeId) || state.tabs[0];
  omniInput.value = active ? active.url : 'sectium://newtab';
  renderTabs();

  stageEl.innerHTML = '';
  if (active) stageEl.appendChild(buildPane(active));
  if (state.splitMode && state.tabs.length > 1) {
    const second = state.tabs.find((t) => t.id !== active.id);
    if (second) stageEl.appendChild(buildPane(second));
  }
}

document.getElementById('btn-sidebar').onclick = () => { state.sidebarCollapsed = !state.sidebarCollapsed; render(); };
document.getElementById('btn-newtab').onclick = () => openTab('sectium://newtab');
document.getElementById('btn-reload').onclick = () => render();
document.getElementById('btn-split').onclick = () => { state.splitMode = !state.splitMode; render(); };
document.getElementById('omni-form').onsubmit = (e) => { e.preventDefault(); navigateActive(omniInput.value); };
document.getElementById('device-pill').onclick = () => {
  state.deviceIdx = (state.deviceIdx + 1) % DEVICES.length;
  deviceLabelEl.textContent = DEVICES[state.deviceIdx].label;
};

render();
</script>
<script src="https://awesome-os.github.io/nav.js" defer></script>
</body>
</html>
`;
}
