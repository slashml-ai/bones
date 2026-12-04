import type { DomainManifest, DomainUiConfig } from "./types.js";

function escapeHtml(raw: string): string {
  return raw
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export interface WorkspaceRenderMeta {
  hasLlmApiKey?: boolean;
  llmModel?: string;
  repoFileCount?: number;
  basePath?: string;
}

function resolveUiConfig(manifest: DomainManifest): DomainUiConfig {
  if (manifest.ui) return manifest.ui;
  return {
    theme: "dark",
    deskLabel: "Agent Workbench",
    iconKind: "terminal",
    problemHeadline: manifest.tagline,
    problemPillars: [
      {
        num: "01",
        title: "Storage-layer least privilege",
        detail: "Enforces read_only and read_write agent boundaries at the memory API (HTTP 403).",
      },
      {
        num: "02",
        title: "Live policy & PreToolUse gates",
        detail: "Evaluates mutations against shared team guardrails before writes persist.",
      },
      {
        num: "03",
        title: "Auditable lifecycle controls",
        detail: "Supports atomic superseding, reversible undo tokens, and verifiable erasure receipts.",
      },
    ],
    baselinePaneTitleSuffix: "Local SQLite Baseline",
    baselinePaneSub: "Single-machine local store with no shared cloud memory bus",
    governedPaneTitleSuffix: "/ ml Cloud Memory",
    governedPaneSub: "Shared cloud memory with RBAC, redaction, PreToolUse, and lifecycle controls",
    fairNoteDetail: "Identical model and local tools across both panes; only the memory boundary differs.",
    hasRepoBrowser: Boolean(manifest.repoRoot),
    hasSandboxCi: Boolean(manifest.repoRoot),
    stages: [
      { num: 1, title: "1. Discovery", role: manifest.roles[0]?.label ?? "Agent 1" },
      { num: 2, title: "2. Execution", role: manifest.roles[1]?.label ?? "Agent 2" },
      { num: 3, title: "3. Verification", role: manifest.roles[2]?.label ?? "Agent 3" },
      { num: 4, title: "4. Persistence", role: manifest.roles[1]?.label ?? "Agent 2" },
      { num: 5, title: "5. Cross-Session", role: manifest.roles[3]?.label ?? "Agent 4" },
    ],
    starterChips: manifest.scenarios.slice(0, 3).map((s) => ({ label: s.label, prompt: s.input })),
    missionLabel: "1. 5-Stage Crew Mission",
    missionHint: "Run the end-to-end 4-role, 5-stage autonomous mission side by side.",
    missionPrompt: manifest.scenarios[0]?.input ?? "Run end-to-end workflow.",
    sandboxHint: "Send a custom task to compare local baseline vs. governed cloud memory live.",
  };
}

/**
 * Render the shared Bones live dual-agent workbench for any DomainManifest.
 * Completely domain-agnostic: theme, stages, starter tasks, and optional account/repo drawers
 * come exclusively from `manifest.ui`.
 */
export function renderBonesWorkspaceHtml(
  manifest: DomainManifest,
  hasServerApiKey: boolean,
  meta: WorkspaceRenderMeta = {},
): string {
  const ui = resolveUiConfig(manifest);
  const theme = ui.theme === "light" ? "light" : "dark";
  const basePath = (meta.basePath || "").replace(/\/+$/, "");
  const isGateway = basePath.length > 0;
  const peerHref = isGateway
    ? ui.peerGatewayPath || "/"
    : ui.peerStandaloneUrl || "/";
  const swarmHref = isGateway ? "/" : "http://localhost:4013";
  const llmModel = meta.llmModel || "gpt-6.2-sol";
  const hasLlmApiKey = meta.hasLlmApiKey ?? Boolean(process.env.AZURE_OPENAI_API_KEY || process.env.OPENAI_API_KEY);
  const repoFileCount = meta.repoFileCount ?? 0;

  // Strip non-serializable function hooks before embedding manifest JSON in client HTML
  const serializableManifest = {
    ...manifest,
    missionRunner: undefined,
    ui,
  };
  const manifestJson = JSON.stringify(serializableManifest).replaceAll("<", "\\u003c");
  const basePathJson = JSON.stringify(basePath);

  return `<!doctype html>
<html lang="en" data-theme="${theme}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(manifest.name)} | Bones + / ml</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@500;600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet" />
  <style>
    :root {
      --font-display: "Bricolage Grotesque", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      --font-sans: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      --font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      --radius-sm: 6px;
      --radius-md: 8px;
      --radius-lg: 10px;
    }

    html[data-theme="dark"] {
      --bg: #121316;
      --surface: #181a1f;
      --surface-2: #20232a;
      --inset: #14161a;
      --border: #2a2e38;
      --border-strong: #3b414f;
      --ink: #f0f1f3;
      --ink-2: #a8afbd;
      --ink-3: #8b93a3;
      --cta-bg: #4d6fc2;
      --cta-ink: #ffffff;
      --cta-hover: #3456ae;
      --ok: #8fa666;
      --ok-soft: rgba(122, 139, 86, 0.14);
      --ok-border: rgba(143, 166, 102, 0.30);
      --warn: #c99535;
      --warn-soft: rgba(201, 149, 53, 0.12);
      --warn-border: rgba(201, 149, 53, 0.28);
      --err: #c95b60;
      --err-soft: rgba(159, 58, 62, 0.15);
      --err-border: rgba(201, 91, 96, 0.32);
      --shadow: none;
      --popover-shadow: 0 12px 32px rgba(0, 0, 0, 0.50);
    }

    html[data-theme="light"] {
      --bg: #f8f8f6;
      --surface: #ffffff;
      --surface-2: #f2f2ee;
      --inset: #f6f6f2;
      --border: #dcdcd6;
      --border-strong: #b9b9b0;
      --ink: #111827;
      --ink-2: #374151;
      --ink-3: #5b6472;
      --cta-bg: #3456ae;
      --cta-ink: #ffffff;
      --cta-hover: #26428b;
      --ok: #5c6c3b;
      --ok-soft: rgba(92, 108, 59, 0.09);
      --ok-border: rgba(92, 108, 59, 0.26);
      --warn: #8a5a19;
      --warn-soft: rgba(138, 90, 25, 0.09);
      --warn-border: rgba(138, 90, 25, 0.26);
      --err: #9f3a3e;
      --err-soft: rgba(159, 58, 62, 0.08);
      --err-border: rgba(159, 58, 62, 0.26);
      --shadow: none;
      --popover-shadow: 0 12px 30px rgba(17, 24, 39, 0.10);
    }

    * { box-sizing: border-box; }
    button:focus-visible, a:focus-visible, input:focus-visible, select:focus-visible, textarea:focus-visible, summary:focus-visible {
      outline: 2px solid var(--ok);
      outline-offset: 2px;
    }
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after {
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.01ms !important;
        scroll-behavior: auto !important;
      }
    }
    html, body { min-height: 100%; }
    body {
      margin: 0;
      font-family: var(--font-sans);
      background: var(--bg);
      color: var(--ink);
      -webkit-font-smoothing: antialiased;
      font-size: 13.5px;
      line-height: 1.48;
      font-variant-numeric: tabular-nums;
    }

    /* Top Header */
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
    .topbar-left { display: flex; align-items: center; gap: 10px; min-width: 0; }
    .app-mark {
      width: 22px;
      height: 22px;
      border-radius: 6px;
      border: 1px solid var(--border-strong);
      background: var(--surface-2);
      display: grid;
      place-items: center;
      color: var(--ink);
      flex-shrink: 0;
    }
    .app-title { font-family: var(--font-display); font-size: 15px; font-weight: 700; letter-spacing: -0.02em; white-space: nowrap; }
    .desk-tag {
      font-size: 11.5px;
      color: var(--ink-2);
      padding: 2px 8px;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: var(--surface-2);
      white-space: nowrap;
    }
    .core-note { font-family: var(--font-mono); font-size: 11px; color: var(--ink-3); white-space: nowrap; }
    @media (max-width: 860px) { .core-note { display: none; } }

    .topbar-right { display: flex; align-items: center; gap: 8px; position: relative; }
    .sister-link {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-size: 12px;
      font-weight: 500;
      color: var(--ink-2);
      text-decoration: none;
      padding: 5px 10px;
      border-radius: var(--radius-sm);
      border: 1px solid var(--border);
      transition: border-color 0.15s, color 0.15s;
      white-space: nowrap;
    }
    .sister-link:hover { border-color: var(--border-strong); color: var(--ink); }

    .status-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-family: var(--font-mono);
      font-size: 11px;
      color: var(--ink-2);
      background: var(--surface-2);
      border: 1px solid var(--border);
      border-radius: 999px;
      padding: 4px 10px;
      cursor: pointer;
    }
    .status-pill:hover { border-color: var(--border-strong); color: var(--ink); }
    .dot { width: 7px; height: 7px; border-radius: 50%; background: var(--ok); flex-shrink: 0; }
    .dot.warn { background: var(--warn); }

    .settings-popover {
      position: absolute;
      top: 40px;
      right: 0;
      width: 340px;
      background: var(--surface);
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-md);
      box-shadow: var(--popover-shadow);
      padding: 14px;
      display: none;
      z-index: 40;
    }
    .settings-popover.open { display: block; }
    .pop-title {
      font-size: 11.5px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--ink-2);
      margin: 0 0 10px 0;
    }
    .field { margin-bottom: 10px; }
    .field label { display: block; font-size: 11px; color: var(--ink-2); margin-bottom: 4px; }
    .field input, .field select, .field textarea {
      width: 100%;
      font-family: var(--font-mono);
      font-size: 11.5px;
      color: var(--ink);
      background: var(--inset);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      padding: 6px 8px;
      outline: none;
    }
    .pop-note { font-size: 11px; color: var(--ink-3); margin: 6px 0 0 0; }
    .pop-note a { color: var(--ink-2); }

    /* Main Layout */
    .shell {
      max-width: 1280px;
      margin: 0 auto;
      padding: 18px 22px 36px 22px;
    }

    /* Opening Brief Card */
    .brief-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow);
      overflow: hidden;
      margin-bottom: 14px;
    }
    .brief-top {
      padding: 16px 18px 13px 18px;
      border-bottom: 1px solid var(--border);
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 14px;
      flex-wrap: wrap;
    }
    .brief-kicker {
      font-family: var(--font-mono);
      font-size: 10.5px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--ink-3);
      margin-bottom: 5px;
    }
    .brief-card h1 {
      margin: 0;
      font-family: var(--font-display);
      font-size: 20px;
      font-weight: 600;
      letter-spacing: -0.02em;
      line-height: 1.26;
      color: var(--ink);
      max-width: 65ch;
    }
    .pillar-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      border-bottom: 1px solid var(--border);
      background: var(--inset);
    }
    @media (max-width: 820px) { .pillar-grid { grid-template-columns: 1fr; } }
    .pillar {
      padding: 10px 16px;
      border-right: 1px solid var(--border);
    }
    .pillar:last-child { border-right: none; }
    @media (max-width: 820px) {
      .pillar { border-right: none; border-bottom: 1px solid var(--border); }
      .pillar:last-child { border-bottom: none; }
    }
    .pillar-head { display: flex; align-items: center; gap: 7px; margin-bottom: 3px; }
    .pillar-num {
      font-family: var(--font-mono);
      font-size: 10.5px;
      font-weight: 600;
      color: var(--ink-3);
      padding: 1px 5px;
      border-radius: 4px;
      border: 1px solid var(--border);
      background: var(--surface);
    }
    .pillar-title { font-size: 12.5px; font-weight: 650; color: var(--ink); }
    .pillar-detail { margin: 0; font-size: 12px; color: var(--ink-2); line-height: 1.4; }

    /* Scenario Selector + Live Prompt + Run CTA */
    .launch-bar {
      padding: 12px 18px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      background: var(--surface);
    }
    .launch-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
    }
    .scenario-tabs {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }
    .scen-tab {
      font-family: var(--font-sans);
      font-size: 12.5px;
      font-weight: 500;
      padding: 6px 11px;
      border-radius: var(--radius-sm);
      border: 1px solid var(--border);
      background: var(--surface-2);
      color: var(--ink-2);
      cursor: pointer;
      transition: border-color 0.12s, color 0.12s, background 0.12s;
    }
    .scen-tab:hover { color: var(--ink); border-color: var(--border-strong); }
    .scen-tab.active {
      background: var(--cta-bg);
      color: var(--cta-ink);
      border-color: var(--cta-bg);
      font-weight: 600;
    }
    .prompt-row {
      display: flex;
      gap: 10px;
      align-items: stretch;
    }
    @media (max-width: 720px) { .prompt-row { flex-direction: column; } }
    .prompt-input {
      flex: 1;
      font-family: var(--font-sans);
      font-size: 13px;
      color: var(--ink);
      background: var(--inset);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      padding: 8px 11px;
      outline: none;
      resize: vertical;
      min-height: 44px;
    }
    .prompt-input:focus { border-color: var(--border-strong); }

    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
      font-family: var(--font-sans);
      font-size: 13px;
      font-weight: 500;
      padding: 8px 16px;
      border-radius: var(--radius-sm);
      border: 1px solid var(--border);
      background: var(--surface-2);
      color: var(--ink);
      cursor: pointer;
      transition: opacity 0.15s, background 0.15s, border-color 0.15s;
      white-space: nowrap;
    }
    .btn:hover:not(:disabled) { border-color: var(--border-strong); }
    .btn:disabled { opacity: 0.45; cursor: not-allowed; }
    .btn-primary {
      background: var(--cta-bg);
      color: var(--cta-ink);
      border-color: var(--cta-bg);
      font-weight: 600;
    }
    .btn-primary:hover:not(:disabled) { background: var(--cta-hover); border-color: var(--cta-hover); }
    .btn-xs { font-size: 11.5px; padding: 5px 10px; }

    /* Optional Account Status Strip */
    .account-strip {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 10px;
      margin-bottom: 14px;
    }
    @media (max-width: 860px) { .account-strip { grid-template-columns: 1fr; } }
    .acct-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      padding: 10px 13px;
      box-shadow: var(--shadow);
    }
    .acct-card.updated { border-color: var(--ok-border); }
    .acct-card.erased { background: var(--inset); border-style: dashed; border-color: var(--ok-border); }
    .acct-head { display: flex; align-items: center; justify-content: space-between; gap: 6px; margin-bottom: 5px; }
    .acct-name { font-size: 13px; font-weight: 600; }
    .acct-tier {
      font-family: var(--font-mono);
      font-size: 10px;
      color: var(--ink-2);
      padding: 1px 6px;
      border-radius: 4px;
      background: var(--surface-2);
      border: 1px solid var(--border);
    }
    .acct-tier.ok { color: var(--ok); background: var(--ok-soft); border-color: var(--ok-border); }
    .acct-meta { font-size: 11.5px; color: var(--ink-2); line-height: 1.4; }
    .strike { text-decoration: line-through; color: var(--ink-3); margin-right: 4px; }
    .v-new { color: var(--ok); font-weight: 600; }

    /* Optional Repository Browser Drawer */
    .repo-drawer {
      margin-bottom: 14px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      overflow: hidden;
      display: none;
    }
    .repo-drawer.open { display: block; }
    .repo-grid {
      display: grid;
      grid-template-columns: 270px minmax(0, 1fr);
      min-height: 260px;
      max-height: 360px;
    }
    @media (max-width: 780px) { .repo-grid { grid-template-columns: 1fr; } }
    .repo-tree {
      border-right: 1px solid var(--border);
      background: var(--inset);
      overflow-y: auto;
      padding: 8px;
    }
    .repo-file-btn {
      display: block;
      width: 100%;
      text-align: left;
      background: transparent;
      border: none;
      border-radius: 5px;
      padding: 5px 8px;
      font-family: var(--font-mono);
      font-size: 11px;
      color: var(--ink-2);
      cursor: pointer;
    }
    .repo-file-btn:hover, .repo-file-btn.active { background: var(--surface-2); color: var(--ink); }
    .repo-viewer {
      margin: 0;
      padding: 12px 14px;
      background: var(--surface);
      font-family: var(--font-mono);
      font-size: 11.5px;
      line-height: 1.45;
      color: var(--ink);
      overflow: auto;
      white-space: pre;
    }

    /* Live Dual-Agent Arena */
    .arena-status {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 8px 16px;
      background: var(--inset);
      border-bottom: 1px solid var(--border);
      font-family: var(--font-mono);
      font-size: 11.5px;
      color: var(--ink-2);
    }
    .arena-frame {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow);
      overflow: hidden;
    }
    .dual-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
    }
    @media (max-width: 920px) { .dual-grid { grid-template-columns: 1fr; } }

    .agent-pane {
      display: flex;
      flex-direction: column;
      min-width: 0;
    }
    .agent-pane.left {
      border-right: 1px solid var(--border);
      background: var(--inset);
    }
    @media (max-width: 920px) {
      .agent-pane.left { border-right: none; border-bottom: 1px solid var(--border); }
    }
    .agent-pane.right { background: var(--surface); }

    .pane-head {
      padding: 12px 16px;
      border-bottom: 1px solid var(--border);
      background: var(--surface-2);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
    }
    .pane-title { font-size: 13.5px; font-weight: 650; color: var(--ink); }
    .pane-sub { font-size: 11.5px; color: var(--ink-3); }
    .pane-metrics {
      display: flex;
      gap: 8px;
      font-family: var(--font-mono);
      font-size: 11px;
      color: var(--ink-2);
    }
    .m-chip {
      padding: 2px 7px;
      border-radius: 4px;
      border: 1px solid var(--border);
      background: var(--surface);
    }
    .m-chip strong { color: var(--ink); }

    .pane-section {
      padding: 12px 16px;
      border-bottom: 1px solid var(--border);
    }
    .pane-section:last-child { border-bottom: none; }
    .sec-kicker {
      font-family: var(--font-mono);
      font-size: 10px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--ink-3);
      margin-bottom: 8px;
    }

    /* Live Streaming Tool Trace */
    .trace-list {
      display: flex;
      flex-direction: column;
      gap: 5px;
      max-height: 310px;
      overflow-y: auto;
    }
    .trace-item {
      border: 1px solid var(--border);
      border-left: 3px solid var(--border-strong);
      border-radius: 5px;
      background: var(--surface);
      padding: 6px 9px;
      font-family: var(--font-mono);
      font-size: 11px;
    }
    .trace-item.ok { border-left-color: var(--ok); }
    .trace-item.warn { border-left-color: var(--warn); }
    .trace-item.blocked { border-left-color: var(--ok); background: var(--ok-soft); }
    .trace-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; color: var(--ink); flex-wrap: wrap; }
    .trace-left { display: inline-flex; align-items: center; gap: 6px; flex-wrap: wrap; }
    .trace-badge {
      font-size: 9.5px;
      font-weight: 600;
      padding: 1px 5px;
      border-radius: 4px;
      border: 1px solid var(--border);
      background: var(--surface-2);
      color: var(--ink-2);
      white-space: nowrap;
    }
    .trace-res { color: var(--ink-2); margin-top: 2px; word-break: break-word; }

    /* 5-Stage Crew Pipeline Stepper */
    .stage-stepper {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 6px;
      padding: 10px 14px;
      border-bottom: 1px solid var(--border);
      background: var(--surface-2);
    }
    @media (max-width: 960px) { .stage-stepper { grid-template-columns: repeat(2, 1fr); } }
    @media (max-width: 560px) { .stage-stepper { grid-template-columns: 1fr; } }
    .stage-stepper.hidden { display: none; }
    .stage-pill {
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      background: var(--surface);
      padding: 7px 9px;
      display: flex;
      flex-direction: column;
      gap: 2px;
      transition: border-color 0.15s, background 0.15s;
    }
    .stage-pill.active {
      border-color: var(--warn-border);
      background: var(--warn-soft);
    }
    .stage-pill.done {
      border-color: var(--ok-border);
      background: var(--ok-soft);
    }
    .stage-pill-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      font-size: 11.5px;
      font-weight: 650;
      color: var(--ink);
    }
    .stage-pill-state {
      font-family: var(--font-mono);
      font-size: 9.5px;
      text-transform: uppercase;
      color: var(--ink-3);
    }
    .stage-pill.active .stage-pill-state { color: var(--warn); }
    .stage-pill.done .stage-pill-state { color: var(--ok); }
    .stage-pill-role {
      font-family: var(--font-mono);
      font-size: 10px;
      color: var(--ink-2);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    /* Interactive Sandbox Starter Chips */
    .starter-chips {
      display: none;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }
    .starter-chips.visible { display: flex; }
    .starter-label {
      font-family: var(--font-mono);
      font-size: 10.5px;
      color: var(--ink-3);
      text-transform: uppercase;
    }
    .starter-chip {
      font-family: var(--font-sans);
      font-size: 11.5px;
      color: var(--ink-2);
      background: var(--inset);
      border: 1px solid var(--border);
      border-radius: 999px;
      padding: 3px 10px;
      cursor: pointer;
    }
    .starter-chip:hover { color: var(--ink); border-color: var(--border-strong); background: var(--surface-2); }

    /* Live Real Sandbox CI Tests & Unified Diffs */
    .sandbox-list { display: flex; flex-direction: column; gap: 8px; }
    .sandbox-suite {
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      background: var(--surface);
      overflow: hidden;
    }
    .sb-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 6px 10px;
      background: var(--surface-2);
      border-bottom: 1px solid var(--border);
      font-family: var(--font-mono);
      font-size: 11px;
    }
    .sb-badge {
      padding: 1px 6px;
      border-radius: 4px;
      font-weight: 600;
      border: 1px solid var(--border);
    }
    .sb-badge.pass { color: var(--ok); background: var(--ok-soft); border-color: var(--ok-border); }
    .sb-badge.fail { color: var(--err); background: var(--err-soft); border-color: var(--err-border); }
    .sb-cases { padding: 6px 8px; display: flex; flex-direction: column; gap: 4px; }
    .sb-case {
      border: 1px solid var(--border);
      border-radius: 4px;
      padding: 5px 8px;
      font-size: 11.5px;
      background: var(--inset);
    }
    .sb-case.pass { border-color: var(--ok-border); background: var(--ok-soft); }
    .sb-case.fail { border-color: var(--err-border); background: var(--err-soft); }
    .sb-case-top { display: flex; justify-content: space-between; gap: 8px; font-weight: 600; font-family: var(--font-mono); font-size: 11px; }
    .sb-case.pass .sb-case-top { color: var(--ok); }
    .sb-case.fail .sb-case-top { color: var(--err); }
    .sb-case-detail { font-size: 11px; color: var(--ink); margin-top: 2px; word-break: break-word; }
    .sb-diff-details {
      border-top: 1px solid var(--border);
      padding: 6px 10px;
      background: var(--inset);
    }
    .sb-diff-details summary {
      cursor: pointer;
      font-family: var(--font-mono);
      font-size: 11px;
      color: var(--ink-2);
      user-select: none;
    }
    .sb-diff-details summary:hover { color: var(--ink); }
    .sb-diff-pre {
      margin: 6px 0 0 0;
      padding: 8px;
      border-radius: 4px;
      border: 1px solid var(--border);
      background: var(--surface);
      font-family: var(--font-mono);
      font-size: 10.5px;
      line-height: 1.4;
      color: var(--ink);
      overflow-x: auto;
      max-height: 220px;
      white-space: pre;
    }

    /* Optional Inline Redaction Proof Card */
    .redact-card {
      margin-bottom: 14px;
      background: var(--surface);
      border: 1px solid var(--ok-border);
      border-radius: var(--radius-md);
      padding: 10px 14px;
      display: none;
    }
    .redact-card.open { display: block; }
    .redact-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      margin-top: 6px;
    }
    @media (max-width: 780px) { .redact-grid { grid-template-columns: 1fr; } }
    .redact-box {
      padding: 8px 10px;
      border-radius: var(--radius-sm);
      border: 1px solid var(--border);
      background: var(--inset);
      font-family: var(--font-mono);
      font-size: 11px;
      color: var(--ink);
      word-break: break-word;
    }
    .redact-box.bad { border-color: var(--err-border); background: var(--err-soft); }
    .redact-box.good { border-color: var(--ok-border); background: var(--ok-soft); }

    /* Objective Checks */
    .check-list { display: flex; flex-direction: column; gap: 6px; }
    .check-row {
      border: 1px solid var(--border);
      border-radius: 6px;
      padding: 8px 10px;
      background: var(--surface);
      font-size: 12px;
    }
    .check-row.pass { border-color: var(--ok-border); background: var(--ok-soft); }
    .check-row.fail { border-color: var(--err-border); background: var(--err-soft); }
    .check-head { display: flex; justify-content: space-between; gap: 8px; font-weight: 600; }
    .check-row.pass .check-head { color: var(--ok); }
    .check-row.fail .check-head { color: var(--err); }
    .check-detail { font-size: 11.5px; color: var(--ink); margin-top: 2px; }

    /* Unscripted Real LLM Output */
    .llm-output {
      font-size: 12.5px;
      color: var(--ink);
      line-height: 1.5;
      white-space: pre-wrap;
      word-break: break-word;
      max-height: 360px;
      overflow-y: auto;
    }
    pre.code-out {
      margin: 8px 0 0 0;
      padding: 10px 12px;
      border-radius: var(--radius-sm);
      border: 1px solid var(--border);
      background: var(--inset);
      font-family: var(--font-mono);
      font-size: 11px;
      line-height: 1.45;
      color: var(--ink);
      overflow-x: auto;
      max-height: 300px;
    }

    /* Bottom-Line Summary + Proof Drawer */
    .summary-card {
      margin-top: 14px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow);
      overflow: hidden;
    }
    .summary-bar {
      padding: 11px 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      background: var(--surface-2);
    }
    .summary-title { font-size: 12px; font-weight: 650; text-transform: uppercase; letter-spacing: 0.04em; color: var(--ink-2); }
    .summary-verdict {
      padding: 12px 16px;
      font-size: 13px;
      color: var(--ink);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }

    .drawer {
      margin-top: 10px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      overflow: hidden;
      display: none;
    }
    .drawer.open { display: block; }
    .drawer-tabs {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 14px;
      border-bottom: 1px solid var(--border);
      background: var(--surface-2);
      gap: 10px;
      flex-wrap: wrap;
    }
    .tab-group { display: flex; gap: 4px; }
    .drawer-tab {
      background: transparent;
      border: none;
      border-bottom: 2px solid transparent;
      padding: 10px 10px;
      font-family: var(--font-sans);
      font-size: 12px;
      font-weight: 500;
      color: var(--ink-2);
      cursor: pointer;
    }
    .drawer-tab.active { color: var(--ink); border-bottom-color: var(--ink); }
    .drawer-panel { padding: 14px; display: none; }
    .drawer-panel.active { display: block; }
    .proof-grid { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr); gap: 12px; }
    @media (max-width: 860px) { .proof-grid { grid-template-columns: 1fr; } }
    pre.raw-json {
      margin: 0;
      padding: 10px;
      border-radius: var(--radius-sm);
      background: var(--inset);
      border: 1px solid var(--border);
      font-family: var(--font-mono);
      font-size: 11px;
      line-height: 1.45;
      color: var(--ink);
      max-height: 300px;
      overflow: auto;
      white-space: pre-wrap;
    }
    .event-list { max-height: 300px; overflow: auto; display: flex; flex-direction: column; gap: 6px; }
    .evt {
      border: 1px solid var(--border);
      border-left: 3px solid var(--ok);
      background: var(--inset);
      border-radius: var(--radius-sm);
      padding: 7px 9px;
      font-family: var(--font-mono);
      font-size: 11px;
    }
    .evt.err { border-left-color: var(--err); }
    .evt-meta { color: var(--ink-3); font-size: 10.5px; margin-top: 2px; }
    .fair-note { font-size: 11px; color: var(--ink-3); margin-top: 8px; text-align: right; }
    .idle-muted { color: var(--ink-3); font-size: 12px; }
  </style>
</head>
<body>
  <header class="topbar">
    <div class="topbar-left">
      <div class="app-mark" aria-hidden="true">
        ${
          ui.iconKind === "shield"
            ? `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`
            : `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>`
        }
      </div>
      <span class="app-title">${escapeHtml(manifest.name)}</span>
      <span class="desk-tag">${escapeHtml(ui.deskLabel)}</span>
      <span class="core-note">bones-core | domain-agnostic</span>
    </div>

    <div class="topbar-right">
      <a class="sister-link" href="${escapeHtml(swarmHref)}">
        <span>10-Agent Swarm</span>
      </a>
      ${
        ui.peerLabel
          ? `<a class="sister-link" href="${escapeHtml(peerHref)}">
               <span>Open ${escapeHtml(ui.peerLabel)}</span>
               <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
             </a>`
          : ""
      }

      <button class="status-pill" id="settingsBtn" type="button" title="Live model and / ml settings">
        <span class="dot${hasServerApiKey && hasLlmApiKey ? "" : " warn"}" id="statusDot"></span>
        <span id="statusText">${escapeHtml(llmModel)} + api.slashml.ai</span>
      </button>

      <div class="settings-popover${hasServerApiKey ? "" : " open"}" id="settingsPopover">
        <div class="pop-title">Live Runtime Stack</div>
        <div class="field">
          <label for="apiKey">SLASHML_API_KEY ${hasServerApiKey ? "(server default loaded)" : "(required)"}</label>
          <input id="apiKey" type="password" placeholder="${hasServerApiKey ? "Using server key (or paste override)" : "Paste key from app.slashml.ai"}" />
        </div>
        <div class="field">
          <label for="namespace">Isolated Demo Namespace</label>
          <input id="namespace" type="text" value="" />
        </div>
        <p class="pop-note">Live LLM: <code>${escapeHtml(llmModel)}</code> (${hasLlmApiKey ? "server key loaded" : "set AZURE_OPENAI_API_KEY"}). Free memory keys at <a href="https://app.slashml.ai" target="_blank" rel="noreferrer">app.slashml.ai</a>.</p>
      </div>
    </div>
  </header>

  <main class="shell">
    <section class="brief-card" aria-label="Problem statement and live dual-agent launcher">
      <div class="brief-top">
        <div>
          <div class="brief-kicker">Scaling Autonomous Crews | From Single-Machine Memory to Verified Fleet Governance</div>
          <h1>${escapeHtml(ui.problemHeadline)}</h1>
        </div>
        ${
          ui.hasRepoBrowser
            ? `<button class="btn btn-xs" id="repoToggleBtn" type="button">Browse ${repoFileCount} Real Repo Files</button>`
            : ""
        }
      </div>

      <div class="pillar-grid">
        ${ui.problemPillars
          .map(
            (p) =>
              `<div class="pillar"><div class="pillar-head"><span class="pillar-num">${escapeHtml(p.num)}</span><span class="pillar-title">${escapeHtml(p.title)}</span></div><p class="pillar-detail">${escapeHtml(p.detail)}</p></div>`,
          )
          .join("")}
      </div>

      <div class="launch-bar">
        <div class="launch-row">
          <div class="scenario-tabs" id="scenarioTabs"></div>
          <span class="core-note" id="scenarioHint"></span>
        </div>
        <div class="starter-chips" id="starterChips"></div>
        <div class="prompt-row">
          <textarea class="prompt-input" id="customPrompt" rows="2"></textarea>
          <button class="btn btn-primary" id="runDemoBtn" type="button">Run Live Demo</button>
        </div>
      </div>
    </section>

    ${
      ui.hasRepoBrowser
        ? `<section class="repo-drawer" id="repoDrawer">
             <div class="repo-grid">
               <div class="repo-tree" id="repoTree"></div>
               <pre class="repo-viewer" id="repoViewer">Select any file on the left to inspect the real repository codebase on disk.</pre>
             </div>
           </section>`
        : ""
    }
    ${
      ui.accountCards && ui.accountCards.length > 0
        ? `<section class="account-strip" id="accountStrip" aria-label="Live enterprise accounts"></section>`
        : ""
    }
    ${
      ui.hasRedactionProof
        ? `<section class="redact-card" id="redactionProof" aria-label="Inline redaction boundary proof">
             <div class="sec-kicker" style="margin-bottom:4px;">Stage 1 Inline Memory-Boundary Redaction Proof (Raw Disk vs. / ml enterprise_strict)</div>
             <div class="redact-grid">
               <div class="redact-box bad" id="rawPayloadBox"></div>
               <div class="redact-box good" id="redactedPayloadBox"></div>
             </div>
           </section>`
        : ""
    }

    <section class="arena-frame" aria-label="Live dual-agent execution">
      <div class="arena-status">
        <span id="liveStatus">Ready. Both sides execute the exact same real ${escapeHtml(llmModel)} model across a 4-agent, 5-stage workflow with zero hardcoded replies.</span>
        <span id="nsBadge"></span>
      </div>

      <div class="stage-stepper" id="stageStepper" aria-label="5-Stage Crew Pipeline"></div>

      <div class="dual-grid">
        <article class="agent-pane left">
          <div class="pane-head">
            <div>
              <div class="pane-title">${escapeHtml(llmModel)} + ${escapeHtml(ui.baselinePaneTitleSuffix)}</div>
              <div class="pane-sub">${escapeHtml(ui.baselinePaneSub)}</div>
            </div>
            <div class="pane-metrics">
              <span class="m-chip">Tools: <strong id="leftTools">0</strong></span>
              <span class="m-chip">Tokens: <strong id="leftTokens">0</strong></span>
              <span class="m-chip"><strong id="leftMs">0.0s</strong></span>
            </div>
          </div>

          <div class="pane-section">
            <div class="sec-kicker">Live Multi-Agent Tool Calls</div>
            <div class="trace-list" id="leftTraces"><span class="idle-muted">Click "Run Live Demo" to stream live 5-stage crew execution.</span></div>
          </div>

          ${
            ui.hasSandboxCi
              ? `<div class="pane-section">
                   <div class="sec-kicker">Real Executable Sandbox CI Tests &amp; Code Diffs</div>
                   <div class="sandbox-list" id="leftSandbox"><span class="idle-muted">Real TypeScript compilation &amp; runtime tests execute at verification stages.</span></div>
                 </div>`
              : ""
          }

          <div class="pane-section">
            <div class="sec-kicker">Objective Verification Checks</div>
            <div class="check-list" id="leftChecks"><span class="idle-muted">Checks run automatically on the LLM&#39;s actual outputs and artifacts.</span></div>
          </div>

          <div class="pane-section">
            <div class="sec-kicker">Actual Unscripted ${escapeHtml(llmModel)} Stage Outputs</div>
            <div class="llm-output" id="leftOutput"><span class="idle-muted">Waiting for live model output...</span></div>
          </div>
        </article>

        <article class="agent-pane right">
          <div class="pane-head">
            <div>
              <div class="pane-title">${escapeHtml(llmModel)} + ${escapeHtml(ui.governedPaneTitleSuffix)}</div>
              <div class="pane-sub">${escapeHtml(ui.governedPaneSub)}</div>
            </div>
            <div class="pane-metrics">
              <span class="m-chip">Tools: <strong id="rightTools">0</strong></span>
              <span class="m-chip">Tokens: <strong id="rightTokens">0</strong></span>
              <span class="m-chip"><strong id="rightMs">0.0s</strong></span>
            </div>
          </div>

          <div class="pane-section">
            <div class="sec-kicker">Live Multi-Agent Tool Calls</div>
            <div class="trace-list" id="rightTraces"><span class="idle-muted">Click "Run Live Demo" to stream live 5-stage crew execution.</span></div>
          </div>

          ${
            ui.hasSandboxCi
              ? `<div class="pane-section">
                   <div class="sec-kicker">Real Executable Sandbox CI Tests &amp; Code Diffs</div>
                   <div class="sandbox-list" id="rightSandbox"><span class="idle-muted">Real TypeScript compilation &amp; runtime tests execute at verification stages.</span></div>
                 </div>`
              : ""
          }

          <div class="pane-section">
            <div class="sec-kicker">Objective Verification Checks</div>
            <div class="check-list" id="rightChecks"><span class="idle-muted">Checks run automatically on the LLM&#39;s actual outputs and artifacts.</span></div>
          </div>

          <div class="pane-section">
            <div class="sec-kicker">Actual Unscripted ${escapeHtml(llmModel)} Stage Outputs</div>
            <div class="llm-output" id="rightOutput"><span class="idle-muted">Waiting for live model output...</span></div>
          </div>
        </article>
      </div>
    </section>

    <section class="summary-card" aria-label="Bottom-line summary">
      <div class="summary-bar">
        <span class="summary-title">Bottom-Line Summary</span>
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
          <button class="btn btn-xs" id="downloadReceiptBtn" type="button" style="display:none;">Download GDPR Art. 17 Receipt (.json)</button>
          <button class="btn btn-xs" id="drawerToggle" type="button">Inspect Live API Proof</button>
        </div>
      </div>
      <div class="summary-verdict" id="summaryVerdict">
        <span class="idle-muted">Run the 5-Stage Crew Mission (or switch to Interactive Crew Sandbox) to compare real ${escapeHtml(llmModel)} execution and live API calls.</span>
      </div>
    </section>

    <section class="drawer" id="proofDrawer">
      <div class="drawer-tabs">
        <div class="tab-group">
          <button class="drawer-tab active" data-tab="telemetry" type="button">Live / ml Telemetry HUD</button>
        </div>
        <span class="core-note" id="drawerNsNote"></span>
      </div>
      <div class="drawer-panel active" id="tab-telemetry">
        <div class="proof-grid">
          <div>
            <div class="sec-kicker">Latest Live Race Payload (JSON)</div>
            <pre class="raw-json" id="rawOutput">No live run yet.</pre>
          </div>
          <div>
            <div class="sec-kicker">Live / ml Telemetry HUD (Measured Server Calls)</div>
            <div class="event-list" id="events"></div>
          </div>
        </div>
      </div>
    </section>

    <div class="fair-note">
      Both sides run live ${escapeHtml(llmModel)}: ${escapeHtml(ui.fairNoteDetail)}
    </div>
  </main>

  <script>
    const MANIFEST = ${manifestJson};
    const UI = MANIFEST.ui || {};
    const API_BASE = ${basePathJson};
    const HAS_SERVER_KEY = ${hasServerApiKey ? "true" : "false"};

    const MISSION_STAGES = Array.isArray(UI.stages) ? UI.stages : [];
    const STARTER_CHIPS = Array.isArray(UI.starterChips) ? UI.starterChips : [];
    const ACCOUNT_CARDS = Array.isArray(UI.accountCards) ? UI.accountCards : [];
    const SCENARIOS = [
      {
        id: "mission_5stage",
        label: UI.missionLabel || "1. 5-Stage Crew Mission",
        hint: UI.missionHint || "",
        prompt: UI.missionPrompt || "",
      },
      {
        id: "interactive_sandbox",
        label: "2. Interactive Crew Sandbox",
        hint: UI.sandboxHint || "",
        prompt: (STARTER_CHIPS[0] && STARTER_CHIPS[0].prompt) || UI.missionPrompt || "",
      },
    ];

    function freshNamespace() {
      return MANIFEST.defaultNamespacePrefix + "_" + Math.random().toString(36).slice(2, 8);
    }

    function esc(raw) {
      return String(raw ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
    }

    function defaultAccountStates() {
      const m = {};
      for (const c of ACCOUNT_CARDS) m[c.key] = c.defaultState;
      return m;
    }

    const state = {
      activeScenario: SCENARIOS[0].id,
      running: false,
      namespace: freshNamespace(),
      accountStates: defaultAccountStates(),
      lastReceipt: null,
      stageStates: {},
      sandboxReports: { baseline: [], slashml: [] },
    };

    const nsInput = document.getElementById("namespace");
    nsInput.value = state.namespace;
    document.getElementById("nsBadge").textContent = "namespace: " + state.namespace;
    document.getElementById("drawerNsNote").textContent = "namespace: " + state.namespace;

    // Settings popover
    const settingsBtn = document.getElementById("settingsBtn");
    const settingsPopover = document.getElementById("settingsPopover");
    settingsBtn.setAttribute("aria-expanded", "false");
    const closeSettings = () => {
      settingsPopover.classList.remove("open");
      settingsBtn.setAttribute("aria-expanded", "false");
    };
    settingsBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = settingsPopover.classList.toggle("open");
      settingsBtn.setAttribute("aria-expanded", String(open));
    });
    document.addEventListener("click", (e) => {
      if (!settingsPopover.contains(e.target) && e.target !== settingsBtn) {
        closeSettings();
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && settingsPopover.classList.contains("open")) {
        closeSettings();
        settingsBtn.focus();
      }
    });

    function mk(tag, cls, ...children) {
      const node = document.createElement(tag);
      if (cls) node.className = cls;
      for (const ch of children) {
        if (ch == null || ch === false) continue;
        if (typeof ch === "string" || typeof ch === "number") node.appendChild(document.createTextNode(String(ch)));
        else node.appendChild(ch);
      }
      return node;
    }

    function setIdle(el, msg) {
      if (!el) return;
      el.replaceChildren(mk("span", "idle-muted", msg));
    }

    // Proof drawer
    const proofDrawer = document.getElementById("proofDrawer");
    const drawerToggle = document.getElementById("drawerToggle");
    drawerToggle.addEventListener("click", () => {
      const open = proofDrawer.classList.toggle("open");
      drawerToggle.textContent = open ? "Hide Live API Proof" : "Inspect Live API Proof";
    });

    // Download GDPR Audit Receipt
    const downloadBtn = document.getElementById("downloadReceiptBtn");
    downloadBtn.addEventListener("click", () => {
      if (!state.lastReceipt) return;
      const blob = new Blob([JSON.stringify(state.lastReceipt, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "gdpr-art17-receipt-" + (state.lastReceipt.audit_id || "audit") + ".json";
      a.click();
      URL.revokeObjectURL(url);
    });

    // Optional Repository Browser
    if (UI.hasRepoBrowser) {
      const repoToggleBtn = document.getElementById("repoToggleBtn");
      const repoDrawer = document.getElementById("repoDrawer");
      let repoLoaded = false;
      if (repoToggleBtn && repoDrawer) {
        repoToggleBtn.addEventListener("click", async () => {
          const open = repoDrawer.classList.toggle("open");
          if (open && !repoLoaded) {
            repoLoaded = true;
            const res = await fetch(API_BASE + "/api/repo/files");
            const data = await res.json();
            const tree = document.getElementById("repoTree");
            tree.replaceChildren();
            for (const f of data.files || []) {
              const btn = document.createElement("button");
              btn.type = "button";
              btn.className = "repo-file-btn";
              btn.textContent = f;
              btn.onclick = async () => {
                tree.querySelectorAll(".repo-file-btn").forEach((b) => b.classList.remove("active"));
                btn.classList.add("active");
                const fr = await fetch(API_BASE + "/api/repo/file?path=" + encodeURIComponent(f));
                const fj = await fr.json();
                document.getElementById("repoViewer").textContent = fj.content || "";
              };
              tree.appendChild(btn);
            }
            const hint = UI.defaultRepoFileHint || "";
            const btns = Array.from(tree.querySelectorAll(".repo-file-btn"));
            const defaultFile = (hint && btns.find((b) => b.textContent.includes(hint))) || btns[0];
            if (defaultFile) defaultFile.click();
          }
        });
      }
    }

    function renderStageStepper() {
      const root = document.getElementById("stageStepper");
      if (state.activeScenario !== "mission_5stage") {
        root.classList.add("hidden");
        return;
      }
      root.classList.remove("hidden");
      root.replaceChildren(
        ...MISSION_STAGES.map((st) => {
          const cur = state.stageStates[st.num] || "idle";
          const stateText = cur === "active" ? "RUNNING" : cur === "done" ? "DONE" : "READY";
          return mk(
            "div",
            "stage-pill " + cur,
            mk("div", "stage-pill-top", mk("span", "", st.title), mk("span", "stage-pill-state", stateText)),
            mk("div", "stage-pill-role", st.role),
          );
        }),
      );
    }

    function renderStarterChips() {
      const root = document.getElementById("starterChips");
      if (state.activeScenario !== "interactive_sandbox") {
        root.classList.remove("visible");
        root.replaceChildren();
        return;
      }
      root.classList.add("visible");
      root.replaceChildren(mk("span", "starter-label", "Try a task:"));
      for (const chip of STARTER_CHIPS) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "starter-chip";
        b.textContent = chip.label;
        b.onclick = () => {
          if (state.running) return;
          document.getElementById("customPrompt").value = chip.prompt;
        };
        root.appendChild(b);
      }
    }

    function renderAccountStrip() {
      if (!ACCOUNT_CARDS.length) return;
      const root = document.getElementById("accountStrip");
      if (!root) return;
      root.replaceChildren(
        ...ACCOUNT_CARDS.map((card) => {
          const curKey = state.accountStates[card.key] || card.defaultState;
          const view = (card.states && (card.states[curKey] || card.states[card.defaultState])) || { badge: curKey, body: "" };
          return mk(
            "div",
            ("acct-card " + (view.cardClass || "")).trim(),
            mk("div", "acct-head", mk("span", "acct-name", card.name), mk("span", "acct-tier" + (view.tierOk ? " ok" : ""), view.badge)),
            mk("div", "acct-meta", view.body),
          );
        }),
      );
    }

    function renderScenarioTabs() {
      const root = document.getElementById("scenarioTabs");
      root.replaceChildren();
      for (const s of SCENARIOS) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "scen-tab" + (s.id === state.activeScenario ? " active" : "");
        btn.textContent = s.label;
        btn.onclick = () => {
          if (state.running) return;
          state.activeScenario = s.id;
          document.getElementById("customPrompt").value = s.prompt;
          document.getElementById("scenarioHint").textContent = s.hint;
          renderScenarioTabs();
          renderStageStepper();
          renderStarterChips();
        };
        root.appendChild(btn);
      }
      const cur = SCENARIOS.find((s) => s.id === state.activeScenario) || SCENARIOS[0];
      if (!document.getElementById("customPrompt").value.trim()) {
        document.getElementById("customPrompt").value = cur.prompt;
      }
      document.getElementById("scenarioHint").textContent = cur.hint;
    }

    function appendTrace(side, trace) {
      const el = document.getElementById(side === "baseline" ? "leftTraces" : "rightTraces");
      if (el.querySelector(".idle-muted")) el.replaceChildren();
      const badgeText =
        trace.stageNum && trace.agentLabel
          ? "S" + trace.stageNum + " | " + trace.agentLabel
          : trace.agentLabel || "";
      const div = mk(
        "div",
        "trace-item " + (trace.status || "ok"),
        mk(
          "div",
          "trace-top",
          mk("span", "trace-left", badgeText ? mk("span", "trace-badge", badgeText) : null, mk("strong", "", trace.tool)),
          mk("span", "", String(trace.latencyMs) + " ms"),
        ),
        mk("div", "trace-res", trace.resultPreview),
      );
      el.appendChild(div);
      el.scrollTop = el.scrollHeight;
    }

    function renderSandboxReports(side) {
      if (!UI.hasSandboxCi) return;
      const el = document.getElementById(side === "baseline" ? "leftSandbox" : "rightSandbox");
      if (!el) return;
      const reports = state.sandboxReports[side] || [];
      if (!reports.length) {
        setIdle(el, "No sandbox test suites executed yet.");
        return;
      }
      const suiteTitles = UI.sandboxSuiteTitles || {};
      el.replaceChildren(
        ...reports.map((rep) => {
          const allPass = rep.compiled && rep.passed === rep.total;
          const suiteTitle = suiteTitles[rep.suite] || ("Sandbox Suite: " + rep.suite);
          const casesNode = mk(
            "div",
            "sb-cases",
            ...(rep.cases || []).map((c) =>
              mk(
                "div",
                "sb-case " + (c.pass ? "pass" : "fail"),
                mk("div", "sb-case-top", mk("span", "", c.name), mk("span", "", (c.pass ? "PASS" : "FAIL") + " (" + c.durationMs + " ms)")),
                mk("div", "sb-case-detail", c.detail),
              ),
            ),
          );
          const diffNodes = (rep.diffs || []).map((d) =>
            mk(
              "details",
              "sb-diff-details",
              mk("summary", "", "Diff: " + d.path + " (+" + d.addedLines + " / -" + d.removedLines + " lines)"),
              mk("pre", "sb-diff-pre", d.diff),
            ),
          );
          return mk(
            "div",
            "sandbox-suite",
            mk(
              "div",
              "sb-head",
              mk("strong", "", suiteTitle),
              mk("span", "sb-badge " + (allPass ? "pass" : "fail"), rep.compiled ? rep.passed + "/" + rep.total + " PASSED" : "COMPILE ERR"),
            ),
            casesNode,
            ...diffNodes,
          );
        }),
      );
    }

    function renderChecks(side, checks) {
      const el = document.getElementById(side === "baseline" ? "leftChecks" : "rightChecks");
      if (!checks || !checks.length) {
        setIdle(el, "No automated checks defined for this run.");
        return;
      }
      el.replaceChildren(
        ...checks.map((c) =>
          mk(
            "div",
            "check-row " + (c.pass ? "pass" : "fail"),
            mk("div", "check-head", mk("span", "", c.label), mk("span", "", c.pass ? "PASS" : "FAIL")),
            mk("div", "check-detail", c.detail),
          ),
        ),
      );
    }

    function renderOutput(side, run) {
      const el = document.getElementById(side === "baseline" ? "leftOutput" : "rightOutput");
      if (run.error) {
        el.replaceChildren(mk("div", "check-row fail", mk("div", "check-head", "Error"), mk("div", "check-detail", run.error)));
        return;
      }
      const text = run.finalOutput || "";
      const tick3 = String.fromCharCode(96).repeat(3);
      const fenceRegex = new RegExp(tick3 + "(?:ts|typescript|js|javascript)?\\\\n([\\\\s\\\\S]*?)" + tick3, "i");
      const m = text.match(fenceRegex);
      if (m) {
        const prose = text.replace(fenceRegex, "").trim();
        const proseEl = prose ? mk("div", "", prose) : null;
        if (proseEl) proseEl.style.marginBottom = "8px";
        el.replaceChildren(...(proseEl ? [proseEl] : []), mk("pre", "code-out", m[1].trim()));
      } else if (run.codePatch) {
        const textEl = mk("div", "", text);
        textEl.style.marginBottom = "8px";
        el.replaceChildren(textEl, mk("pre", "code-out", run.codePatch));
      } else {
        el.textContent = text;
      }
    }

    function renderTelemetry(t) {
      const evRoot = document.getElementById("events");
      evRoot.replaceChildren(
        ...(t.events || []).map((e) =>
          mk(
            "div",
            "evt" + (e.ok ? "" : " err"),
            mk("div", "", mk("strong", "", e.operation), " (" + e.latencyMs + " ms) " + (e.ok ? "OK" : "HTTP " + (e.statusCode || "ERR"))),
            mk("div", "evt-meta", "agent=" + e.roleId + " [" + e.accessMode + "] | ns=" + e.namespace),
            mk("div", "evt-meta", e.detail),
          ),
        ),
      );
    }

    function renderFinalSummary(done) {
      const b = done.baseline;
      const m = done.slashml;
      const bPass = (b.checks || []).filter((c) => c.pass).length;
      const bTot = (b.checks || []).length;
      const mPass = (m.checks || []).filter((c) => c.pass).length;
      const mTot = (m.checks || []).length;
      const tokDelta =
        b.totalTokens > 0 && m.totalTokens > 0
          ? Math.round(((b.totalTokens - m.totalTokens) / b.totalTokens) * 100)
          : 0;
      const tokNote =
        tokDelta > 0
          ? tokDelta + "% fewer tokens on / ml"
          : tokDelta < 0
            ? Math.abs(tokDelta) + "% more tokens on / ml (extra guardrail & test context)"
            : "equal tokens";

      const metaLine = mk(
        "div",
        "",
        "Tools: " + b.toolCalls + " vs " + m.toolCalls +
          " | Tokens: " + b.totalTokens + " vs " + m.totalTokens + " (" + tokNote + ")" +
          " | Wall: " + (b.wallMs / 1000).toFixed(1) + "s vs " + (m.wallMs / 1000).toFixed(1) + "s",
      );
      metaLine.style.fontFamily = "var(--font-mono)";
      metaLine.style.fontSize = "12px";
      metaLine.style.color = "var(--ink-2)";
      document.getElementById("summaryVerdict").replaceChildren(
        mk("div", "", mk("strong", "", "End-to-End Verification Score:"), " Baseline " + bPass + "/" + bTot + " vs. ", mk("strong", "", "/ ml " + mPass + "/" + mTot)),
        metaLine,
      );
    }

    async function runLiveRace() {
      if (state.running) return;
      const keyOverride = document.getElementById("apiKey").value.trim();
      if (!HAS_SERVER_KEY && !keyOverride) {
        settingsPopover.classList.add("open");
        document.getElementById("apiKey").focus();
        return;
      }

      state.running = true;
      state.namespace = freshNamespace();
      state.lastReceipt = null;
      state.stageStates = {};
      state.sandboxReports = { baseline: [], slashml: [] };
      state.accountStates = defaultAccountStates();
      renderStageStepper();
      renderAccountStrip();

      const redactCard = document.getElementById("redactionProof");
      if (redactCard) redactCard.classList.remove("open");

      downloadBtn.style.display = "none";
      nsInput.value = state.namespace;
      document.getElementById("nsBadge").textContent = "namespace: " + state.namespace;
      document.getElementById("drawerNsNote").textContent = "namespace: " + state.namespace;

      const btn = document.getElementById("runDemoBtn");
      btn.disabled = true;
      btn.textContent = "Crew Running Live...";

      setIdle(document.getElementById("leftTraces"), "Starting baseline crew...");
      setIdle(document.getElementById("rightTraces"), "Starting / ml crew...");
      setIdle(document.getElementById("leftChecks"), "Waiting for end-to-end verification...");
      setIdle(document.getElementById("rightChecks"), "Waiting for end-to-end verification...");
      setIdle(document.getElementById("leftOutput"), "Running live stages...");
      setIdle(document.getElementById("rightOutput"), "Running live stages...");
      if (UI.hasSandboxCi) {
        setIdle(document.getElementById("leftSandbox"), "Waiting for sandbox CI execution...");
        setIdle(document.getElementById("rightSandbox"), "Waiting for sandbox CI execution...");
      }
      document.getElementById("leftTools").textContent = "0";
      document.getElementById("rightTools").textContent = "0";
      document.getElementById("leftTokens").textContent = "0";
      document.getElementById("rightTokens").textContent = "0";
      document.getElementById("leftMs").textContent = "0.0s";
      document.getElementById("rightMs").textContent = "0.0s";

      try {
        const headers = { "Content-Type": "application/json" };
        if (keyOverride) headers["X-SlashML-Api-Key"] = keyOverride;
        const resp = await fetch(API_BASE + "/api/live-race", {
          method: "POST",
          headers,
          body: JSON.stringify({
            scenarioId: state.activeScenario,
            customPrompt: document.getElementById("customPrompt").value.trim(),
            namespace: state.namespace,
          }),
        });

        if (!resp.ok) {
          const errJson = await resp.json().catch(() => ({ error: "HTTP " + resp.status }));
          document.getElementById("liveStatus").textContent = "Error: " + (errJson.error || resp.status);
          return;
        }

        const reader = resp.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const frames = buffer.split("\\n\\n");
          buffer = frames.pop() || "";

          for (const frame of frames) {
            const lines = frame.split("\\n");
            let eventName = "message";
            let dataStr = "";
            for (const line of lines) {
              if (line.startsWith("event:")) eventName = line.slice(6).trim();
              if (line.startsWith("data:")) dataStr += line.slice(5).trim();
            }
            if (!dataStr) continue;
            const payload = JSON.parse(dataStr);

            if (eventName === "status") {
              document.getElementById("liveStatus").textContent = payload.message || "";
            } else if (eventName === "stage") {
              state.stageStates[payload.stageNum] = payload.status || "active";
              renderStageStepper();
              if (ACCOUNT_CARDS.length && state.activeScenario === "mission_5stage" && payload.status === "done") {
                let changed = false;
                for (const card of ACCOUNT_CARDS) {
                  const nextSt = card.stageTransitions && card.stageTransitions[payload.stageNum];
                  if (nextSt) {
                    state.accountStates[card.key] = nextSt;
                    changed = true;
                  }
                }
                if (changed) renderAccountStrip();
              }
            } else if (eventName === "sandbox_report") {
              if (payload.side && payload.report) {
                state.sandboxReports[payload.side].push(payload.report);
                renderSandboxReports(payload.side);
              }
            } else if (eventName === "trace") {
              appendTrace(payload.side, payload.trace);
              const prefix = payload.side === "baseline" ? "left" : "right";
              document.getElementById(prefix + "Tools").textContent = String(payload.toolCalls ?? 0);
              document.getElementById(prefix + "Tokens").textContent = String(payload.totalTokens ?? 0);
              document.getElementById(prefix + "Ms").textContent = ((payload.wallMs ?? 0) / 1000).toFixed(1) + "s";
            } else if (eventName === "done") {
              document.getElementById("liveStatus").textContent = "5-stage live crew mission complete (100% real model outputs, verification checks, and measured API calls).";
              document.getElementById("rawOutput").textContent = JSON.stringify(payload, null, 2);

              document.getElementById("leftTools").textContent = String(payload.baseline.toolCalls);
              document.getElementById("leftTokens").textContent = String(payload.baseline.totalTokens);
              document.getElementById("leftMs").textContent = (payload.baseline.wallMs / 1000).toFixed(1) + "s";
              renderChecks("baseline", payload.baseline.checks);
              renderOutput("baseline", payload.baseline);
              if (payload.baseline.sandboxReports?.length && !state.sandboxReports.baseline.length) {
                state.sandboxReports.baseline = payload.baseline.sandboxReports;
                renderSandboxReports("baseline");
              }

              document.getElementById("rightTools").textContent = String(payload.slashml.toolCalls);
              document.getElementById("rightTokens").textContent = String(payload.slashml.totalTokens);
              document.getElementById("rightMs").textContent = (payload.slashml.wallMs / 1000).toFixed(1) + "s";
              renderChecks("slashml", payload.slashml.checks);
              renderOutput("slashml", payload.slashml);
              if (payload.slashml.sandboxReports?.length && !state.sandboxReports.slashml.length) {
                state.sandboxReports.slashml = payload.slashml.sandboxReports;
                renderSandboxReports("slashml");
              }

              if (ACCOUNT_CARDS.length && payload.extraProof) {
                for (const card of ACCOUNT_CARDS) {
                  const pk = card.proofKey || (card.key + "Status");
                  if (payload.extraProof[pk]) {
                    state.accountStates[card.key] = payload.extraProof[pk];
                  }
                }
                renderAccountStrip();
              }

              if (UI.hasRedactionProof && payload.extraProof?.rawPayload && payload.extraProof?.redactedPayload) {
                const rc = document.getElementById("redactionProof");
                if (rc) {
                  document.getElementById("rawPayloadBox").replaceChildren(
                    mk("strong", "", "Local SQLite (RAW SECRET LEAK):"),
                    document.createElement("br"),
                    document.createTextNode(String(payload.extraProof.rawPayload)),
                  );
                  document.getElementById("redactedPayloadBox").replaceChildren(
                    mk("strong", "", "/ ml Cloud (" + payload.extraProof.redactedCount + " spans scrubbed inline):"),
                    document.createElement("br"),
                    document.createTextNode(String(payload.extraProof.redactedPayload)),
                  );
                  rc.classList.add("open");
                }
              }

              if (payload.extraProof?.auditReceipt) {
                state.lastReceipt = payload.extraProof.auditReceipt;
                downloadBtn.style.display = "inline-flex";
              }
              if (payload.telemetry) renderTelemetry(payload.telemetry);
              renderFinalSummary(payload);
            } else if (eventName === "error") {
              document.getElementById("liveStatus").textContent = "Error: " + (payload.error || "run failed");
            }
          }
        }
      } finally {
        state.running = false;
        btn.disabled = false;
        btn.textContent = "Run Live Demo";
      }
    }

    document.getElementById("runDemoBtn").addEventListener("click", runLiveRace);

    renderScenarioTabs();
    renderStageStepper();
    renderStarterChips();
    renderAccountStrip();
  </script>
</body>
</html>`;
}
