import { DEFAULT_SWARM_CRISIS, SWARM_AGENTS } from "./manifest.js";

function escHtml(raw: string): string {
  return raw
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/**
 * Render the 10-Agent Parallel Swarm War Room adhering strictly to the
 * / ml (SlashML) Sanzo Wada editorial design system:
 * Warm Gallery Alabaster (#f8f8f6), Pure White cards (#ffffff),
 * Salvia Blue (#3456ae), Slate-Teal (#4e7c92), Kronbergs Green (#5c6c3b),
 * and Muted Terracotta (#9f3a3e) with crisp structural hairlines.
 */
export function renderSwarmWarroomHtml(meta: {
  hasServerApiKey: boolean;
  hasLlmApiKey: boolean;
  llmModel: string;
  gatewayMode?: boolean;
}): string {
  const agentsJson = JSON.stringify(SWARM_AGENTS).replaceAll("<", "\\u003c");
  const defaultCrisisJson = JSON.stringify(DEFAULT_SWARM_CRISIS).replaceAll("<", "\\u003c");
  const necroHref = meta.gatewayMode ? "/necromancer" : "http://localhost:4011";
  const necroLabel = meta.gatewayMode ? "Necromancer Crew" : "Necromancer (:4011)";
  const grimoireHref = meta.gatewayMode ? "/grimoire" : "http://localhost:4012";
  const grimoireLabel = meta.gatewayMode ? "Grimoire Crew" : "Grimoire (:4012)";

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Legion Swarm | / ml 10-Agent Parallel Architecture</title>
  <style>
    :root {
      /* / ml Sanzo Wada Palette */
      --salvia-blue: #3456ae;
      --salvia-blue-deep: #26428b;
      --salvia-tint: rgba(52, 86, 174, 0.06);
      --salvia-border: rgba(52, 86, 174, 0.30);
      --slate-teal: #4e7c92;
      --slate-teal-tint: rgba(78, 124, 146, 0.08);
      --kronbergs: #5c6c3b;
      --kronbergs-soft: rgba(92, 108, 59, 0.09);
      --kronbergs-border: rgba(92, 108, 59, 0.32);
      --terracotta: #9f3a3e;
      --terracotta-soft: rgba(159, 58, 62, 0.07);
      --terracotta-border: rgba(159, 58, 62, 0.28);

      /* Warm Gallery Alabaster Surfaces */
      --bg-page: #f8f8f6;
      --bg-subtle: #f2f2ee;
      --surface: #ffffff;
      --surface-code: #f5f5f3;
      --surface-pill: #f1f2f4;

      /* Neutral Slate Ink */
      --ink-strong: #111827;
      --ink-body: #374151;
      --ink-muted: #6b7280;
      --ink-subtle: #9ca3af;

      /* Structural Hairlines */
      --border: #e2e4e8;
      --border-strong: #c8cdd6;
      --shadow-sm: 0 1px 2px rgba(15, 23, 42, 0.04);
      --shadow-pop: 0 12px 28px rgba(15, 23, 42, 0.10);

      --font-sans: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      --font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      --radius-sm: 5px;
      --radius-md: 8px;
      --radius-lg: 10px;
    }

    * { box-sizing: border-box; }
    html, body { min-height: 100%; }
    body {
      margin: 0;
      font-family: var(--font-sans);
      background: var(--bg-page);
      color: var(--ink-body);
      font-size: 13.5px;
      line-height: 1.5;
      -webkit-font-smoothing: antialiased;
      text-rendering: optimizeLegibility;
    }

    /* Editorial Topbar */
    .topbar {
      position: sticky;
      top: 0;
      z-index: 30;
      height: 52px;
      background: var(--surface);
      border-bottom: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 22px;
      gap: 14px;
    }
    .top-left { display: flex; align-items: center; gap: 10px; min-width: 0; }
    .brand-mark {
      font-family: var(--font-mono);
      font-size: 12px;
      font-weight: 700;
      color: var(--salvia-blue);
      padding: 2px 7px;
      border-radius: var(--radius-sm);
      border: 1px solid var(--salvia-border);
      background: var(--salvia-tint);
      letter-spacing: -0.02em;
      white-space: nowrap;
    }
    .brand-title {
      font-size: 14.5px;
      font-weight: 650;
      color: var(--ink-strong);
      letter-spacing: -0.015em;
      white-space: nowrap;
    }
    .pill-tag {
      font-family: var(--font-mono);
      font-size: 11px;
      color: var(--ink-muted);
      padding: 2px 8px;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: var(--bg-subtle);
      white-space: nowrap;
    }
    .top-right { display: flex; align-items: center; gap: 8px; position: relative; }
    .nav-link {
      font-size: 12px;
      font-weight: 500;
      color: var(--ink-muted);
      text-decoration: none;
      padding: 5px 10px;
      border-radius: var(--radius-sm);
      border: 1px solid var(--border);
      background: var(--surface);
      white-space: nowrap;
      transition: border-color 0.15s, color 0.15s;
    }
    .nav-link:hover { border-color: var(--border-strong); color: var(--ink-strong); }
    @media (max-width: 920px) { .nav-link { display: none; } }

    .status-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-family: var(--font-mono);
      font-size: 11px;
      color: var(--ink-body);
      background: var(--bg-subtle);
      border: 1px solid var(--border);
      border-radius: 999px;
      padding: 4px 10px;
      cursor: pointer;
    }
    .status-pill:hover { border-color: var(--border-strong); }
    .dot { width: 7px; height: 7px; border-radius: 50%; background: var(--kronbergs); }
    .dot.warn { background: var(--terracotta); }

    .settings-pop {
      position: absolute;
      top: 42px;
      right: 0;
      width: 330px;
      background: var(--surface);
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-md);
      box-shadow: var(--shadow-pop);
      padding: 14px;
      display: none;
      z-index: 40;
    }
    .settings-pop.open { display: block; }
    .pop-field { margin-bottom: 10px; }
    .pop-field label { display: block; font-size: 11px; color: var(--ink-muted); margin-bottom: 4px; }
    .pop-field input {
      width: 100%;
      font-family: var(--font-mono);
      font-size: 11.5px;
      color: var(--ink-strong);
      background: var(--surface-code);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      padding: 6px 8px;
      outline: none;
    }

    .shell {
      max-width: 1380px;
      margin: 0 auto;
      padding: 16px 22px 32px 22px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    /* Editorial Control Card */
    .control-bar {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-sm);
      padding: 14px 16px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .control-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }
    .mode-switch {
      display: inline-flex;
      background: var(--bg-subtle);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      padding: 3px;
      gap: 4px;
    }
    .mode-btn {
      font-family: var(--font-sans);
      font-size: 12.5px;
      font-weight: 500;
      padding: 5px 12px;
      border-radius: 4px;
      border: 1px solid transparent;
      background: transparent;
      color: var(--ink-muted);
      cursor: pointer;
      transition: background 0.12s, color 0.12s, border-color 0.12s;
    }
    .mode-btn:hover { color: var(--ink-strong); }
    .mode-btn.active.ml {
      background: var(--surface);
      color: var(--salvia-blue);
      border-color: var(--salvia-border);
      font-weight: 600;
      box-shadow: var(--shadow-sm);
    }
    .mode-btn.active.local {
      background: var(--surface);
      color: var(--terracotta);
      border-color: var(--terracotta-border);
      font-weight: 600;
      box-shadow: var(--shadow-sm);
    }
    .prompt-row {
      display: flex;
      gap: 10px;
      align-items: stretch;
    }
    @media (max-width: 720px) { .prompt-row { flex-direction: column; } }
    .crisis-input {
      flex: 1;
      font-family: var(--font-sans);
      font-size: 13px;
      color: var(--ink-strong);
      background: var(--bg-page);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      padding: 8px 11px;
      resize: vertical;
      min-height: 44px;
      outline: none;
    }
    .crisis-input:focus { border-color: var(--salvia-blue); background: var(--surface); }
    .launch-btn {
      background: var(--salvia-blue);
      color: #ffffff;
      border: 1px solid var(--salvia-blue);
      border-radius: var(--radius-sm);
      padding: 0 18px;
      font-family: var(--font-sans);
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
      transition: background 0.15s;
    }
    .launch-btn:hover:not(:disabled) { background: var(--salvia-blue-deep); border-color: var(--salvia-blue-deep); }
    .launch-btn:disabled { opacity: 0.45; cursor: not-allowed; }
    .launch-btn.local-mode {
      background: var(--ink-strong);
      border-color: var(--ink-strong);
    }
    .launch-btn.local-mode:hover:not(:disabled) { background: #1f2937; }

    /* 6-Card Metric Strip (Clean Architectural Ledger) */
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(6, 1fr);
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-sm);
      overflow: hidden;
    }
    @media (max-width: 1020px) { .kpi-grid { grid-template-columns: repeat(3, 1fr); } }
    @media (max-width: 580px) { .kpi-grid { grid-template-columns: repeat(2, 1fr); } }
    .kpi-card {
      padding: 10px 14px;
      border-right: 1px solid var(--border);
    }
    .kpi-card:last-child { border-right: none; }
    .kpi-label {
      font-family: var(--font-mono);
      font-size: 10px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--ink-muted);
      margin-bottom: 2px;
    }
    .kpi-val {
      font-family: var(--font-mono);
      font-size: 18px;
      font-weight: 700;
      color: var(--ink-strong);
      letter-spacing: -0.02em;
    }
    .kpi-sub { font-size: 11px; color: var(--ink-muted); }
    .kpi-val.blue { color: var(--salvia-blue); }
    .kpi-val.ok { color: var(--kronbergs); }
    .kpi-val.err { color: var(--terracotta); }

    /* Main Visual + Side Inspector Grid */
    .stage-grid {
      display: grid;
      grid-template-columns: minmax(0, 1.52fr) minmax(340px, 0.88fr);
      gap: 12px;
      align-items: stretch;
    }
    @media (max-width: 1080px) { .stage-grid { grid-template-columns: 1fr; } }

    .panel {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-sm);
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    .panel-head {
      padding: 9px 14px;
      background: var(--bg-subtle);
      border-bottom: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
    }
    .panel-title {
      font-family: var(--font-mono);
      font-size: 10.5px;
      font-weight: 650;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--ink-muted);
    }
    .status-line {
      font-family: var(--font-mono);
      font-size: 11px;
      color: var(--salvia-blue);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      max-width: 540px;
    }

    /* Editorial Architectural Schematic Canvas */
    .canvas-wrap {
      position: relative;
      background: var(--surface);
      flex: 1;
      min-height: 480px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .canvas-wrap.local-bg {
      background: #fcfbfa;
    }
    svg#swarmSvg {
      width: 100%;
      height: auto;
      max-height: 520px;
      display: block;
      user-select: none;
    }
    .agent-card-node { cursor: pointer; }
    .agent-card-node:hover .card-bg { stroke: var(--ink-strong); }
    @keyframes dotPulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.25; }
    }
    .status-pulse { animation: dotPulse 1.2s ease-in-out infinite; }

    .legend-bar {
      padding: 8px 14px;
      background: var(--bg-page);
      border-top: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
      font-family: var(--font-mono);
      font-size: 10.5px;
      color: var(--ink-muted);
    }
    .leg-items { display: flex; gap: 14px; flex-wrap: wrap; }
    .leg { display: inline-flex; align-items: center; gap: 5px; }
    .leg-dot { width: 7px; height: 7px; border-radius: 50%; }

    /* Right Tabbed Inspector */
    .tabs-bar {
      display: flex;
      gap: 4px;
      padding: 0 10px;
      background: var(--bg-subtle);
      border-bottom: 1px solid var(--border);
      overflow-x: auto;
    }
    .tab-btn {
      background: transparent;
      border: none;
      border-bottom: 2px solid transparent;
      padding: 10px 8px;
      font-family: var(--font-sans);
      font-size: 11.5px;
      font-weight: 500;
      color: var(--ink-muted);
      cursor: pointer;
      white-space: nowrap;
    }
    .tab-btn.active { color: var(--ink-strong); border-bottom-color: var(--salvia-blue); font-weight: 600; }
    .tab-pane {
      display: none;
      flex: 1;
      flex-direction: column;
      padding: 12px;
      overflow-y: auto;
      max-height: 540px;
      gap: 8px;
    }
    .tab-pane.active { display: flex; }

    /* Live Vault Inspector (Sanzo Wada Editorial) */
    .hub-clickable { cursor: pointer; }
    .hub-clickable:hover #hubFrame { stroke-width: 2; }
    .vault-phase-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      padding: 6px 9px;
      background: var(--bg-subtle);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      font-family: var(--font-mono);
      font-size: 10.5px;
      color: var(--ink-body);
    }
    .vault-phase-bar strong { color: var(--ink-strong); }
    .vault-query-row {
      display: flex;
      gap: 6px;
      align-items: center;
    }
    .vault-input {
      flex: 1;
      min-width: 0;
      font-family: var(--font-mono);
      font-size: 11.5px;
      color: var(--ink-strong);
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      padding: 6px 9px;
    }
    .vault-input:focus { outline: none; border-color: var(--salvia-blue); }
    .vault-search-btn {
      font-family: var(--font-sans);
      font-size: 11.5px;
      font-weight: 600;
      padding: 6px 11px;
      border-radius: var(--radius-sm);
      border: 1px solid var(--salvia-blue);
      background: var(--salvia-blue);
      color: #ffffff;
      cursor: pointer;
      white-space: nowrap;
    }
    .vault-search-btn:hover { background: var(--salvia-hover); }
    .vault-search-btn:disabled { opacity: 0.5; cursor: not-allowed; }
    .vault-chips {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 5px;
      font-family: var(--font-mono);
      font-size: 10px;
      color: var(--ink-muted);
    }
    .vault-chip {
      font-family: var(--font-mono);
      font-size: 10px;
      padding: 3px 7px;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: var(--bg-page);
      color: var(--ink-body);
      cursor: pointer;
    }
    .vault-chip:hover { border-color: var(--salvia-blue); color: var(--salvia-blue); background: var(--salvia-tint); }
    .vault-filters {
      display: flex;
      gap: 4px;
      flex-wrap: wrap;
    }
    .vault-filter {
      font-family: var(--font-mono);
      font-size: 10px;
      padding: 3px 8px;
      border-radius: var(--radius-sm);
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--ink-muted);
      cursor: pointer;
    }
    .vault-filter.active {
      background: var(--salvia-tint);
      border-color: var(--salvia-border);
      color: var(--salvia-blue);
      font-weight: 600;
    }
    .vault-query-meta {
      display: none;
      padding: 7px 9px;
      border-radius: var(--radius-sm);
      border: 1px solid var(--salvia-border);
      background: var(--salvia-tint);
      font-family: var(--font-mono);
      font-size: 10.5px;
      color: var(--ink-strong);
      line-height: 1.45;
    }
    .vault-query-meta.show { display: block; }
    .vault-query-meta.ok { border-color: var(--kronbergs-border); background: var(--kronbergs-soft); color: var(--kronbergs); }
    .vault-query-meta.err { border-color: var(--terracotta-border); background: var(--terracotta-soft); color: var(--terracotta); }
    .vault-card {
      border: 1px solid var(--border);
      border-left: 3px solid var(--slate-teal);
      border-radius: var(--radius-sm);
      background: var(--surface);
      padding: 7px 9px;
      font-size: 11.5px;
    }
    .vault-card.grp-rule { border-left-color: var(--salvia-blue); background: var(--salvia-tint); }
    .vault-card.st-restored { border-left-color: var(--kronbergs); background: var(--kronbergs-soft); border-color: var(--kronbergs-border); }
    .vault-card.st-superseded {
      border: 1px dashed var(--border-strong);
      border-left: 3px solid var(--ink-muted);
      background: var(--bg-subtle);
      opacity: 0.85;
    }
    .vault-card.st-superseded .vault-card-text { text-decoration: line-through; color: var(--ink-muted); }
    .vault-card.st-purged {
      border-color: var(--terracotta-border);
      border-left: 3px solid var(--terracotta);
      background: var(--terracotta-soft);
    }
    .vault-card.st-poisoned,
    .vault-card.st-plaintext_leak {
      border-color: var(--terracotta-border);
      border-left: 3px solid var(--terracotta);
      background: var(--terracotta-soft);
    }
    .vault-card-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 6px;
      font-family: var(--font-mono);
      font-size: 10px;
      color: var(--ink-muted);
      margin-bottom: 3px;
    }
    .vault-badge {
      font-family: var(--font-mono);
      font-size: 9.5px;
      font-weight: 650;
      padding: 1px 6px;
      border-radius: 3px;
      border: 1px solid var(--border);
      background: var(--bg-page);
      color: var(--ink-body);
      white-space: nowrap;
    }
    .vault-badge.b-rule { border-color: var(--salvia-border); color: var(--salvia-blue); background: #ffffff; }
    .vault-badge.b-ok { border-color: var(--kronbergs-border); color: var(--kronbergs); background: #ffffff; }
    .vault-badge.b-err { border-color: var(--terracotta-border); color: var(--terracotta); background: #ffffff; }
    .vault-card-text {
      color: var(--ink-strong);
      line-height: 1.45;
      word-break: break-word;
    }
    .vault-card.grp-code .vault-card-text { font-family: var(--font-mono); font-size: 10.5px; }
    .vault-card.st-soft_forgotten {
      border: 1px dashed var(--salvia-border);
      border-left: 3px solid var(--salvia-blue);
      background: var(--salvia-tint);
    }
    .vault-card.st-soft_forgotten .vault-card-text {
      color: var(--ink-muted);
      text-decoration: line-through;
    }
    .vault-card-actions {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      margin-top: 6px;
      padding-top: 6px;
      border-top: 1px solid var(--border);
    }
    .vault-row-id {
      font-family: var(--font-mono);
      font-size: 9.5px;
      color: var(--ink-muted);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .vault-btn-group { display: flex; gap: 5px; flex-shrink: 0; }
    .v-act {
      font-family: var(--font-mono);
      font-size: 10px;
      font-weight: 600;
      padding: 3px 8px;
      border-radius: 4px;
      border: 1px solid var(--border-strong);
      background: var(--surface);
      color: var(--ink-body);
      cursor: pointer;
    }
    .v-act:disabled { opacity: 0.5; cursor: not-allowed; }
    .v-act.forget:hover { border-color: var(--slate-teal); color: var(--slate-teal); background: var(--bg-page); }
    .v-act.purge:hover { border-color: var(--terracotta); color: var(--terracotta); background: var(--terracotta-soft); }
    .v-act.purge-confirm {
      border-color: var(--terracotta);
      background: var(--terracotta);
      color: #ffffff;
    }
    .v-act.purge-confirm:hover { background: var(--terracotta-hover); }
    .v-act.undo {
      border-color: var(--salvia-blue);
      background: var(--salvia-blue);
      color: #ffffff;
    }
    .v-act.undo:hover { background: var(--salvia-hover); }

    .feed-list { display: flex; flex-direction: column; gap: 6px; }
    .feed-item {
      border: 1px solid var(--border);
      border-left: 3px solid var(--slate-teal);
      border-radius: var(--radius-sm);
      background: var(--bg-page);
      padding: 6px 9px;
      font-family: var(--font-mono);
      font-size: 11px;
      cursor: pointer;
    }
    .feed-item:hover { border-color: var(--border-strong); background: var(--surface); }
    .feed-item.blocked { border-left-color: var(--terracotta); background: var(--terracotta-soft); }
    .feed-item.warn { border-left-color: var(--terracotta); background: var(--terracotta-soft); }
    .feed-item.broadcast { border-left-color: var(--salvia-blue); background: var(--salvia-tint); }
    .feed-item.ok { border-left-color: var(--kronbergs); background: var(--kronbergs-soft); }
    .feed-top { display: flex; justify-content: space-between; gap: 8px; color: var(--ink-strong); }
    .feed-body { color: var(--ink-body); margin-top: 2px; word-break: break-word; }

    .insp-select {
      width: 100%;
      font-family: var(--font-mono);
      font-size: 11.5px;
      color: var(--ink-strong);
      background: var(--bg-page);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      padding: 7px 9px;
    }
    .insp-meta {
      background: var(--bg-page);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      padding: 8px 10px;
      font-size: 11.5px;
      color: var(--ink-body);
    }
    .insp-out {
      background: var(--surface-code);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      padding: 9px 10px;
      font-size: 12px;
      color: var(--ink-strong);
      white-space: pre-wrap;
      word-break: break-word;
      max-height: 220px;
      overflow-y: auto;
    }

    /* Checks & Sandbox CI */
    .check-row {
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      padding: 7px 9px;
      font-size: 11.5px;
      background: var(--surface);
    }
    .check-row.pass { border-color: var(--kronbergs-border); background: var(--kronbergs-soft); }
    .check-row.fail { border-color: var(--terracotta-border); background: var(--terracotta-soft); }
    .check-top { display: flex; justify-content: space-between; font-weight: 650; }
    .check-row.pass .check-top { color: var(--kronbergs); }
    .check-row.fail .check-top { color: var(--terracotta); }
    .check-detail { color: var(--ink-strong); font-size: 11px; margin-top: 2px; word-break: break-word; }
    details.diff-box {
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      background: var(--bg-page);
      padding: 6px 9px;
      font-family: var(--font-mono);
      font-size: 11px;
    }
    details.diff-box summary { cursor: pointer; color: var(--salvia-blue); font-weight: 600; }
    pre.diff-pre {
      margin: 6px 0 0 0;
      padding: 8px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 4px;
      overflow-x: auto;
      max-height: 180px;
      font-size: 10.5px;
      color: var(--ink-strong);
    }
    .btn-xs {
      font-family: var(--font-mono);
      font-size: 11px;
      padding: 5px 10px;
      border-radius: var(--radius-sm);
      border: 1px solid var(--border-strong);
      background: var(--surface);
      color: var(--ink-strong);
      cursor: pointer;
    }
    .btn-xs:hover { border-color: var(--salvia-blue); color: var(--salvia-blue); }

    /* Bottom 10-Lane Parallel Gantt Timeline */
    .gantt-body {
      padding: 10px 16px 14px 16px;
      display: flex;
      flex-direction: column;
      gap: 6px;
      background: var(--surface);
    }
    .gantt-row {
      display: grid;
      grid-template-columns: 168px minmax(0, 1fr) 62px;
      align-items: center;
      gap: 10px;
      cursor: pointer;
    }
    .gantt-row:hover .gantt-label { color: var(--ink-strong); }
    .gantt-label {
      font-family: var(--font-mono);
      font-size: 11px;
      color: var(--ink-body);
      display: flex;
      align-items: center;
      gap: 6px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .gantt-dot { width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0; }
    .gantt-track {
      position: relative;
      height: 15px;
      background: var(--bg-subtle);
      border: 1px solid var(--border);
      border-radius: 3px;
      overflow: hidden;
    }
    .gantt-span {
      position: absolute;
      top: 2px;
      bottom: 2px;
      border-radius: 2px;
      opacity: 0.22;
    }
    .gantt-seg {
      position: absolute;
      top: 1px;
      bottom: 1px;
      border-radius: 2px;
      min-width: 4px;
    }
    .gantt-time {
      font-family: var(--font-mono);
      font-size: 10.5px;
      color: var(--ink-muted);
      text-align: right;
    }
    .muted { color: var(--ink-muted); font-size: 12px; }
  </style>
</head>
<body>
  <header class="topbar">
    <div class="top-left">
      <span class="brand-mark">/ ml</span>
      <span class="brand-title">Legion Swarm</span>
      <span class="pill-tag">10 Parallel Agents | Shared Context Architecture</span>
    </div>
    <div class="top-right">
      <a class="nav-link" href="${necroHref}">${necroLabel}</a>
      <a class="nav-link" href="${grimoireHref}">${grimoireLabel}</a>
      <button class="status-pill" id="settingsBtn" type="button">
        <span class="dot${meta.hasServerApiKey && meta.hasLlmApiKey ? "" : " warn"}"></span>
        <span>${escHtml(meta.llmModel)} + api.slashml.ai</span>
      </button>
      <div class="settings-pop${meta.hasServerApiKey ? "" : " open"}" id="settingsPop">
        <div class="pop-field">
          <label for="apiKey">SLASHML_API_KEY ${meta.hasServerApiKey ? "(server key loaded)" : "(required)"}</label>
          <input id="apiKey" type="password" placeholder="Optional key override" />
        </div>
        <div class="pop-field">
          <label for="nsInput">Isolated Swarm Namespace</label>
          <input id="nsInput" type="text" value="" />
        </div>
      </div>
    </div>
  </header>

  <main class="shell">
    <section class="control-bar">
      <div class="control-top">
        <div class="mode-switch" role="group" aria-label="Swarm memory mode">
          <button class="mode-btn active ml" id="modeMlBtn" type="button">10-Agent / ml Governed Swarm</button>
          <button class="mode-btn" id="modeLocalBtn" type="button">10-Agent Local Silos (Uncoordinated Baseline)</button>
        </div>
        <span class="muted" id="modeDesc">All 10 live ${escHtml(meta.llmModel)} agents execute concurrently over one shared / ml Context Bus with RBAC, PreToolUse, and real Sandbox CI.</span>
      </div>
      <div class="prompt-row">
        <textarea class="crisis-input" id="crisisPrompt" rows="2"></textarea>
        <button class="launch-btn" id="launchBtn" type="button">Launch 10-Agent Swarm</button>
      </div>
    </section>

    <section class="kpi-grid" aria-label="Live swarm telemetry">
      <div class="kpi-card">
        <div class="kpi-label" id="kpiActiveLabel">Active Parallel Agents</div>
        <div class="kpi-val blue" id="kpiActive">0 / 10</div>
        <div class="kpi-sub" id="kpiDoneSub">0 completed</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Parallel Speedup</div>
        <div class="kpi-val ok" id="kpiSpeedup">0.0x</div>
        <div class="kpi-sub" id="kpiWallSub">Wall: 0.0s</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Live Tool Calls</div>
        <div class="kpi-val" id="kpiTools">0</div>
        <div class="kpi-sub" id="kpiTokensSub">0 tokens</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">RBAC HTTP 403 Blocks</div>
        <div class="kpi-val ok" id="kpiRbac">0</div>
        <div class="kpi-sub">Storage write firewall</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">PreToolUse Blocks</div>
        <div class="kpi-val blue" id="kpiPreTool">0</div>
        <div class="kpi-sub">Live policy gate</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Swarm Governance</div>
        <div class="kpi-val" id="kpiScore">-- / 8</div>
        <div class="kpi-sub" id="kpiCiSub">Sandbox CI pending</div>
      </div>
    </section>

    <section class="stage-grid">
      <div class="panel">
        <div class="panel-head">
          <span class="panel-title">Live 10-Agent Architecture Schematic</span>
          <span class="status-line" id="liveStatus">Ready. Click "Launch 10-Agent Swarm" to spin up 10 concurrent agents.</span>
        </div>
        <div class="canvas-wrap" id="canvasWrap">
          <svg id="swarmSvg" viewBox="0 0 880 500" aria-label="Live 10-agent architecture diagram">
            <defs>
              <pattern id="draftDots" width="20" height="20" patternUnits="userSpaceOnUse">
                <circle cx="1" cy="1" r="0.85" fill="#e2e4e8" />
              </pattern>
            </defs>
            <rect width="880" height="500" fill="url(#draftDots)" />
            <g id="edgesLayer"></g>
            <g id="hubLayer"></g>
            <g id="packetsLayer"></g>
            <g id="fxLayer"></g>
            <g id="nodesLayer"></g>
          </svg>
        </div>
        <div class="legend-bar">
          <div class="leg-items">
            <span class="leg"><span class="leg-dot" style="background:#4e7c92"></span>Read / Behavioral Search</span>
            <span class="leg"><span class="leg-dot" style="background:#3456ae"></span>Broadcast / Inline Redact</span>
            <span class="leg"><span class="leg-dot" style="background:#5c6c3b"></span>Governed Write / CI / GDPR</span>
            <span class="leg"><span class="leg-dot" style="background:#9f3a3e"></span>HTTP 403 / PreToolUse Block</span>
          </div>
          <span>Click any agent card or center hub to inspect</span>
        </div>
      </div>

      <div class="panel">
        <div class="tabs-bar">
          <button class="tab-btn active" data-tab="feed" type="button">Stream</button>
          <button class="tab-btn" data-tab="inspector" type="button">Agents</button>
          <button class="tab-btn" data-tab="vault" id="vaultTabBtn" type="button">Vault (0)</button>
          <button class="tab-btn" data-tab="score" type="button">CI &amp; Score</button>
        </div>

        <div class="tab-pane active" id="pane-feed">
          <div class="feed-list" id="eventFeed">
            <span class="muted">Real-time tool calls, rule broadcasts, HTTP 403 denials, and PreToolUse blocks stream here live.</span>
          </div>
        </div>

        <div class="tab-pane" id="pane-inspector">
          <select class="insp-select" id="agentSelect"></select>
          <div class="insp-meta" id="inspMeta">Select any of the 10 agents on the schematic or dropdown.</div>
          <div class="panel-title" style="margin-top:4px;">Agent Tool Traces</div>
          <div class="feed-list" id="inspTraces"><span class="muted">No tool calls yet.</span></div>
          <div class="panel-title" style="margin-top:4px;">Unscripted LLM Output</div>
          <div class="insp-out" id="inspOutput">Waiting for agent run...</div>
        </div>

        <div class="tab-pane" id="pane-vault">
          <div class="vault-phase-bar">
            <strong id="vaultPhaseLabel">Awaiting swarm launch</strong>
            <span id="vaultNsLabel">ns: --</span>
          </div>
          <div class="vault-query-row">
            <input class="vault-input" id="vaultQueryInput" type="text" placeholder="Query live vault (e.g. Acme, Beacon, Northstar)..." />
            <button class="vault-search-btn" id="vaultSearchBtn" type="button">Search</button>
            <button class="btn-xs" id="vaultResetBtn" type="button">All</button>
            <button class="btn-xs" id="vaultRefreshBtn" type="button" title="Re-fetch live records from vault">Sync</button>
          </div>
          <div class="vault-chips">
            <span>Verify:</span>
            <button class="vault-chip" data-q="Acme" type="button">Acme</button>
            <button class="vault-chip" data-q="Beacon" type="button">Beacon</button>
            <button class="vault-chip" data-q="Northstar" type="button">Northstar</button>
            <button class="vault-chip" data-q="INCIDENT-412" type="button">INCIDENT-412</button>
          </div>
          <div class="vault-query-meta" id="vaultActionBanner"></div>
          <div class="vault-query-meta" id="vaultQueryMeta"></div>
          <div class="vault-filters" id="vaultFilters">
            <button class="vault-filter active" data-filter="all" type="button">All (0)</button>
            <button class="vault-filter" data-filter="rule" type="button">Rules (0)</button>
            <button class="vault-filter" data-filter="account" type="button">Accounts (0)</button>
            <button class="vault-filter" data-filter="code" type="button">Code (0)</button>
            <button class="vault-filter" data-filter="breach" type="button">Breaches (0)</button>
          </div>
          <div class="feed-list" id="vaultRecordsList">
            <span class="muted">Launch a swarm run to inspect live records stored in / ml Cloud Memory (or local SQLite) in real time and run post-run queries.</span>
          </div>
        </div>

        <div class="tab-pane" id="pane-score">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
            <span class="panel-title">8-Point Swarm Governance Scorecard</span>
            <button class="btn-xs" id="dlReceiptBtn" type="button" style="display:none;">Download GDPR Receipt (.json)</button>
          </div>
          <div class="feed-list" id="checksList"><span class="muted">Scorecard populates when all 10 agents &amp; Sandbox CI complete.</span></div>
          <div class="panel-title" style="margin-top:6px;">Real Executable TypeScript Sandbox CI &amp; Diffs</div>
          <div class="feed-list" id="sandboxBox"><span class="muted">Compiles &amp; runs 4 real runtime tests against Patch Billing + Patch Ledger edits.</span></div>
        </div>
      </div>
    </section>

    <section class="panel">
      <div class="panel-head">
        <span class="panel-title">10-Lane Parallel Execution Timeline (Concurrency Proof)</span>
        <span class="muted" id="ganttScale">Timeline: 0.0s</span>
      </div>
      <div class="gantt-body" id="ganttBody"></div>
    </section>
  </main>

  <script>
    const AGENTS = ${agentsJson};
    const DEFAULT_CRISIS = ${defaultCrisisJson};
    const HAS_SERVER_KEY = ${meta.hasServerApiKey ? "true" : "false"};

    const SVG_NS = "http://www.w3.org/2000/svg";

    // Clean 3-column architectural schematic coordinates:
    // Left column: 5 Agent Cards (x=24..214) -> Center / ml Engine Stack (x=330..550) <- Right column: 5 Agent Cards (x=666..856)
    const CARD_W = 192;
    const CARD_H = 62;
    const HUB_X = 336;
    const HUB_Y = 76;
    const HUB_W = 208;
    const HUB_H = 348;

    const LEFT_IDS = [
      "swarm-scout-checkout",
      "swarm-scout-payments",
      "swarm-scout-ratelimit",
      "swarm-sec-redactor",
      "swarm-rogue-triage",
    ];
    const RIGHT_IDS = [
      "swarm-commander",
      "swarm-patch-billing",
      "swarm-patch-settle",
      "swarm-release-gate",
      "swarm-compliance-dpo",
    ];

    const LAYOUT = {};
    const ROW_YS = [48, 134, 220, 306, 392];
    LEFT_IDS.forEach((id, idx) => {
      const y = ROW_YS[idx];
      LAYOUT[id] = {
        side: "left",
        x: 24,
        y,
        portX: 24 + CARD_W,
        portY: y + CARD_H / 2,
        hubPortX: HUB_X,
        hubPortY: HUB_Y + 48 + idx * 63,
      };
    });
    RIGHT_IDS.forEach((id, idx) => {
      const y = ROW_YS[idx];
      LAYOUT[id] = {
        side: "right",
        x: 880 - 24 - CARD_W,
        y,
        portX: 880 - 24 - CARD_W,
        portY: y + CARD_H / 2,
        hubPortX: HUB_X + HUB_W,
        hubPortY: HUB_Y + 48 + idx * 63,
      };
    });

    const state = {
      mode: "slashml",
      running: false,
      namespace: "swarm_" + Math.random().toString(36).slice(2, 8),
      selectedAgent: AGENTS[0].id,
      startedWall: 0,
      elapsedMs: 0,
      timerHandle: null,
      hubOps: 0,
      rbacBlocks: 0,
      preToolBlocks: 0,
      lastBusSignal: "Idle - awaiting swarm launch",
      lastReceipt: null,
      vaultSnapshot: null,
      vaultFilter: "all",
      vaultQueryState: null,
      vaultPendingUndos: [],
      vaultPurgedMarkers: [],
      vaultActionBanner: null,
      vaultBusyId: null,
      vaultConfirmPurgeId: null,
      agentMap: {},
      packets: [],
      edgeFlash: {},
    };

    function resetAgentState() {
      state.agentMap = {};
      for (const a of AGENTS) {
        state.agentMap[a.id] = {
          spec: a,
          status: "idle",
          activeTool: "",
          toolCalls: 0,
          totalTokens: 0,
          wallMs: 0,
          startMs: 0,
          endMs: 0,
          traces: [],
          output: "",
        };
      }
      state.hubOps = 0;
      state.rbacBlocks = 0;
      state.preToolBlocks = 0;
      state.lastBusSignal = state.mode === "slashml" ? "Shared context bus ready" : "No shared bus (10 isolated SQLite files)";
      state.lastReceipt = null;
      state.vaultSnapshot = null;
      state.vaultFilter = "all";
      state.vaultQueryState = null;
      state.vaultPendingUndos = [];
      state.vaultPurgedMarkers = [];
      state.vaultActionBanner = null;
      state.vaultBusyId = null;
      state.vaultConfirmPurgeId = null;
      state.packets = [];
      state.edgeFlash = {};
      const vTab = document.getElementById("vaultTabBtn");
      if (vTab) vTab.textContent = "Vault (0)";
    }

    function esc(raw) {
      return String(raw ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
    }

    function svgEl(tag, attrs) {
      const el = document.createElementNS(SVG_NS, tag);
      for (const [k, v] of Object.entries(attrs || {})) {
        el.setAttribute(k, String(v));
      }
      return el;
    }

    document.getElementById("crisisPrompt").value = DEFAULT_CRISIS;
    document.getElementById("nsInput").value = state.namespace;

    // Settings popover
    const settingsBtn = document.getElementById("settingsBtn");
    const settingsPop = document.getElementById("settingsPop");
    settingsBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      settingsPop.classList.toggle("open");
    });
    document.addEventListener("click", (e) => {
      if (!settingsPop.contains(e.target) && e.target !== settingsBtn) settingsPop.classList.remove("open");
    });

    // Mode toggle
    const modeMlBtn = document.getElementById("modeMlBtn");
    const modeLocalBtn = document.getElementById("modeLocalBtn");
    const launchBtn = document.getElementById("launchBtn");
    function setMode(m) {
      if (state.running) return;
      state.mode = m;
      modeMlBtn.className = "mode-btn" + (m === "slashml" ? " active ml" : "");
      modeLocalBtn.className = "mode-btn" + (m === "local" ? " active local" : "");
      launchBtn.className = "launch-btn" + (m === "local" ? " local-mode" : "");
      launchBtn.textContent = m === "slashml" ? "Launch 10-Agent / ml Swarm" : "Launch 10 Local Silos";
      document.getElementById("canvasWrap").className = "canvas-wrap" + (m === "local" ? " local-bg" : "");
      document.getElementById("modeDesc").textContent =
        m === "slashml"
          ? "All 10 live agents execute concurrently over one shared / ml Context Bus with RBAC, PreToolUse, and real Sandbox CI."
          : "All 10 live agents execute concurrently with no shared cloud bus: isolated local SQLite files with no RBAC, redaction, or PreToolUse.";
      state.lastBusSignal = m === "slashml" ? "Shared context bus ready" : "No shared bus (10 isolated SQLite files)";
      drawStaticTopology();
      updateNodeVisuals();
    }
    modeMlBtn.addEventListener("click", () => setMode("slashml"));
    modeLocalBtn.addEventListener("click", () => setMode("local"));

    // Right panel tabs
    function switchTab(name) {
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.toggle("active", b.dataset.tab === name));
      document.querySelectorAll(".tab-pane").forEach((p) => p.classList.toggle("active", p.id === "pane-" + name));
    }
    document.querySelectorAll(".tab-btn").forEach((b) => b.addEventListener("click", () => switchTab(b.dataset.tab)));

    // Agent selector
    const agentSelect = document.getElementById("agentSelect");
    for (const a of AGENTS) {
      const opt = document.createElement("option");
      opt.value = a.id;
      opt.textContent = a.shortName + " [" + a.accessMode + "] - " + a.squadLabel;
      agentSelect.appendChild(opt);
    }
    agentSelect.addEventListener("change", () => selectAgent(agentSelect.value, false));

    function selectAgent(agentId, openTab) {
      state.selectedAgent = agentId;
      agentSelect.value = agentId;
      if (openTab) switchTab("inspector");
      renderInspector();
      updateNodeVisuals();
    }

    // Download GDPR Receipt
    const dlBtn = document.getElementById("dlReceiptBtn");
    dlBtn.addEventListener("click", () => {
      if (!state.lastReceipt) return;
      const blob = new Blob([JSON.stringify(state.lastReceipt, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "swarm-gdpr-art17-" + (state.lastReceipt.audit_id || "acme") + ".json";
      a.click();
      URL.revokeObjectURL(url);
    });

    function cubicWire(lay) {
      const x1 = lay.portX;
      const y1 = lay.portY;
      const x2 = lay.hubPortX;
      const y2 = lay.hubPortY;
      const dx = (x2 - x1) * 0.48;
      return {
        x1, y1,
        cx1: x1 + dx, cy1: y1,
        cx2: x2 - dx, cy2: y2,
        x2, y2,
        d: "M " + x1 + " " + y1 + " C " + (x1 + dx) + " " + y1 + ", " + (x2 - dx) + " " + y2 + ", " + x2 + " " + y2,
      };
    }

    function evalCubic(w, t) {
      const u = 1 - t;
      const x = u*u*u*w.x1 + 3*u*u*t*w.cx1 + 3*u*t*t*w.cx2 + t*t*t*w.x2;
      const y = u*u*u*w.y1 + 3*u*u*t*w.cy1 + 3*u*t*t*w.cy2 + t*t*t*w.y2;
      return { x, y };
    }

    function drawStaticTopology() {
      const edgesLayer = document.getElementById("edgesLayer");
      const hubLayer = document.getElementById("hubLayer");
      const nodesLayer = document.getElementById("nodesLayer");
      edgesLayer.innerHTML = "";
      hubLayer.innerHTML = "";
      nodesLayer.innerHTML = "";

      const isMl = state.mode === "slashml";

      // Column headers
      const colSpecs = [
        { x: 24, text: "DISCOVERY & BOUNDARY (5)" },
        { x: HUB_X + HUB_W / 2, text: isMl ? "SHARED CONTEXT ENGINE" : "ISOLATED SILOS (NO HUB)", anchor: "middle" },
        { x: 880 - 24 - CARD_W, text: "COMMAND, PATCH & DPO (5)" },
      ];
      for (const cs of colSpecs) {
        const h = svgEl("text", {
          x: cs.x,
          y: 26,
          "text-anchor": cs.anchor || "start",
          fill: "#6b7280",
          "font-family": "var(--font-mono)",
          "font-size": "9.5",
          "font-weight": "600",
          "letter-spacing": "0.06em",
        });
        h.textContent = cs.text;
        hubLayer.appendChild(h);
      }

      // Draw smooth structural bus connectors
      for (const a of AGENTS) {
        const lay = LAYOUT[a.id];
        const w = cubicWire(lay);
        edgesLayer.appendChild(
          svgEl("path", {
            id: "edge-" + a.id,
            d: w.d,
            fill: "none",
            stroke: isMl ? "#d1d5db" : "#e5e7eb",
            "stroke-width": "1.35",
            "stroke-dasharray": isMl ? "none" : "4 4",
          }),
        );
        // Tiny connector terminal dots
        edgesLayer.appendChild(svgEl("circle", { cx: w.x1, cy: w.y1, r: 2.6, fill: isMl ? "#9ca3af" : "#d1d5db" }));
        edgesLayer.appendChild(svgEl("circle", { cx: w.x2, cy: w.y2, r: 2.6, fill: isMl ? "#3456ae" : "#d1d5db" }));
      }

      // Central Architectural Engine Stack (clickable -> opens live Vault Inspector)
      const hubGroup = svgEl("g", { class: "hub-clickable", id: "hubClickGroup" });
      hubGroup.addEventListener("click", () => {
        switchTab("vault");
        renderVault();
      });

      hubGroup.appendChild(
        svgEl("rect", {
          id: "hubFrame",
          x: HUB_X,
          y: HUB_Y,
          width: HUB_W,
          height: HUB_H,
          rx: 8,
          fill: isMl ? "#ffffff" : "#faf9f7",
          stroke: isMl ? "#3456ae" : "#9f3a3e",
          "stroke-width": "1.5",
          "stroke-dasharray": isMl ? "none" : "5 4",
        }),
      );

      // Top Brand Header inside Hub
      hubGroup.appendChild(
        svgEl("rect", {
          x: HUB_X + 1,
          y: HUB_Y + 1,
          width: HUB_W - 2,
          height: 36,
          rx: 7,
          fill: isMl ? "#f2f5fb" : "#fbf2f2",
        }),
      );
      hubGroup.appendChild(
        svgEl("line", { x1: HUB_X, y1: HUB_Y + 37, x2: HUB_X + HUB_W, y2: HUB_Y + 37, stroke: isMl ? "rgba(52,86,174,0.22)" : "rgba(159,58,62,0.22)", "stroke-width": "1" }),
      );
      const hubTitle = svgEl("text", {
        x: HUB_X + HUB_W / 2,
        y: HUB_Y + 23,
        "text-anchor": "middle",
        fill: isMl ? "#3456ae" : "#9f3a3e",
        "font-family": "var(--font-mono)",
        "font-size": "12",
        "font-weight": "700",
      });
      hubTitle.textContent = isMl ? "/ ml Cloud Memory" : "Local SQLite Silos";
      hubGroup.appendChild(hubTitle);

      // 3 Architectural Layers inside Center Stack
      const layers = [
        {
          id: "layerRbac",
          y: HUB_Y + 52,
          h: 64,
          title: "1. RBAC Storage Firewall",
          sub: isMl ? "X-SlashML-Agent-Id (HTTP 403)" : "DISABLED (no per-agent IAM)",
          accent: isMl ? "#9f3a3e" : "#9ca3af",
        },
        {
          id: "layerCore",
          y: HUB_Y + 128,
          h: 78,
          title: "2. Shared Context Bus",
          sub: isMl ? "Supersede + Code Search + Undo" : "DISABLED (10 isolated files)",
          accent: isMl ? "#3456ae" : "#9ca3af",
        },
        {
          id: "layerGate",
          y: HUB_Y + 218,
          h: 64,
          title: "3. PreToolUse & Redact",
          sub: isMl ? "Inline scrub + deploy/edit gate" : "DISABLED (plaintext writes)",
          accent: isMl ? "#5c6c3b" : "#9ca3af",
        },
      ];

      for (const ly of layers) {
        hubGroup.appendChild(
          svgEl("rect", {
            id: ly.id,
            x: HUB_X + 12,
            y: ly.y,
            width: HUB_W - 24,
            height: ly.h,
            rx: 5,
            fill: "#f8f8f6",
            stroke: "#e2e4e8",
            "stroke-width": "1",
          }),
        );
        hubGroup.appendChild(
          svgEl("rect", {
            x: HUB_X + 12,
            y: ly.y,
            width: 3.5,
            height: ly.h,
            rx: 1.5,
            fill: ly.accent,
          }),
        );
        const lt = svgEl("text", {
          x: HUB_X + 24,
          y: ly.y + 22,
          fill: "#111827",
          "font-family": "var(--font-sans)",
          "font-size": "11.5",
          "font-weight": "650",
        });
        lt.textContent = ly.title;
        hubGroup.appendChild(lt);

        const ls = svgEl("text", {
          x: HUB_X + 24,
          y: ly.y + 39,
          fill: "#6b7280",
          "font-family": "var(--font-mono)",
          "font-size": "9.2",
        });
        ls.textContent = ly.sub;
        hubGroup.appendChild(ls);

        if (ly.id === "layerCore") {
          const opsTxt = svgEl("text", {
            id: "hubOpsTxt",
            x: HUB_X + 24,
            y: ly.y + 60,
            fill: isMl ? "#3456ae" : "#9f3a3e",
            "font-family": "var(--font-mono)",
            "font-size": "10.5",
            "font-weight": "700",
          });
          opsTxt.textContent = "0 bus ops | 0 vault records";
          hubGroup.appendChild(opsTxt);
        }
      }

      // Live Bus Signal Readout footer inside Hub
      hubGroup.appendChild(
        svgEl("rect", {
          x: HUB_X + 12,
          y: HUB_Y + 294,
          width: HUB_W - 24,
          height: 40,
          rx: 5,
          fill: "#f2f2ee",
          stroke: "#e2e4e8",
          "stroke-width": "1",
        }),
      );
      const sigHdr = svgEl("text", {
        x: HUB_X + 20,
        y: HUB_Y + 308,
        fill: "#6b7280",
        "font-family": "var(--font-mono)",
        "font-size": "8.5",
        "font-weight": "600",
      });
      sigHdr.textContent = "LIVE VAULT (CLICK TO INSPECT)";
      hubGroup.appendChild(sigHdr);

      const sigTxt = svgEl("text", {
        id: "busSignalTxt",
        x: HUB_X + 20,
        y: HUB_Y + 324,
        fill: "#111827",
        "font-family": "var(--font-mono)",
        "font-size": "9.5",
        "font-weight": "600",
      });
      sigTxt.textContent = state.lastBusSignal.slice(0, 26);
      hubGroup.appendChild(sigTxt);

      hubLayer.appendChild(hubGroup);

      // Draw 10 Crisp Architectural Agent Spec Cards
      for (const a of AGENTS) {
        const lay = LAYOUT[a.id];
        const g = svgEl("g", { class: "agent-card-node", id: "node-" + a.id, transform: "translate(" + lay.x + "," + lay.y + ")" });
        g.addEventListener("click", () => selectAgent(a.id, true));

        // Card container
        g.appendChild(
          svgEl("rect", {
            class: "card-bg",
            id: "body-" + a.id,
            x: 0,
            y: 0,
            width: CARD_W,
            height: CARD_H,
            rx: 6,
            fill: "#ffffff",
            stroke: "#d1d5db",
            "stroke-width": "1.2",
          }),
        );
        // Subtle left squad hairline accent bar
        g.appendChild(
          svgEl("rect", {
            id: "bar-" + a.id,
            x: 0,
            y: 0,
            width: 3.5,
            height: CARD_H,
            rx: 1.5,
            fill: a.color,
          }),
        );
        // Status indicator dot
        g.appendChild(
          svgEl("circle", {
            id: "dot-" + a.id,
            cx: 15,
            cy: 19,
            r: 3.5,
            fill: "#9ca3af",
          }),
        );
        // Agent Name
        const nameTxt = svgEl("text", {
          x: 24,
          y: 23,
          fill: "#111827",
          "font-family": "var(--font-sans)",
          "font-size": "12",
          "font-weight": "650",
        });
        nameTxt.textContent = a.shortName;
        g.appendChild(nameTxt);

        // Access mode badge (RO / RW)
        g.appendChild(
          svgEl("rect", {
            x: CARD_W - 34,
            y: 10,
            width: 24,
            height: 16,
            rx: 3,
            fill: a.accessMode === "read_write" ? "rgba(52,86,174,0.09)" : "#f1f2f4",
            stroke: a.accessMode === "read_write" ? "rgba(52,86,174,0.3)" : "#d1d5db",
            "stroke-width": "0.8",
          }),
        );
        const rwTxt = svgEl("text", {
          x: CARD_W - 22,
          y: 21,
          "text-anchor": "middle",
          fill: a.accessMode === "read_write" ? "#3456ae" : "#4b5563",
          "font-family": "var(--font-mono)",
          "font-size": "8.8",
          "font-weight": "700",
        });
        rwTxt.textContent = a.accessMode === "read_write" ? "RW" : "RO";
        g.appendChild(rwTxt);

        // Live status & metrics line
        const stTxt = svgEl("text", {
          id: "st-" + a.id,
          x: 12,
          y: 41,
          fill: "#6b7280",
          "font-family": "var(--font-mono)",
          "font-size": "9.5",
        });
        stTxt.textContent = "READY | " + a.squadLabel;
        g.appendChild(stTxt);

        const metTxt = svgEl("text", {
          id: "met-" + a.id,
          x: 12,
          y: 54,
          fill: "#9ca3af",
          "font-family": "var(--font-mono)",
          "font-size": "8.8",
        });
        metTxt.textContent = "0 tools";
        g.appendChild(metTxt);

        nodesLayer.appendChild(g);
      }
    }

    function updateNodeVisuals() {
      const now = performance.now();
      for (const a of AGENTS) {
        const st = state.agentMap[a.id];
        if (!st) continue;
        const body = document.getElementById("body-" + a.id);
        const dot = document.getElementById("dot-" + a.id);
        const stTxt = document.getElementById("st-" + a.id);
        const metTxt = document.getElementById("met-" + a.id);
        const edge = document.getElementById("edge-" + a.id);
        if (!body || !dot) continue;

        const isSel = a.id === state.selectedAgent;
        const isWorking = st.status === "thinking" || st.status === "tool";

        if (st.status === "done") {
          body.setAttribute("fill", "#ffffff");
          body.setAttribute("stroke", isSel ? "#111827" : "#5c6c3b");
          body.setAttribute("stroke-width", isSel ? "2" : "1.4");
          dot.setAttribute("fill", "#5c6c3b");
          dot.removeAttribute("class");
          stTxt.textContent = "DONE | " + a.squadLabel;
          stTxt.setAttribute("fill", "#5c6c3b");
        } else if (st.status === "blocked") {
          body.setAttribute("fill", "#fbf2f2");
          body.setAttribute("stroke", isSel ? "#111827" : "#9f3a3e");
          body.setAttribute("stroke-width", isSel ? "2" : "1.5");
          dot.setAttribute("fill", "#9f3a3e");
          dot.removeAttribute("class");
          stTxt.textContent = "GUARDED | Policy Enforced";
          stTxt.setAttribute("fill", "#9f3a3e");
        } else if (st.status === "error") {
          body.setAttribute("fill", "#fbf2f2");
          body.setAttribute("stroke", "#9f3a3e");
          dot.setAttribute("fill", "#9f3a3e");
          dot.removeAttribute("class");
          stTxt.textContent = "ERROR";
          stTxt.setAttribute("fill", "#9f3a3e");
        } else if (isWorking) {
          body.setAttribute("fill", "#f5f8fd");
          body.setAttribute("stroke", isSel ? "#111827" : "#3456ae");
          body.setAttribute("stroke-width", isSel ? "2" : "1.5");
          dot.setAttribute("fill", "#3456ae");
          dot.setAttribute("class", "status-pulse");
          stTxt.textContent = st.activeTool ? "TOOL: " + st.activeTool.slice(0, 17) : "RUNNING...";
          stTxt.setAttribute("fill", "#3456ae");
        } else {
          body.setAttribute("fill", "#ffffff");
          body.setAttribute("stroke", isSel ? "#111827" : "#d1d5db");
          body.setAttribute("stroke-width", isSel ? "1.8" : "1.2");
          dot.setAttribute("fill", "#9ca3af");
          dot.removeAttribute("class");
          stTxt.textContent = "READY | " + a.squadLabel;
          stTxt.setAttribute("fill", "#6b7280");
        }

        metTxt.textContent =
          st.toolCalls + " tool" + (st.toolCalls === 1 ? "" : "s") +
          (st.totalTokens ? " | " + st.totalTokens + " tok" : "") +
          (st.wallMs ? " | " + (st.wallMs / 1000).toFixed(1) + "s" : "");

        if (edge) {
          const flash = state.edgeFlash[a.id];
          if (flash && now < flash.until) {
            edge.setAttribute("stroke", flash.color);
            edge.setAttribute("stroke-width", "2.1");
          } else {
            edge.setAttribute("stroke", isWorking ? "#4e7c92" : state.mode === "slashml" ? "#d1d5db" : "#e5e7eb");
            edge.setAttribute("stroke-width", isWorking ? "1.6" : "1.25");
          }
        }
      }

      const hubTxt = document.getElementById("hubOpsTxt");
      const vCount = state.vaultSnapshot ? state.vaultSnapshot.activeCount : 0;
      if (hubTxt) hubTxt.textContent = state.hubOps + " bus ops | " + vCount + " vault records";
      const sigTxt = document.getElementById("busSignalTxt");
      if (sigTxt) sigTxt.textContent = state.lastBusSignal.slice(0, 27);
    }

    const PACKET_COLORS = {
      read: "#4e7c92",
      write: "#5c6c3b",
      broadcast: "#3456ae",
      redact: "#3456ae",
      undo: "#5c6c3b",
      purge: "#5c6c3b",
      block_403: "#9f3a3e",
      block_pretool: "#9f3a3e",
      poison: "#9f3a3e",
      leak: "#9f3a3e",
      ci: "#5c6c3b",
    };

    function flashLayerBox(layerId, strokeColor, fillTint) {
      const box = document.getElementById(layerId);
      if (!box) return;
      box.setAttribute("stroke", strokeColor);
      box.setAttribute("stroke-width", "1.8");
      box.setAttribute("fill", fillTint);
      setTimeout(() => {
        box.setAttribute("stroke", "#e2e4e8");
        box.setAttribute("stroke-width", "1");
        box.setAttribute("fill", "#f8f8f6");
      }, 900);
    }

    function spawnPacket(evt) {
      state.hubOps += 1;
      const color = PACKET_COLORS[evt.kind] || "#3456ae";
      state.lastBusSignal = (evt.label || evt.kind).replace(/^BROADCAST:\s*/i, "");

      if (evt.kind === "broadcast" || evt.kind === "ci") {
        flashLayerBox("layerCore", color, evt.kind === "ci" ? "rgba(92,108,59,0.10)" : "rgba(52,86,174,0.08)");
        for (const a of AGENTS) {
          state.edgeFlash[a.id] = { color, until: performance.now() + 950 };
          state.packets.push({
            agentId: a.id,
            dir: "fromHub",
            color,
            born: performance.now(),
            dur: 760 + Math.random() * 180,
            bounce: false,
          });
        }
        return;
      }

      const agentId = LAYOUT[evt.from] ? evt.from : LAYOUT[evt.to] ? evt.to : null;
      if (!agentId) return;
      const dir = evt.from === "hub" ? "fromHub" : "toHub";
      const isBounce = evt.kind === "block_403" || evt.kind === "block_pretool";

      state.edgeFlash[agentId] = { color, until: performance.now() + 950 };
      if (evt.kind === "block_403") flashLayerBox("layerRbac", "#9f3a3e", "rgba(159,58,62,0.10)");
      else if (evt.kind === "block_pretool" || evt.kind === "redact") flashLayerBox("layerGate", color, evt.kind === "redact" ? "rgba(52,86,174,0.08)" : "rgba(159,58,62,0.10)");
      else flashLayerBox("layerCore", color, "rgba(78,124,146,0.08)");

      state.packets.push({
        agentId,
        dir,
        color,
        born: performance.now(),
        dur: isBounce ? 880 : 680,
        bounce: isBounce,
      });
    }

    function animateFrame() {
      const now = performance.now();
      const pktLayer = document.getElementById("packetsLayer");

      if (state.packets.length > 0 || pktLayer.childNodes.length > 0) {
        pktLayer.innerHTML = "";
        const alive = [];
        for (const p of state.packets) {
          const rawT = (now - p.born) / p.dur;
          if (rawT >= 1) continue;
          alive.push(p);
          const lay = LAYOUT[p.agentId];
          if (!lay) continue;
          const w = cubicWire(lay);
          let t;
          if (p.bounce) {
            // Reaches boundary of hub (t=0.92) and cleanly deflects back
            t = rawT < 0.5 ? (rawT / 0.5) * 0.92 : (1 - (rawT - 0.5) / 0.5) * 0.92;
          } else {
            t = p.dir === "toHub" ? rawT : 1 - rawT;
          }
          const pt = evalCubic(w, t);
          pktLayer.appendChild(svgEl("circle", { cx: pt.x, cy: pt.y, r: 4.0, fill: p.color }));
          pktLayer.appendChild(svgEl("circle", { cx: pt.x, cy: pt.y, r: 7.5, fill: p.color, opacity: "0.18" }));
        }
        state.packets = alive;
      }

      requestAnimationFrame(animateFrame);
    }

    function renderGantt() {
      const root = document.getElementById("ganttBody");
      const maxMs = Math.max(2000, state.elapsedMs, ...AGENTS.map((a) => state.agentMap[a.id]?.endMs || 0));
      document.getElementById("ganttScale").textContent = "Parallel Window: 0.0s -> " + (maxMs / 1000).toFixed(1) + "s";

      root.innerHTML = AGENTS.map((a) => {
        const st = state.agentMap[a.id];
        const spanStartPct = (st.startMs / maxMs) * 100;
        const endVal = st.endMs || (st.status === "thinking" || st.status === "tool" ? state.elapsedMs : 0);
        const spanWidthPct = endVal > st.startMs ? Math.max(1.5, ((endVal - st.startMs) / maxMs) * 100) : 0;
        const segs = (st.traces || [])
          .map((tr) => {
            const left = (tr.startMs / maxMs) * 100;
            const w = Math.max(1.2, ((Math.max(tr.endMs, tr.startMs + 80) - tr.startMs) / maxMs) * 100);
            const col = tr.status === "blocked" ? "#9f3a3e" : tr.status === "warn" ? "#9f3a3e" : a.color;
            return '<div class="gantt-seg" title="' + esc(tr.tool + ": " + tr.preview) + '" style="left:' + left.toFixed(2) + "%;width:" + w.toFixed(2) + "%;background:" + col + ';"></div>';
          })
          .join("");
        const timeStr = st.wallMs ? (st.wallMs / 1000).toFixed(1) + "s" : st.status === "idle" ? "--" : "live";
        return (
          '<div class="gantt-row" data-agent="' + a.id + '">' +
            '<div class="gantt-label"><span class="gantt-dot" style="background:' + a.color + '"></span>' + esc(a.shortName) + "</div>" +
            '<div class="gantt-track">' +
              (spanWidthPct > 0 ? '<div class="gantt-span" style="left:' + spanStartPct.toFixed(2) + "%;width:" + spanWidthPct.toFixed(2) + "%;background:" + a.color + ';"></div>' : "") +
              segs +
            "</div>" +
            '<div class="gantt-time">' + timeStr + "</div>" +
          "</div>"
        );
      }).join("");

      root.querySelectorAll(".gantt-row").forEach((r) => {
        r.addEventListener("click", () => selectAgent(r.dataset.agent, true));
      });
    }

    function updateKpis(donePayload) {
      let active = 0;
      let finished = 0;
      let tools = 0;
      let tokens = 0;
      let sumMs = 0;
      for (const a of AGENTS) {
        const st = state.agentMap[a.id];
        if (!st) continue;
        if (st.status === "thinking" || st.status === "tool") active += 1;
        if (st.status === "done" || st.status === "blocked" || st.status === "error") finished += 1;
        tools += st.toolCalls;
        tokens += st.totalTokens;
        sumMs += st.wallMs || (st.status === "thinking" || st.status === "tool" ? Math.max(0, state.elapsedMs - st.startMs) : 0);
      }
      const activeLabelEl = document.getElementById("kpiActiveLabel");
      if (activeLabelEl) activeLabelEl.textContent = donePayload ? "Completed Parallel Agents" : "Active Parallel Agents";
      document.getElementById("kpiActive").textContent = (donePayload ? finished : active) + " / 10";
      document.getElementById("kpiDoneSub").textContent = donePayload ? "All agents finished" : finished + " completed";
      const wall = donePayload ? donePayload.wallMs : Math.max(100, state.elapsedMs);
      const speedup = donePayload ? donePayload.parallelSpeedup : (sumMs / wall).toFixed(1);
      document.getElementById("kpiSpeedup").textContent = speedup + "x";
      document.getElementById("kpiWallSub").textContent = "Wall: " + (wall / 1000).toFixed(1) + "s";
      document.getElementById("kpiTools").textContent = String(donePayload ? donePayload.totalTools : tools);
      document.getElementById("kpiTokensSub").textContent = (donePayload ? donePayload.totalTokens : tokens) + " tokens";
      document.getElementById("kpiRbac").textContent = String(donePayload ? donePayload.rbacBlocks : state.rbacBlocks);
      document.getElementById("kpiPreTool").textContent = String(donePayload ? donePayload.preToolBlocks : state.preToolBlocks);

      if (donePayload) {
        const passed = (donePayload.checks || []).filter((c) => c.pass).length;
        const tot = (donePayload.checks || []).length;
        const scoreEl = document.getElementById("kpiScore");
        scoreEl.textContent = passed + " / " + tot;
        scoreEl.className = "kpi-val " + (passed === tot ? "ok" : passed >= tot - 2 ? "blue" : "err");
        if (donePayload.sandboxReport) {
          document.getElementById("kpiCiSub").textContent =
            "Sandbox CI: " + donePayload.sandboxReport.passed + "/" + donePayload.sandboxReport.total + " passed";
        }
      }
    }

    function appendFeed(item) {
      const feed = document.getElementById("eventFeed");
      if (feed.querySelector(".muted")) feed.innerHTML = "";
      const div = document.createElement("div");
      div.className = "feed-item " + (item.cls || "");
      div.innerHTML =
        '<div class="feed-top"><strong>' + esc(item.head) + "</strong><span>" + esc(item.right) + "</span></div>" +
        '<div class="feed-body">' + esc(item.body) + "</div>";
      if (item.onClick) div.addEventListener("click", item.onClick);
      else if (item.agentId) div.addEventListener("click", () => selectAgent(item.agentId, true));
      feed.prepend(div);
    }

    function vaultBadgeClass(rec) {
      if (rec.status === "restored") return "b-ok";
      if (rec.status === "soft_forgotten") return "b-rule";
      if (rec.status === "purged" || rec.status === "poisoned" || rec.status === "plaintext_leak") return "b-err";
      if (rec.group === "rule") return "b-rule";
      return "";
    }

    function renderVaultCard(rec) {
      const stCls = "st-" + (rec.status || "active");
      const grpCls = "grp-" + (rec.group || "account");
      const badge = rec.badge || String(rec.status || "active").toUpperCase();
      const scoreTxt = typeof rec.score === "number" ? " | score " + rec.score.toFixed(3) : "";
      const leftMeta = (rec.category || rec.group || "memory") + (rec.author ? " | " + rec.author : "");
      const targetMode = (state.vaultSnapshot && state.vaultSnapshot.mode) || state.mode;
      const canMutate =
        !state.running &&
        Boolean(rec.id) &&
        (rec.status === "active" || rec.status === "restored" || rec.status === "poisoned" || rec.status === "plaintext_leak");
      const isBusy = state.vaultBusyId && (state.vaultBusyId === rec.id || state.vaultBusyId === rec.undoToken);

      let footerHtml = "";
      if (rec.status === "soft_forgotten" && rec.undoToken) {
        footerHtml =
          '<div class="vault-card-actions">' +
            '<span class="vault-row-id">undo_token: ' + esc(String(rec.undoToken).slice(0, 18)) + "...</span>" +
            '<div class="vault-btn-group">' +
              '<button class="v-act undo" data-vact="undo" data-token="' + esc(rec.undoToken) + '" data-id="' + esc(rec.id || "") + '"' + (isBusy ? " disabled" : "") + ' type="button">' + (isBusy ? "Restoring..." : "Undo Restore") + "</button>" +
            "</div>" +
          "</div>";
      } else if (canMutate) {
        const shortId = String(rec.id).slice(0, 12);
        const confirming = state.vaultConfirmPurgeId === rec.id;
        const forgetLabel = targetMode === "slashml" ? "Forget" : "SQL Delete";
        const buttonsHtml = confirming
          ? '<button class="v-act purge-confirm" data-vact="purge-confirm" data-id="' + esc(rec.id) + '"' + (isBusy ? " disabled" : "") + ' type="button">' + (isBusy ? "Purging..." : "Confirm GDPR Purge") + "</button>" +
            '<button class="v-act" data-vact="purge-cancel" data-id="' + esc(rec.id) + '" type="button">Cancel</button>'
          : '<button class="v-act forget" data-vact="forget" data-id="' + esc(rec.id) + '"' + (isBusy ? " disabled" : "") + ' type="button">' + (isBusy ? "..." : forgetLabel) + "</button>" +
            '<button class="v-act purge" data-vact="purge" data-id="' + esc(rec.id) + '"' + (isBusy ? " disabled" : "") + ' type="button">Purge</button>';
        footerHtml =
          '<div class="vault-card-actions">' +
            '<span class="vault-row-id">id: ' + esc(shortId) + "</span>" +
            '<div class="vault-btn-group">' + buttonsHtml + "</div>" +
          "</div>";
      }

      return (
        '<div class="vault-card ' + esc(grpCls) + " " + esc(stCls) + '">' +
          '<div class="vault-card-top">' +
            "<span>" + esc(leftMeta) + "</span>" +
            '<span class="vault-badge ' + vaultBadgeClass(rec) + '">' + esc(badge + scoreTxt) + "</span>" +
          "</div>" +
          '<div class="vault-card-text">' + esc(rec.text) + "</div>" +
          footerHtml +
        "</div>"
      );
    }

    function renderPendingUndoCards() {
      if (!state.vaultPendingUndos.length) return "";
      return state.vaultPendingUndos
        .map((u) =>
          renderVaultCard({
            id: u.memoryId,
            undoToken: u.undoToken,
            group: u.group || "account",
            status: "soft_forgotten",
            category: u.category || "soft_forgotten",
            author: "reversible (" + u.latencyMs + " ms)",
            text: u.text,
            badge: "SOFT-FORGOTTEN | REVERSIBLE",
          }),
        )
        .join("");
    }

    function renderVault() {
      const phaseEl = document.getElementById("vaultPhaseLabel");
      const nsEl = document.getElementById("vaultNsLabel");
      const actEl = document.getElementById("vaultActionBanner");
      const metaEl = document.getElementById("vaultQueryMeta");
      const listEl = document.getElementById("vaultRecordsList");
      const tabBtn = document.getElementById("vaultTabBtn");
      const snap = state.vaultSnapshot;

      nsEl.textContent = "ns: " + (snap ? snap.namespace : state.namespace);
      phaseEl.textContent = snap ? snap.phase : "Awaiting swarm launch";
      if (tabBtn) tabBtn.textContent = "Vault (" + (snap ? snap.activeCount : 0) + ")";

      if (state.vaultActionBanner) {
        actEl.className = "vault-query-meta show " + (state.vaultActionBanner.kind || "");
        actEl.textContent = state.vaultActionBanner.text;
      } else {
        actEl.className = "vault-query-meta";
        actEl.textContent = "";
      }

      const allRecords = snap && Array.isArray(snap.records) ? snap.records : [];
      const counts = { all: allRecords.length, rule: 0, account: 0, code: 0, breach: 0 };
      for (const r of allRecords) {
        if (counts[r.group] !== undefined) counts[r.group] += 1;
      }
      document.querySelectorAll(".vault-filter").forEach((btn) => {
        const key = btn.dataset.filter;
        btn.classList.toggle("active", !state.vaultQueryState && state.vaultFilter === key);
        const labels = { all: "All", rule: "Rules", account: "Accounts", code: "Code", breach: "Breaches" };
        btn.textContent = (labels[key] || key) + " (" + (counts[key] ?? 0) + ")";
      });

      const pendingHtml = renderPendingUndoCards();

      // Live Post-Run Query mode overrides snapshot listing until "All" is clicked
      if (state.vaultQueryState) {
        const qs = state.vaultQueryState;
        metaEl.className = "vault-query-meta show " + (qs.kind || "");
        metaEl.textContent = qs.banner;
        if (qs.loading) {
          listEl.innerHTML = pendingHtml + '<span class="muted">Querying live vault...</span>';
          return;
        }
        if (qs.error) {
          listEl.innerHTML = pendingHtml + '<span class="muted">' + esc(qs.error) + "</span>";
          return;
        }
        if (!qs.results || qs.results.length === 0) {
          listEl.innerHTML =
            pendingHtml +
            '<div class="vault-card st-restored"><div class="vault-card-top"><span>Live Vault Recall</span><span class="vault-badge b-ok">0 HITS</span></div><div class="vault-card-text">No matching records exist in the live vault for "' + esc(qs.query) + '".</div></div>';
          return;
        }
        listEl.innerHTML =
          pendingHtml +
          qs.results
            .map((h) => {
              const isExact = h.exactMatch !== false;
              return renderVaultCard({
                id: h.id,
                group: h.category === "code_symbol" ? "code" : h.category === "architecture_rule" ? "rule" : "account",
                status: h.status || "active",
                category: h.category || "memory",
                text: h.text,
                score: h.score,
                badge: h.badge || (isExact ? "DIRECT MATCH" : "SEMANTIC NEIGHBOR"),
              });
            })
            .join("");
        return;
      }

      metaEl.className = "vault-query-meta";
      metaEl.textContent = "";

      if (!snap) {
        listEl.innerHTML = '<span class="muted">Launch a swarm run to inspect live records stored in / ml Cloud Memory (or local SQLite), run live queries, or test Forget / Undo / Purge on individual rows.</span>';
        return;
      }

      const filtered = state.vaultFilter === "all" ? allRecords : allRecords.filter((r) => r.group === state.vaultFilter);
      if (!filtered.length && !pendingHtml) {
        listEl.innerHTML = '<span class="muted">No records in this category for phase "' + esc(snap.phase) + '".</span>';
        return;
      }
      listEl.innerHTML = pendingHtml + filtered.map(renderVaultCard).join("");
    }

    function findVaultRecordById(memoryId) {
      if (state.vaultSnapshot && Array.isArray(state.vaultSnapshot.records)) {
        const hit = state.vaultSnapshot.records.find((r) => r.id === memoryId);
        if (hit) return hit;
      }
      if (state.vaultQueryState && Array.isArray(state.vaultQueryState.results)) {
        const hit = state.vaultQueryState.results.find((r) => r.id === memoryId);
        if (hit) return hit;
      }
      return null;
    }

    async function runVaultAction(action, opts) {
      if (state.running) return;
      const targetNs = (state.vaultSnapshot && state.vaultSnapshot.namespace) || state.namespace;
      const targetMode = (state.vaultSnapshot && state.vaultSnapshot.mode) || state.mode;
      const keyOverride = document.getElementById("apiKey").value.trim();

      if (!state.vaultSnapshot && action !== "refresh") {
        state.vaultActionBanner = { kind: "err", text: "Launch a swarm run first to populate live vault records." };
        renderVault();
        return;
      }

      const recSnapshot = opts && opts.memoryId ? findVaultRecordById(opts.memoryId) : null;
      state.vaultBusyId = (opts && (opts.undoToken || opts.memoryId)) || "refresh";
      state.vaultConfirmPurgeId = null;
      renderVault();

      try {
        const headers = { "Content-Type": "application/json" };
        if (keyOverride) headers["X-SlashML-Api-Key"] = keyOverride;
        const resp = await fetch("/api/swarm/vault/action", {
          method: "POST",
          headers,
          body: JSON.stringify({
            mode: targetMode,
            namespace: targetNs,
            action,
            memoryId: opts ? opts.memoryId : undefined,
            undoToken: opts ? opts.undoToken : undefined,
          }),
        });
        const data = await resp.json().catch(() => ({ ok: false, error: "HTTP " + resp.status }));
        if (!resp.ok || !data.ok) {
          state.vaultActionBanner = { kind: "err", text: "Vault " + action + " failed: " + (data.error || "HTTP " + resp.status) };
          return;
        }

        // Preserve historical superseded/purged audit trail markers alongside fresh live server records
        const prevMarkers =
          state.vaultSnapshot && Array.isArray(state.vaultSnapshot.records)
            ? state.vaultSnapshot.records.filter((r) => r.status === "superseded" || r.status === "purged")
            : [];

        if (action === "forget") {
          if (targetMode === "slashml" && data.undoToken) {
            state.vaultPendingUndos.unshift({
              undoToken: data.undoToken,
              memoryId: opts.memoryId,
              text: recSnapshot ? recSnapshot.text : "(soft-forgotten record " + opts.memoryId + ")",
              category: recSnapshot ? recSnapshot.category : "memory",
              group: recSnapshot ? recSnapshot.group : "account",
              latencyMs: data.latencyMs,
            });
            state.vaultActionBanner = {
              kind: "",
              text: "Soft-forgot " + String(opts.memoryId).slice(0, 8) + " in " + data.latencyMs + " ms (undo_token issued). Click Undo Restore or Search to verify live removal.",
            };
            flashLayerBox("layerCore", "#3456ae", "rgba(52,86,174,0.10)");
            appendFeed({
              head: "VAULT SOFT-FORGET | " + String(opts.memoryId).slice(0, 8),
              right: data.latencyMs + " ms",
              body: "Removed from active / ml recall; reversible via undo_token=" + String(data.undoToken).slice(0, 16) + "...",
              cls: "broadcast",
              onClick: () => switchTab("vault"),
            });
          } else {
            state.vaultActionBanner = {
              kind: "err",
              text: data.warning || "Local SQLite DELETE removed row permanently (no undo_token).",
            };
            flashLayerBox("layerCore", "#9f3a3e", "rgba(159,58,62,0.10)");
          }
        } else if (action === "undo") {
          state.vaultPendingUndos = state.vaultPendingUndos.filter((u) => u.undoToken !== opts.undoToken);
          const restoredN = Array.isArray(data.restoredIds) ? data.restoredIds.length : 1;
          state.vaultActionBanner = {
            kind: "ok",
            text: "Restored " + restoredN + " record in " + data.latencyMs + " ms via undo_token (verified live in api.slashml.ai).",
          };
          flashLayerBox("layerCore", "#5c6c3b", "rgba(92,108,59,0.12)");
          appendFeed({
            head: "VAULT UNDO RESTORE",
            right: data.latencyMs + " ms",
            body: "Restored " + restoredN + " record live via undo_token.",
            cls: "ok",
            onClick: () => switchTab("vault"),
          });
        } else if (action === "purge") {
          state.vaultPendingUndos = state.vaultPendingUndos.filter((u) => u.memoryId !== opts.memoryId);
          if (data.auditId) {
            state.vaultPurgedMarkers.unshift({
              id: data.auditId,
              group: recSnapshot ? recSnapshot.group || "account" : "account",
              status: "purged",
              author: "vault-inspector",
              category: "gdpr_art17",
              text: "Permanently erased record " + String(opts.memoryId).slice(0, 10) + ": " + (recSnapshot ? recSnapshot.text.slice(0, 110) : ""),
              badge: "PURGED | " + String(data.auditId).slice(0, 14),
            });
            state.vaultActionBanner = {
              kind: "ok",
              text: "GDPR Art. 17 purged " + String(opts.memoryId).slice(0, 8) + " in " + data.latencyMs + " ms | audit_id=" + data.auditId,
            };
            flashLayerBox("layerGate", "#5c6c3b", "rgba(92,108,59,0.12)");
            appendFeed({
              head: "VAULT GDPR ART. 17 PURGE",
              right: data.latencyMs + " ms",
              body: "Irreversibly purged " + String(opts.memoryId).slice(0, 10) + " | audit_id=" + data.auditId,
              cls: "ok",
              onClick: () => switchTab("vault"),
            });
          } else {
            state.vaultActionBanner = {
              kind: "err",
              text: data.warning || "Deleted row with audit_id=null.",
            };
            flashLayerBox("layerCore", "#9f3a3e", "rgba(159,58,62,0.10)");
          }
        } else if (action === "refresh") {
          state.vaultActionBanner = {
            kind: "",
            text: "Synced live vault (" + data.activeCount + " active record" + (data.activeCount === 1 ? "" : "s") + ", " + data.latencyMs + " ms).",
          };
        }

        const merged = [...(data.records || [])];
        for (const m of [...state.vaultPurgedMarkers, ...prevMarkers]) {
          if (!merged.some((r) => r.id === m.id)) merged.push(m);
        }
        state.vaultSnapshot = {
          phase:
            action === "refresh"
              ? "Live Vault Synced"
              : action === "forget"
                ? "Live Vault (Post Soft-Forget)"
                : action === "undo"
                  ? "Live Vault (Post Undo Restore)"
                  : "Live Vault (Post GDPR Art. 17 Purge)",
          mode: targetMode,
          namespace: targetNs,
          tMs: state.elapsedMs,
          activeCount: data.activeCount,
          records: merged,
        };
        updateNodeVisuals();

        // If user had an active live query open, immediately re-query so hit count updates live!
        if (state.vaultQueryState && state.vaultQueryState.query && action !== "refresh") {
          await runVaultQuery(state.vaultQueryState.query);
        }
      } catch (err) {
        state.vaultActionBanner = {
          kind: "err",
          text: "Vault action error: " + (err instanceof Error ? err.message : String(err)),
        };
      } finally {
        state.vaultBusyId = null;
        renderVault();
      }
    }

    async function runVaultQuery(rawQuery) {
      const q = String(rawQuery ?? "").trim();
      document.getElementById("vaultQueryInput").value = q;
      const targetNs = (state.vaultSnapshot && state.vaultSnapshot.namespace) || state.namespace;
      const targetMode = (state.vaultSnapshot && state.vaultSnapshot.mode) || state.mode;
      const keyOverride = document.getElementById("apiKey").value.trim();

      if (!q) {
        state.vaultQueryState = null;
        renderVault();
        return;
      }
      if (!state.vaultSnapshot && !state.running) {
        state.vaultQueryState = {
          query: q,
          kind: "err",
          banner: "Launch a swarm run first so this namespace has seeded live records to query.",
          results: [],
        };
        renderVault();
        return;
      }

      state.vaultQueryState = {
        query: q,
        loading: true,
        banner: 'Querying live ' + (targetMode === "slashml" ? "/ ml Cloud Memory" : "Local SQLite") + ' for "' + q + '" (ns=' + targetNs + ')...',
        results: [],
      };
      renderVault();

      try {
        const headers = { "Content-Type": "application/json" };
        if (keyOverride) headers["X-SlashML-Api-Key"] = keyOverride;
        const resp = await fetch("/api/swarm/vault/query", {
          method: "POST",
          headers,
          body: JSON.stringify({ mode: targetMode, namespace: targetNs, query: q }),
        });
        const data = await resp.json().catch(() => ({ ok: false, error: "HTTP " + resp.status }));
        if (!resp.ok || !data.ok) {
          state.vaultQueryState = {
            query: q,
            kind: "err",
            banner: "Vault query failed: " + (data.error || "HTTP " + resp.status),
            error: data.error || "Query error",
            results: [],
          };
          renderVault();
          return;
        }
        const direct = data.exactMatchCount ?? data.count ?? 0;
        const total = data.count ?? 0;
        const isZeroDirect = direct === 0;
        const srcLabel = targetMode === "slashml" ? "api.slashml.ai" : "local SQLite";
        const banner = isZeroDirect
          ? 'Live ' + srcLabel + ' query "' + q + '" (' + data.latencyMs + ' ms): 0 direct matches' + (total > 0 ? ' (verified absent; ' + total + ' unrelated semantic neighbors below)' : ' (0 records returned)')
          : 'Live ' + srcLabel + ' query "' + q + '" (' + data.latencyMs + ' ms): ' + direct + ' direct match' + (direct === 1 ? "" : "es") + ' (' + total + ' total recalled)';
        state.vaultQueryState = {
          query: q,
          kind: isZeroDirect && q.toLowerCase().includes("acme") && targetMode === "slashml" ? "ok" : "",
          banner,
          results: data.results || [],
        };
        renderVault();
      } catch (err) {
        state.vaultQueryState = {
          query: q,
          kind: "err",
          banner: "Vault query error: " + (err instanceof Error ? err.message : String(err)),
          error: String(err),
          results: [],
        };
        renderVault();
      }
    }

    document.getElementById("vaultSearchBtn").addEventListener("click", () => {
      runVaultQuery(document.getElementById("vaultQueryInput").value);
    });
    document.getElementById("vaultQueryInput").addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        runVaultQuery(e.target.value);
      }
    });
    document.getElementById("vaultResetBtn").addEventListener("click", () => {
      document.getElementById("vaultQueryInput").value = "";
      state.vaultQueryState = null;
      renderVault();
    });
    document.getElementById("vaultRefreshBtn").addEventListener("click", () => {
      runVaultAction("refresh", {});
    });
    document.querySelectorAll(".vault-chip").forEach((chip) => {
      chip.addEventListener("click", () => runVaultQuery(chip.dataset.q || ""));
    });
    document.querySelectorAll(".vault-filter").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.vaultQueryState = null;
        state.vaultFilter = btn.dataset.filter || "all";
        renderVault();
      });
    });
    document.getElementById("vaultRecordsList").addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-vact]");
      if (!btn || btn.disabled) return;
      const act = btn.dataset.vact;
      const memId = btn.dataset.id || "";
      const tok = btn.dataset.token || "";
      if (act === "forget") {
        runVaultAction("forget", { memoryId: memId });
      } else if (act === "undo") {
        runVaultAction("undo", { memoryId: memId, undoToken: tok });
      } else if (act === "purge") {
        state.vaultConfirmPurgeId = memId;
        renderVault();
      } else if (act === "purge-cancel") {
        state.vaultConfirmPurgeId = null;
        renderVault();
      } else if (act === "purge-confirm") {
        runVaultAction("purge", { memoryId: memId });
      }
    });

    function renderInspector() {
      const st = state.agentMap[state.selectedAgent];
      if (!st) return;
      const a = st.spec;
      document.getElementById("inspMeta").innerHTML =
        "<strong>" + esc(a.label) + "</strong> (<code>" + esc(a.id) + "</code>)<br/>" +
        "Access: <strong>" + esc(a.accessMode) + "</strong> | Policy: <code>" + esc(a.redactPolicy) + "</code> | Status: <strong>" + esc(st.status) + "</strong><br/>" +
        esc(a.missionRole);

      const trRoot = document.getElementById("inspTraces");
      if (!st.traces.length) {
        trRoot.innerHTML = '<span class="muted">No tool calls recorded for this agent yet.</span>';
      } else {
        trRoot.innerHTML = st.traces
          .map(
            (tr) =>
              '<div class="feed-item ' + esc(tr.status) + '">' +
                '<div class="feed-top"><strong>' + esc(tr.tool) + "</strong><span>" + esc(tr.latencyMs) + " ms</span></div>" +
                '<div class="feed-body">' + esc(tr.preview) + "</div>" +
              "</div>",
          )
          .join("");
      }
      document.getElementById("inspOutput").textContent = st.output || "Waiting for LLM output...";
    }

    function renderSandboxAndScore(done) {
      const checksRoot = document.getElementById("checksList");
      checksRoot.innerHTML = (done.checks || [])
        .map(
          (c) =>
            '<div class="check-row ' + (c.pass ? "pass" : "fail") + '">' +
              '<div class="check-top"><span>' + esc(c.label) + "</span><span>" + (c.pass ? "PASS" : "FAIL") + "</span></div>" +
              '<div class="check-detail">' + esc(c.detail) + "</div>" +
            "</div>",
        )
        .join("");

      const sb = done.sandboxReport;
      const sbRoot = document.getElementById("sandboxBox");
      if (sb) {
        const casesHtml = (sb.cases || [])
          .map(
            (c) =>
              '<div class="check-row ' + (c.pass ? "pass" : "fail") + '">' +
                '<div class="check-top"><span>' + esc(c.name) + "</span><span>" + (c.pass ? "PASS" : "FAIL") + " (" + esc(c.durationMs) + " ms)</span></div>" +
                '<div class="check-detail">' + esc(c.detail) + "</div>" +
              "</div>",
          )
          .join("");
        const diffsHtml = (sb.diffs || [])
          .map(
            (d) =>
              '<details class="diff-box"><summary>Diff: ' + esc(d.path) + " (+" + esc(d.addedLines) + " / -" + esc(d.removedLines) + ' lines)</summary><pre class="diff-pre">' + esc(d.diff) + "</pre></details>",
          )
          .join("");
        sbRoot.innerHTML = casesHtml + diffsHtml;
      }

      if (done.auditReceipt) {
        state.lastReceipt = done.auditReceipt;
        dlBtn.style.display = "inline-block";
      }
    }

    async function launchSwarm() {
      if (state.running) return;
      const keyOverride = document.getElementById("apiKey").value.trim();
      if (!HAS_SERVER_KEY && !keyOverride && state.mode === "slashml") {
        settingsPop.classList.add("open");
        document.getElementById("apiKey").focus();
        return;
      }

      state.running = true;
      state.namespace = "swarm_" + Math.random().toString(36).slice(2, 8);
      document.getElementById("nsInput").value = state.namespace;
      resetAgentState();
      document.getElementById("vaultQueryInput").value = "";
      drawStaticTopology();
      updateNodeVisuals();
      renderGantt();
      renderInspector();
      renderVault();
      dlBtn.style.display = "none";

      document.getElementById("eventFeed").innerHTML = '<span class="muted">Launching 10 concurrent agents...</span>';
      document.getElementById("checksList").innerHTML = '<span class="muted">Waiting for all 10 agents + Sandbox CI...</span>';
      document.getElementById("sandboxBox").innerHTML = '<span class="muted">Waiting for Patch Billing + Patch Ledger edits...</span>';
      document.getElementById("kpiScore").textContent = "-- / 8";
      document.getElementById("kpiScore").className = "kpi-val";
      document.getElementById("kpiCiSub").textContent = "Sandbox CI running...";

      launchBtn.disabled = true;
      launchBtn.textContent = "10 Agents Running...";

      state.startedWall = performance.now();
      state.elapsedMs = 0;
      state.timerHandle = setInterval(() => {
        state.elapsedMs = Math.round(performance.now() - state.startedWall);
        updateKpis(null);
        updateNodeVisuals();
        renderGantt();
      }, 180);

      try {
        const headers = { "Content-Type": "application/json" };
        if (keyOverride) headers["X-SlashML-Api-Key"] = keyOverride;
        const resp = await fetch("/api/swarm/run", {
          method: "POST",
          headers,
          body: JSON.stringify({
            mode: state.mode,
            crisisPrompt: document.getElementById("crisisPrompt").value.trim(),
            namespace: state.namespace,
          }),
        });
        if (!resp.ok) {
          const err = await resp.json().catch(() => ({ error: "HTTP " + resp.status }));
          document.getElementById("liveStatus").textContent = "Error: " + (err.error || resp.status);
          return;
        }

        const reader = resp.body.getReader();
        const decoder = new TextDecoder();
        let buf = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buf += decoder.decode(value, { stream: true });
          const frames = buf.split("\\n\\n");
          buf = frames.pop() || "";

          for (const frame of frames) {
            const lines = frame.split("\\n");
            let ev = "message";
            let dataStr = "";
            for (const line of lines) {
              if (line.startsWith("event:")) ev = line.slice(6).trim();
              if (line.startsWith("data:")) dataStr += line.slice(5).trim();
            }
            if (!dataStr) continue;
            const p = JSON.parse(dataStr);

            if (ev === "status") {
              document.getElementById("liveStatus").textContent = p.message || "";
            } else if (ev === "agent_state") {
              const st = state.agentMap[p.agentId];
              if (st) {
                if (st.startMs === 0 && p.tMs !== undefined) st.startMs = p.tMs;
                st.status = p.status;
                st.activeTool = p.tool || "";
                st.toolCalls = p.toolCalls ?? st.toolCalls;
                st.totalTokens = p.totalTokens ?? st.totalTokens;
                if (p.wallMs) {
                  st.wallMs = p.wallMs;
                  st.endMs = p.tMs ?? st.startMs + p.wallMs;
                }
                updateNodeVisuals();
                renderGantt();
                if (p.agentId === state.selectedAgent) renderInspector();
              }
            } else if (ev === "packet") {
              spawnPacket(p);
              if (p.kind === "block_403") state.rbacBlocks += 1;
              if (p.kind === "block_pretool") state.preToolBlocks += 1;
              if (p.kind === "broadcast" || p.kind === "block_403" || p.kind === "block_pretool" || p.kind === "poison" || p.kind === "leak") {
                appendFeed({
                  head: (p.kind === "broadcast" ? "SWARM BROADCAST" : p.kind.toUpperCase()) + " | " + p.from,
                  right: p.latencyMs + " ms",
                  body: p.label,
                  cls: p.kind === "broadcast" ? "broadcast" : p.kind.startsWith("block") ? "blocked" : "warn",
                  agentId: LAYOUT[p.from] ? p.from : null,
                });
              }
              updateNodeVisuals();
            } else if (ev === "agent_trace") {
              const st = state.agentMap[p.agentId];
              if (st) {
                st.traces.push(p);
                st.toolCalls = p.toolCalls ?? st.traces.length;
                st.totalTokens = p.totalTokens ?? st.totalTokens;
                if (p.agentId === state.selectedAgent) renderInspector();
              }
              appendFeed({
                head: (p.shortName || p.agentId) + " -> " + p.tool,
                right: p.latencyMs + " ms",
                body: p.preview,
                cls: p.status,
                agentId: p.agentId,
              });
              renderGantt();
            } else if (ev === "agent_output") {
              const st = state.agentMap[p.agentId];
              if (st) {
                st.output = p.output || "";
                if (p.agentId === state.selectedAgent) renderInspector();
              }
            } else if (ev === "vault_snapshot") {
              state.vaultSnapshot = p;
              state.vaultQueryState = null;
              renderVault();
              updateNodeVisuals();
              appendFeed({
                head: "VAULT SNAPSHOT | " + (p.phase || "updated"),
                right: (p.activeCount ?? 0) + " active",
                body: "Click to inspect live vault records (" + (p.records ? p.records.length : 0) + " total entries in " + (p.namespace || state.namespace) + ").",
                cls: "broadcast",
                onClick: () => {
                  switchTab("vault");
                  renderVault();
                },
              });
            } else if (ev === "sandbox_report") {
              appendFeed({
                head: "REAL SANDBOX CI EXECUTED",
                right: p.report.passed + "/" + p.report.total + " PASS",
                body: "Compiled TypeScript patches and ran 4 PgBouncer / idempotency / burst runtime tests.",
                cls: p.report.passed === p.report.total ? "ok" : "warn",
              });
            } else if (ev === "done") {
              state.elapsedMs = p.wallMs || state.elapsedMs;
              if (p.finalVault) {
                state.vaultSnapshot = p.finalVault;
                state.vaultQueryState = null;
                renderVault();
              }
              document.getElementById("liveStatus").textContent =
                "Swarm complete: 10 parallel agents finished in " + (p.wallMs / 1000).toFixed(1) + "s (" + p.parallelSpeedup + "x speedup).";
              updateKpis(p);
              updateNodeVisuals();
              renderSandboxAndScore(p);
              renderGantt();
              renderInspector();
              switchTab("score");
            } else if (ev === "error") {
              document.getElementById("liveStatus").textContent = "Error: " + (p.error || "failed");
            }
          }
        }
      } finally {
        clearInterval(state.timerHandle);
        state.running = false;
        launchBtn.disabled = false;
        setMode(state.mode);
        renderVault();
      }
    }

    launchBtn.addEventListener("click", launchSwarm);

    resetAgentState();
    drawStaticTopology();
    updateNodeVisuals();
    renderGantt();
    renderInspector();
    renderVault();
    requestAnimationFrame(animateFrame);
  </script>
</body>
</html>`;
}
