// / ml Kiro Observatory v1.0.0 - Production Agent Observability & Governed Memory Control Plane
// Loaded dynamically by Kiro Crew AppHost via import('/apps/slashml-bones-guardian/ui/index.mjs').
// Zero external chart deps: crisp theme-aware inline SVGs, durable ledger, backtested guardrails, WCAG AA contrast.

const React = window.__kirocrew_modules.react;
const sdk = window.__kirocrew_modules["@kirocrew/app-sdk"];
const icons = window.__kirocrew_modules["lucide-react"];

const { useState, useEffect, useCallback, useMemo, createElement: h } = React;
const { useAppApi, useAppEvents, useChatLauncher, useNotify, useTheme } = sdk;
const {
  Activity,
  Radar,
  ShieldCheck,
  ShieldAlert,
  Database,
  Search,
  RotateCcw,
  Trash2,
  Plus,
  RefreshCw,
  Bot,
  Zap,
  Lock,
  CheckCircle2,
  AlertTriangle,
  Key,
  Play,
  Clock,
  Layers,
  Filter,
  Sparkles,
  Eye,
} = icons;
const DownloadIcon = icons.Download || icons.ExternalLink || Layers;
const CheckIcon = icons.Check || CheckCircle2;
const SlidersIcon = icons.Sliders || ShieldCheck;
const WorkflowIcon = icons.Workflow || Layers;
const CpuIcon = icons.Cpu || Bot;
const HardDriveIcon = icons.HardDrive || Database;
const CloudIcon = icons.Cloud || Database;
const ArrowRightIcon = icons.ArrowRight || Play;
const TerminalIcon = icons.Terminal || Zap;
const FileCodeIcon = icons.FileCode || Layers;
const ShieldBanIcon = icons.ShieldBan || ShieldAlert;
const FolderLockIcon = icons.FolderLock || Lock;
const FileLockIcon = icons.FileLock2 || Lock;
const ScanEyeIcon = icons.ScanEye || Eye;
const EyeOffIcon = icons.EyeOff || Eye;
const KeyRoundIcon = icons.KeyRound || Key;
const GlobeIcon = icons.Globe || Radar;
const ScaleIcon = icons.Scale || ShieldCheck;
const ScrollTextIcon = icons.ScrollText || Layers;
const FingerprintIcon = icons.Fingerprint || Key;
const UndoIcon = icons.Undo2 || RotateCcw;
const ChevronRightIcon = icons.ChevronRight || Play;
const ChevronDownIcon = icons.ChevronDown || Filter;
const CloseIcon = icons.X || AlertTriangle;
const WrenchIcon = icons.Wrench || SlidersIcon;
const AlertOctagonIcon = icons.AlertOctagon || AlertTriangle;
const BarChartIcon = icons.BarChart3 || Activity;
const ListTreeIcon = icons.ListTree || Layers;
const ListIcon = icons.List || Layers;
const ListChecksIcon = icons.ListChecks || CheckCircle2;
const ServerIcon = icons.Server || Database;
const MessageSquareIcon = icons.MessageSquare || Activity;
const TimerIcon = icons.Timer || Clock;
const WebhookIcon = icons.Webhook || Zap;
const SaveIcon = icons.Save || CheckIcon;
const SendIcon = icons.Send || Play;
const HashIcon = icons.Hash || Lock;
const FileTextIcon = icons.FileText || Layers;
const UsersIcon = icons.Users || Bot;
const BoxesIcon = icons.Boxes || Layers;
const RadioIcon = icons.Radio || Activity;
const NetworkIcon = icons.Network || WorkflowIcon;

const API_BASE = "/apps/slashml-bones-guardian/api";
const POLICY_RANK = { tier1_secrets: 1, soc2_coding: 2, enterprise_strict: 3 };

function detectIsDark(theme) {
  const mode = String(theme?.mode || (typeof document !== "undefined" ? document.documentElement?.dataset?.theme : "") || "").toLowerCase();
  if (mode.includes("light")) return false;
  if (mode.includes("dark") || mode.includes("oled") || mode.includes("midnight")) return true;
  try {
    const bg = getComputedStyle(document.body).backgroundColor || "";
    const m = bg.match(/\d+/g);
    if (m && m.length >= 3) {
      const lum = (0.299 * Number(m[0]) + 0.587 * Number(m[1]) + 0.114 * Number(m[2])) / 255;
      return lum < 0.5;
    }
  } catch {
    // ignore
  }
  return false;
}

function getPalette(isDark) {
  if (isDark) {
    return {
      okText: "#6ee7b7",
      okBg: "rgba(16, 185, 129, 0.16)",
      okBorder: "rgba(52, 211, 153, 0.38)",
      okStroke: "#34d399",
      warnText: "#fcd34d",
      warnBg: "rgba(245, 158, 11, 0.16)",
      warnBorder: "rgba(251, 191, 36, 0.40)",
      warnStroke: "#fbbf24",
      dangerText: "#fca5a5",
      dangerBg: "rgba(239, 68, 68, 0.18)",
      dangerBorder: "rgba(248, 113, 113, 0.42)",
      dangerStroke: "#f87171",
      accentText: "#5eead4",
      accentBg: "rgba(20, 184, 166, 0.16)",
      accentBorder: "rgba(45, 212, 191, 0.40)",
      accentStroke: "#2dd4bf",
      infoStroke: "#60a5fa",
      mutedStroke: "#6b7280",
      nodeBg: "rgba(255, 255, 255, 0.03)",
      nodeStroke: "rgba(255, 255, 255, 0.14)",
      trackBg: "rgba(255, 255, 255, 0.09)",
      textStrong: "#f3f4f6",
      textMuted: "#9ca3af",
    };
  }
  return {
    okText: "#065f46",
    okBg: "rgba(16, 185, 129, 0.13)",
    okBorder: "rgba(5, 150, 105, 0.35)",
    okStroke: "#059669",
    warnText: "#92400e",
    warnBg: "rgba(245, 158, 11, 0.15)",
    warnBorder: "rgba(217, 119, 6, 0.38)",
    warnStroke: "#d97706",
    dangerText: "#991b1b",
    dangerBg: "rgba(239, 68, 68, 0.13)",
    dangerBorder: "rgba(220, 38, 38, 0.36)",
    dangerStroke: "#dc2626",
    accentText: "#0f766e",
    accentBg: "rgba(15, 118, 110, 0.10)",
    accentBorder: "rgba(15, 118, 110, 0.34)",
    accentStroke: "#0f766e",
    infoStroke: "#2563eb",
    mutedStroke: "#94a3b8",
    nodeBg: "rgba(15, 23, 42, 0.025)",
    nodeStroke: "rgba(15, 23, 42, 0.14)",
    trackBg: "rgba(15, 23, 42, 0.09)",
    textStrong: "#111827",
    textMuted: "#4b5563",
  };
}

function Pill({ tone = "muted", palette, children }) {
  const style =
    tone === "ok"
      ? { color: palette.okText, background: palette.okBg, borderColor: palette.okBorder }
      : tone === "warn"
        ? { color: palette.warnText, background: palette.warnBg, borderColor: palette.warnBorder }
        : tone === "danger"
          ? { color: palette.dangerText, background: palette.dangerBg, borderColor: palette.dangerBorder }
          : tone === "accent"
            ? { color: palette.accentText, background: palette.accentBg, borderColor: palette.accentBorder }
            : undefined;
  return h(
    "span",
    {
      style,
      className: `inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full font-medium whitespace-nowrap border ${
        style ? "" : "bg-bg-elevated text-muted border-border"
      }`,
    },
    children,
  );
}

function fmtShortTime(isoOrEpoch) {
  if (!isoOrEpoch) return "-";
  try {
    const d = typeof isoOrEpoch === "number" ? new Date(isoOrEpoch * 1000) : new Date(isoOrEpoch);
    if (Number.isNaN(d.getTime())) return String(isoOrEpoch).slice(11, 19);
    return d.toLocaleTimeString([], { hour12: false });
  } catch {
    return "-";
  }
}

function fmtAge(iso, staleDays = 60) {
  if (!iso) return { label: "age unknown", stale: false };
  const ts = new Date(iso).getTime();
  if (!Number.isFinite(ts)) return { label: "age unknown", stale: false };
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return { label: `${diffSec}s ago`, stale: false };
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return { label: `${diffMin}m ago`, stale: false };
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 48) return { label: `${diffHr}h ago`, stale: false };
  const diffDays = Math.floor(diffHr / 24);
  return { label: `${diffDays}d ago`, stale: diffDays >= staleDays };
}

function classifyOutcome(ev) {
  const out = String(ev?.outcome || "ok").toLowerCase();
  const isBad =
    ["denied", "error", "blocked", "failed", "refused", "rejected"].includes(out) ||
    (Boolean(ev?.error) && !["ok", "granted", "allowed", "success", "staged", "invoked"].includes(out));
  if (isBad) return "danger";
  if (["no_token", "signed_out", "shell_unauth", "unconfined", "warn", "warning", "skipped"].includes(out)) {
    return "warn";
  }
  return "ok";
}

function humanizeOperation(ev) {
  const op = String(ev?.operation || ev?.tool_kind || "event");
  const map = {
    "dashboard.token_auth": "Dashboard session auth",
    "sel.events.read": "Read audit events",
    "sel.failures.read": "Check recurring failures",
    "sel.verify": "Verify SHA-256 chain",
    "token.local": "Local owner token mint",
    "gateway_token": "Gateway sign-in token",
    "refresh_token_initial_mint": "Session cookie refresh",
    "instances_list": "List runtime instances",
    "project_git": "Git workspace check",
    "app_builtin_adoption": "Built-in app check",
  };
  if (map[op]) return map[op];
  if (op.startsWith("internal_read.kiro_prerequisite")) return "Kiro CLI identity check";
  if (op.startsWith("internal_read.lts_sign_in")) return "Kiro sign-in store check";
  return op.replaceAll("_", " ").replaceAll(".", " / ");
}

function buildTimeBuckets(events, bucketCount = 16) {
  if (!Array.isArray(events) || events.length === 0) return [];
  const stamped = events
    .map((ev) => ({ ev, ts: new Date(ev.timestamp || 0).getTime() }))
    .filter((x) => Number.isFinite(x.ts) && x.ts > 0)
    .sort((a, b) => a.ts - b.ts);
  if (stamped.length === 0) return [];

  const minTs = stamped[0].ts;
  const maxTs = Math.max(stamped[stamped.length - 1].ts, minTs + 1000);
  const span = maxTs - minTs;
  const step = Math.max(1, span / bucketCount);

  const buckets = Array.from({ length: bucketCount }, (_, i) => ({
    index: i,
    startTs: minTs + i * step,
    endTs: minTs + (i + 1) * step,
    ok: 0,
    warn: 0,
    danger: 0,
    total: 0,
  }));

  for (const item of stamped) {
    const idx = Math.min(bucketCount - 1, Math.floor((item.ts - minTs) / step));
    const cls = classifyOutcome(item.ev);
    buckets[idx][cls] += 1;
    buckets[idx].total += 1;
  }
  return buckets;
}

function triggerDownload(filename, content, mime = "application/json") {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// =============================================================================
// VISUALIZATION 1: RESPONSIVE LIVE GOVERNANCE PIPELINE (HTML CARDS + SVG FLOW/RINGS)
// =============================================================================
function RadialGauge({ valueLabel, pct, stroke, textColor, trackBg }) {
  const r = 17;
  const c = 2 * Math.PI * r;
  const clamped = Math.max(0.05, Math.min(1, pct));
  const offset = c * (1 - clamped);
  return h(
    "svg",
    { viewBox: "0 0 44 44", width: 44, height: 44, className: "w-11 h-11 shrink-0 block", "aria-hidden": "true" },
    h("circle", { cx: 22, cy: 22, r, fill: "none", stroke: trackBg, strokeWidth: 4 }),
    h("circle", {
      cx: 22,
      cy: 22,
      r,
      fill: "none",
      stroke,
      strokeWidth: 4,
      strokeDasharray: c,
      strokeDashoffset: offset,
      strokeLinecap: "round",
      transform: "rotate(-90 22 22)",
    }),
    h("text", { x: 22, y: 25.5, textAnchor: "middle", fill: textColor, fontSize: 10, fontWeight: 700 }, valueLabel),
  );
}

function LiveArchitectureDiagram({
  palette,
  workspaceSummary,
  sessionsCount,
  agentsCount,
  runningSlots,
  maxSlots,
  selVerified,
  selTotal,
  selOk,
  hostRuleCount,
  circuitStatus,
  failModeDestructive,
  localScans,
  localMemoriesCount,
  cloudMemoriesCount,
  cloudReachable,
  p50LatencyMs,
  minRedactPolicy,
  onSelectTab,
}) {
  const capPct = maxSlots > 0 ? runningSlots / maxSlots : 0;
  const integrityPct = selTotal > 0 ? selVerified / selTotal : 1;
  const failLabel = failModeDestructive === "fail_closed" ? "Fail-Closed" : "Fail-Open";
  const stage2Ok = selOk && circuitStatus === "CLOSED";
  const [isWide, setIsWide] = useState(() =>
    typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia("(min-width: 960px)").matches
      : true,
  );

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return undefined;
    const mq = window.matchMedia("(min-width: 960px)");
    const onChange = (e) => setIsWide(e.matches);
    setIsWide(mq.matches);
    if (mq.addEventListener) {
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    }
    return undefined;
  }, []);

  return h(
    "div",
    { className: "border border-border bg-card rounded-xl p-4 shadow-none min-h-[228px]" },
    h(
      "div",
      { className: "flex flex-wrap items-center justify-between gap-2 mb-3.5" },
      h(
        "div",
        null,
        h("h2", { className: "text-[14px] font-semibold text-text-strong m-0 flex items-center gap-1.5" }, h(WorkflowIcon, { size: 15, className: "text-accent shrink-0" }), "Live Agent & Memory Governance Flow"),
        h("div", { className: "text-[12px] text-muted" }, "Click any stage to inspect runtime capacity, circuit-breaker policy, or governed memory."),
      ),
      h(
        "div",
        { className: "flex items-center gap-3 text-[11px] text-muted" },
        h("span", { className: "inline-flex items-center gap-1.5" }, h("span", { className: "w-2 h-2 rounded-full", style: { background: palette.okStroke } }), "Verified"),
        h("span", { className: "inline-flex items-center gap-1.5" }, h("span", { className: "w-2 h-2 rounded-full", style: { background: palette.accentStroke } }), "/ ml Control Bus"),
        h("span", { className: "inline-flex items-center gap-1.5" }, h("span", { className: "w-2 h-2 rounded-full", style: { background: palette.mutedStroke } }), "Local Runtime Store"),
      ),
    ),

    // Responsive 3-Stage Pipeline (inline CSS Grid avoids precompiled Tailwind class gaps)
    h(
      "div",
      {
        style: isWide
          ? {
              display: "grid",
              gridTemplateColumns: "minmax(0, 1fr) 34px minmax(0, 1fr) 44px minmax(0, 1fr)",
              alignItems: "stretch",
            }
          : {
              display: "flex",
              flexDirection: "column",
              gap: "12px",
            },
        role: "group",
        "aria-label": "Interactive three-stage governance flow diagram from Kiro Crew Runtime through Security Boundary to Local Store and / ml Cloud Memory",
      },

      // STAGE 1: KIRO CREW RUNTIME
      h(
        "button",
        {
          type: "button",
          onClick: () => onSelectTab("fleet"),
          style: { background: palette.nodeBg, borderColor: palette.nodeStroke },
          className: "w-full h-full min-w-0 text-left rounded-xl p-3.5 border hover:border-accent transition-colors flex flex-col justify-between gap-3 cursor-pointer",
        },
        h(
          "div",
          { className: "flex items-start justify-between gap-3" },
          h(
            "div",
            { className: "min-w-0 flex-1 space-y-1" },
            h("div", { className: "text-[10px] font-bold tracking-wider uppercase text-muted inline-flex items-center gap-1" }, h(CpuIcon, { size: 11, className: "shrink-0" }), "1 · KIRO CREW RUNTIME"),
            h("div", { className: "text-[15px] font-bold text-text-strong leading-tight" }, `${agentsCount} Agents · ${sessionsCount} Sessions`),
            h("div", { className: "text-[11px] text-muted" }, runningSlots > 0 ? `${runningSlots} active lane(s) executing` : `Idle · ${maxSlots} parallel lanes ready`),
          ),
          h(RadialGauge, {
            valueLabel: `${runningSlots}/${maxSlots}`,
            pct: capPct,
            stroke: palette.infoStroke,
            textColor: palette.textStrong,
            trackBg: palette.trackBg,
          }),
        ),
        h(
          "div",
          { className: "pt-2.5 border-t border-border flex items-center justify-between gap-2 text-[11px]" },
          h("span", { className: "text-muted font-mono truncate min-w-0", title: workspaceSummary }, workspaceSummary),
          h("span", { className: "font-semibold shrink-0 inline-flex items-center gap-1", style: { color: palette.accentText } }, "Fleet", h(ArrowRightIcon, { size: 11 })),
        ),
      ),

      // CONNECTOR 1 -> 2
      isWide
        ? h(
            "div",
            { style: { display: "flex", alignItems: "center", justifyContent: "center" }, "aria-hidden": "true" },
            h(
              "svg",
              { viewBox: "0 0 34 24", width: 34, height: 24, style: { width: "34px", height: "24px", overflow: "visible" } },
              h("line", { x1: 2, y1: 12, x2: 24, y2: 12, stroke: palette.okStroke, strokeWidth: 2, strokeDasharray: "4 3" }),
              h("polygon", { points: "23,7.5 32,12 23,16.5", fill: palette.okStroke }),
            ),
          )
        : null,

      // STAGE 2: POLICY & PRETOOLUSE GATE
      h(
        "button",
        {
          type: "button",
          onClick: () => onSelectTab("security"),
          style: {
            background: palette.nodeBg,
            borderColor: stage2Ok ? palette.okBorder : palette.dangerBorder,
          },
          className: "w-full h-full min-w-0 text-left rounded-xl p-3.5 border transition-colors flex flex-col justify-between gap-3 cursor-pointer",
        },
        h(
          "div",
          { className: "flex items-start justify-between gap-3" },
          h(
            "div",
            { className: "min-w-0 flex-1 space-y-1" },
            h(
              "div",
              { className: "text-[10px] font-bold tracking-wider uppercase inline-flex items-center gap-1", style: { color: selOk ? palette.okText : palette.dangerText } },
              h(selOk ? ShieldCheck : ShieldAlert, { size: 11, className: "shrink-0" }),
              "2 · AUDIT LOG & PRETOOLUSE GATE",
            ),
            h("div", { className: "text-[15px] font-bold text-text-strong leading-tight" }, selTotal === 0 && selVerified === 0 && !selOk ? "Host Verification Unavailable" : selOk ? "SHA-256 Log Intact" : "Log Integrity Alert"),
            h("div", { className: "text-[11px] text-muted" }, `${selVerified.toLocaleString()} log entries verified · ${hostRuleCount} host rules`),
          ),
          h(RadialGauge, {
            valueLabel: selOk ? "100%" : selTotal === 0 && selVerified === 0 ? "--" : "!",
            pct: selOk ? integrityPct : 0,
            stroke: selOk ? palette.okStroke : palette.dangerStroke,
            textColor: selOk ? palette.okText : palette.dangerText,
            trackBg: palette.trackBg,
          }),
        ),
        h(
          "div",
          { className: "pt-2.5 border-t border-border flex items-center justify-between gap-2 text-[11px]" },
          h("span", { className: "text-muted font-mono truncate min-w-0" }, `${circuitStatus === "CLOSED" ? "Cloud Link: Healthy" : circuitStatus === "HALF_OPEN" ? "Cloud Link: Recovering" : "Cloud Link: Outage"} · Outage: ${failLabel === "Fail-Closed" ? "Block destructive" : "Allow"}`),
          h("span", { className: "font-semibold shrink-0 inline-flex items-center gap-1", style: { color: palette.accentText } }, "Policy", h(ArrowRightIcon, { size: 11 })),
        ),
      ),

      // DUAL-BRANCH CONNECTOR 2 -> (3A / 3B)
      isWide
        ? h(
            "div",
            { style: { display: "flex", alignItems: "center", justifyContent: "center" }, "aria-hidden": "true" },
            h(
              "svg",
              { viewBox: "0 0 44 160", width: 44, height: 160, style: { width: "44px", height: "100%" }, preserveAspectRatio: "none" },
              h("path", { d: "M 0 68 C 20 68, 20 38, 35 38", fill: "none", stroke: palette.mutedStroke, strokeWidth: 1.75, strokeDasharray: "4 3" }),
              h("polygon", { points: "34,33.5 43,38 34,42.5", fill: palette.mutedStroke }),
              h("path", {
                d: "M 0 92 C 20 92, 20 122, 35 122",
                fill: "none",
                stroke: cloudReachable && circuitStatus === "CLOSED" ? palette.accentStroke : palette.warnStroke,
                strokeWidth: 2.25,
              }),
              h("polygon", {
                points: "34,117.5 43,122 34,126.5",
                fill: cloudReachable && circuitStatus === "CLOSED" ? palette.accentStroke : palette.warnStroke,
              }),
            ),
          )
        : null,

      // STAGE 3 DUAL STACK: LOCAL STORE + / ML GOVERNED MEMORY
      h(
        "div",
        { className: "min-w-0 flex flex-col justify-between gap-2.5" },
        // 3A: LOCAL RUNTIME STORE
        h(
          "button",
          {
            type: "button",
            onClick: () => onSelectTab("memory"),
            style: { background: palette.nodeBg, borderColor: palette.nodeStroke },
            className: "w-full flex-1 text-left rounded-xl p-3 border hover:border-border-strong transition-colors cursor-pointer space-y-1",
          },
          h("div", { className: "text-[10px] font-bold tracking-wider uppercase text-muted inline-flex items-center gap-1" }, h(HardDriveIcon, { size: 11, className: "shrink-0" }), "3A · LOCAL RUNTIME STORE"),
          h("div", { className: "text-[13px] font-bold text-text-strong leading-tight" }, `${localMemoriesCount} active · ${localScans} SQLite scans`),
          h("div", { className: "text-[11px] text-muted truncate" }, "Host SQLite semantic & episodic index"),
        ),
        // 3B: / ML GOVERNED MEMORY
        h(
          "button",
          {
            type: "button",
            onClick: () => onSelectTab("memory"),
            style: {
              background: cloudReachable ? palette.accentBg : palette.warnBg,
              borderColor: cloudReachable ? palette.accentBorder : palette.warnBorder,
            },
            className: "w-full flex-1 text-left rounded-xl p-3 border transition-colors cursor-pointer space-y-1",
          },
          h(
            "div",
            { className: "text-[10px] font-bold tracking-wider uppercase inline-flex items-center gap-1", style: { color: cloudReachable ? palette.accentText : palette.warnText } },
            h(CloudIcon, { size: 11, className: "shrink-0" }),
            "3B · / ML GOVERNED MEMORY",
          ),
          h(
            "div",
            { className: "text-[13px] font-bold text-text-strong leading-tight" },
            cloudReachable ? `${cloudMemoriesCount} rules · p50 ${p50LatencyMs ?? "-"} ms` : "Connect API Key",
          ),
          h(
            "div",
            { className: "flex items-center justify-between gap-2 text-[11px]" },
            h("span", { className: "text-muted truncate min-w-0" }, `Floor: ${minRedactPolicy}`),
            h("span", { className: "font-semibold shrink-0 inline-flex items-center gap-1", style: { color: cloudReachable ? palette.accentText : palette.warnText } }, "Ledger", h(ArrowRightIcon, { size: 11 })),
          ),
        ),
      ),
    ),
  );
}

// =============================================================================
// SVG VISUALIZATION 2: LIVE 16-BUCKET STACKED ACTIVITY PULSE TIMELINE
// =============================================================================
function ActivityTimelineChart({
  events,
  timeRange,
  onChangeTimeRange,
  hideAuthNoise,
  onToggleAuthNoise,
  hiddenPingCount,
  palette,
  selectedBucket,
  onSelectBucket,
}) {
  const buckets = useMemo(() => buildTimeBuckets(events, 16), [events]);
  const [hovered, setHovered] = useState(null);
  const maxTotal = useMemo(() => Math.max(1, ...buckets.map((b) => b.total)), [buckets]);
  const activeInfo = hovered !== null ? buckets[hovered] : selectedBucket !== null ? buckets[selectedBucket] : null;

  return h(
    "div",
    { className: "border border-border bg-card rounded-xl p-4 shadow-none flex flex-col justify-between gap-3 min-h-[224px]" },
    h(
      "div",
      { className: "flex flex-wrap items-start justify-between gap-2" },
      h(
        "div",
        { className: "min-w-0" },
        h("h3", { className: "text-[13px] font-semibold text-text-strong m-0 flex items-center gap-1.5" }, h(Activity, { size: 14, className: "text-accent" }), `Audit Pulse (${events.length} ${hideAuthNoise ? "signals" : "events"})`),
        h(
          "div",
          { className: "text-[11px] text-muted mt-0.5 min-h-[16px]" },
          activeInfo
            ? `${fmtShortTime(activeInfo.startTs / 1000)} - ${fmtShortTime(activeInfo.endTs / 1000)}: ${activeInfo.ok} ok · ${activeInfo.warn} advisory · ${activeInfo.danger} denied`
            : "Click any bar to cross-filter the Flight Recorder below.",
        ),
      ),
      h(
        "div",
        { className: "flex flex-wrap items-center gap-1" },
        ...[
          { id: "15m", label: "15m" },
          { id: "1h", label: "1h" },
          { id: "24h", label: "24h" },
          { id: "all", label: "Latest 500" },
        ].map((tr) =>
          h(
            "button",
            {
              key: tr.id,
              type: "button",
              "aria-pressed": timeRange === tr.id,
              onClick: () => onChangeTimeRange(tr.id),
              style: timeRange === tr.id ? { color: palette.accentText, background: palette.accentBg, borderColor: palette.accentBorder } : undefined,
              className: `px-1.5 py-0.5 rounded text-[10px] cursor-pointer border ${
                timeRange === tr.id ? "font-semibold" : "bg-bg-elevated text-muted border-border hover:text-text"
              }`,
            },
            tr.label,
          ),
        ),
        selectedBucket !== null
          ? h(
              "button",
              {
                type: "button",
                onClick: () => onSelectBucket(null),
                className: "text-[10px] px-1.5 py-0.5 rounded border border-border bg-bg-elevated text-text cursor-pointer inline-flex items-center gap-1",
              },
              h(CloseIcon, { size: 10 }),
              "Clear slice",
            )
          : null,
      ),
    ),
    h(
      "svg",
      {
        viewBox: "0 0 480 124",
        width: 480,
        height: 124,
        className: "w-full h-auto block",
        role: "group",
        "aria-label": "Stacked bar chart of Kiro Crew audit events grouped into 16 time intervals",
      },
      h("line", { x1: 28, y1: 16, x2: 472, y2: 16, stroke: palette.trackBg, strokeWidth: 1, strokeDasharray: "3 3", "aria-hidden": "true" }),
      h("line", { x1: 28, y1: 58, x2: 472, y2: 58, stroke: palette.trackBg, strokeWidth: 1, strokeDasharray: "3 3", "aria-hidden": "true" }),
      h("line", { x1: 28, y1: 100, x2: 472, y2: 100, stroke: palette.nodeStroke, strokeWidth: 1, "aria-hidden": "true" }),
      h("text", { key: "yMax", x: 24, y: 19, textAnchor: "end", fill: palette.textMuted, fontSize: 9, "aria-hidden": "true" }, String(maxTotal)),
      h("text", { key: "yMid", x: 24, y: 61, textAnchor: "end", fill: palette.textMuted, fontSize: 9, "aria-hidden": "true" }, String(Math.round(maxTotal / 2))),
      h("text", { key: "y0", x: 24, y: 103, textAnchor: "end", fill: palette.textMuted, fontSize: 9, "aria-hidden": "true" }, "0"),
      ...(buckets.length === 0
        ? [h("text", { key: "empty", x: 250, y: 62, textAnchor: "middle", fill: palette.textMuted, fontSize: 11 }, "No events in selected window")]
        : [
            ...buckets.map((b, i) => {
              const slotW = 444 / buckets.length;
              const barW = Math.max(10, slotW - 7);
              const x = 28 + i * slotW + 3.5;
              const plotH = 84;
              const okH = (b.ok / maxTotal) * plotH;
              const warnH = (b.warn / maxTotal) * plotH;
              const dangerH = (b.danger / maxTotal) * plotH;
              const yOk = 100 - okH;
              const yWarn = yOk - warnH;
              const yDanger = yWarn - dangerH;
              const isSel = selectedBucket === i;

              return h(
                "g",
                {
                  key: i,
                  role: "button",
                  tabIndex: 0,
                  "aria-pressed": isSel,
                  "aria-label": `Time slice ${i + 1}: ${b.total} events (${b.ok} ok, ${b.warn} advisory, ${b.danger} denied)`,
                  style: { cursor: "pointer" },
                  onMouseEnter: () => setHovered(i),
                  onMouseLeave: () => setHovered(null),
                  onClick: () => onSelectBucket(isSel ? null : i),
                  onKeyDown: (e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSelectBucket(isSel ? null : i);
                    }
                  },
                },
                h("rect", {
                  x: x - 2,
                  y: 12,
                  width: barW + 4,
                  height: 90,
                  rx: 4,
                  fill: isSel ? palette.accentBg : hovered === i ? palette.nodeBg : "transparent",
                  stroke: isSel ? palette.accentBorder : "none",
                }),
                okH > 0 ? h("rect", { x, y: yOk, width: barW, height: Math.max(2, okH), rx: 2, fill: palette.okStroke }) : null,
                warnH > 0 ? h("rect", { x, y: yWarn, width: barW, height: Math.max(2, warnH), rx: 2, fill: palette.warnStroke }) : null,
                dangerH > 0 ? h("rect", { x, y: yDanger, width: barW, height: Math.max(2, dangerH), rx: 2, fill: palette.dangerStroke }) : null,
              );
            }),
            h("text", { key: "t0", x: 28, y: 117, fill: palette.textMuted, fontSize: 10, "aria-hidden": "true" }, fmtShortTime(buckets[0].startTs / 1000)),
            h("text", { key: "tm", x: 240, y: 117, textAnchor: "middle", fill: palette.textMuted, fontSize: 10, "aria-hidden": "true" }, `Peak: ${maxTotal}/slice`),
            h("text", { key: "t1", x: 472, y: 117, textAnchor: "end", fill: palette.textMuted, fontSize: 10, "aria-hidden": "true" }, fmtShortTime(buckets[buckets.length - 1].endTs / 1000)),
          ]),
    ),
    h(
      "div",
      { className: "flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted" },
      h(
        "div",
        { className: "flex flex-wrap items-center gap-3" },
        h("span", { className: "inline-flex items-center gap-1.5" }, h("span", { className: "w-2.5 h-2.5 rounded-sm", style: { background: palette.okStroke } }), "Healthy"),
        h("span", { className: "inline-flex items-center gap-1.5" }, h("span", { className: "w-2.5 h-2.5 rounded-sm", style: { background: palette.warnStroke } }), "Advisory"),
        h("span", { className: "inline-flex items-center gap-1.5" }, h("span", { className: "w-2.5 h-2.5 rounded-sm", style: { background: palette.dangerStroke } }), "Denied / Error"),
      ),
      h(
        "button",
        {
          type: "button",
          "aria-pressed": hideAuthNoise,
          onClick: onToggleAuthNoise,
          className: "text-[10px] px-2 py-0.5 rounded border cursor-pointer inline-flex items-center gap-1",
          style: hideAuthNoise
            ? { color: palette.accentText, background: palette.accentBg, borderColor: palette.accentBorder }
            : { borderColor: palette.nodeStroke, background: "transparent", color: palette.textMuted },
        },
        h(hideAuthNoise ? EyeOffIcon : Eye, { size: 10 }),
        hideAuthNoise ? `Excluding ${hiddenPingCount} auth pings` : "Including auth pings",
      ),
    ),
  );
}

// =============================================================================
// SVG VISUALIZATION 3: SIGNAL COMPOSITION DONUT + DEFENSE & LATENCY STACK
// =============================================================================
function CompositionAndDefenseCard({
  events,
  securityControls,
  latencyStats,
  circuitStatus,
  gateMetrics,
  activeEventFilter,
  onSelectFilter,
  palette,
  cloudReachable,
  onOpenSecurity,
}) {
  const counts = useMemo(() => {
    let apiCount = 0;
    let toolCount = 0;
    let govCount = 0;
    for (const ev of events) {
      const t = String(ev.event_type || "").toLowerCase();
      if (t === "tool_invocation") toolCount += 1;
      else if (t === "governance_decision") govCount += 1;
      else apiCount += 1;
    }
    return { apiCount, toolCount, govCount, total: Math.max(1, apiCount + toolCount + govCount), rawTotal: events.length };
  }, [events]);

  const layers = useMemo(() => {
    const fsKeys = new Set(["sensitive_paths", "write_protected_paths", "denied_commands", "suspicious_patterns"]);
    let fsRules = 0;
    let boundaryRules = 0;
    for (const c of securityControls) {
      const n = Number(c.count || 0);
      if (fsKeys.has(c.key)) fsRules += n;
      else boundaryRules += n;
    }
    return { fsRules, boundaryRules };
  }, [securityControls]);

  const r = 36;
  const circ = 2 * Math.PI * r;
  const segs = [
    { id: "all", label: "API Access", val: counts.apiCount, color: palette.infoStroke },
    { id: "tools", label: "Tool Calls", val: counts.toolCount, color: palette.accentStroke },
    { id: "governance", label: "Governance", val: counts.govCount, color: palette.okStroke },
  ];
  let acc = 0;

  return h(
    "div",
    { className: "border border-border bg-card rounded-xl p-4 shadow-none flex flex-col justify-between gap-3 min-h-[224px]" },
    h(
      "div",
      { className: "flex items-center justify-between gap-2" },
      h("h3", { className: "text-[13px] font-semibold text-text-strong m-0 flex items-center gap-1.5" }, h(Layers, { size: 14, className: "text-accent" }), "Signal Mix & Enforcement SLOs"),
      h(
        "button",
        {
          type: "button",
          onClick: onOpenSecurity,
          className: "text-[11px] text-accent bg-transparent border-0 cursor-pointer font-medium p-0 inline-flex items-center gap-1",
        },
        `Inspect ${securityControls.length + 3} controls`,
        h(ArrowRightIcon, { size: 11 }),
      ),
    ),
    h(
      "div",
      { className: "flex items-center gap-5" },
      h(
        "svg",
        { viewBox: "0 0 100 100", width: 96, height: 96, className: "w-24 h-24 shrink-0", role: "img", "aria-label": `Event composition donut across ${counts.rawTotal} events` },
        h("circle", { cx: 50, cy: 50, r, fill: "none", stroke: palette.trackBg, strokeWidth: 11 }),
        ...segs.map((seg) => {
          const frac = seg.val / counts.total;
          const len = frac * circ;
          const offset = -acc * circ;
          acc += frac;
          if (seg.val <= 0) return null;
          return h("circle", {
            key: seg.label,
            cx: 50,
            cy: 50,
            r,
            fill: "none",
            stroke: seg.color,
            strokeWidth: 11,
            strokeDasharray: `${len} ${circ - len}`,
            strokeDashoffset: offset,
            transform: "rotate(-90 50 50)",
          });
        }),
        h("text", { x: 50, y: 47, textAnchor: "middle", fill: palette.textStrong, fontSize: counts.rawTotal >= 1000 ? 13 : 16, fontWeight: 700 }, String(counts.rawTotal)),
        h("text", { x: 50, y: 60, textAnchor: "middle", fill: palette.textMuted, fontSize: 9 }, "SIGNALS"),
      ),
      h(
        "div",
        { className: "flex-1 min-w-0 space-y-2.5" },
        h(
          "div",
          { style: { display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "6px" }, className: "text-[11px]" },
          ...segs.map((seg) => {
            const isSelected = activeEventFilter === seg.id && seg.id !== "all";
            return h(
              "button",
              {
                key: seg.label,
                type: "button",
                onClick: () => onSelectFilter(isSelected ? "all" : seg.id),
                style: isSelected ? { background: palette.accentBg, borderColor: palette.accentBorder } : { background: "transparent", borderColor: "transparent" },
                className: "min-w-0 text-left rounded-md px-1.5 py-1 border cursor-pointer hover:bg-bg-elevated transition-colors",
                title: `Filter Flight Recorder by ${seg.label}`,
              },
              h(
                "div",
                { className: "flex items-center gap-1 text-muted truncate" },
                h("span", { className: "w-2 h-2 rounded-full shrink-0", style: { background: seg.color } }),
                seg.label,
              ),
              h("div", { className: "font-mono font-bold text-text-strong text-[13px]" }, `${seg.val}`),
            );
          }),
        ),
        h(
          "div",
          { className: "space-y-1.5 pt-1.5 border-t border-border text-[11px]" },
          h(
            "div",
            { className: "flex items-center justify-between gap-2" },
            h("span", { className: "text-muted inline-flex items-center gap-1" }, h(ShieldCheck, { size: 11, className: "shrink-0" }), "L1/L2 Host Defense"),
            h("span", { className: "font-mono text-text-strong font-medium" }, `${layers.fsRules} FS · ${layers.boundaryRules} boundary`),
          ),
          h(
            "div",
            { className: "flex items-center justify-between gap-2" },
            h("span", { className: "text-muted inline-flex items-center gap-1" }, h(TimerIcon, { size: 11, className: "shrink-0" }), "L3 / ml Latency (p50 / p95)"),
            h("span", { className: "font-mono text-text-strong font-medium" }, latencyStats?.p50Ms != null ? `${latencyStats.p50Ms} ms / ${latencyStats.p95Ms} ms` : "-"),
          ),
          h(
            "div",
            { className: "flex items-center justify-between gap-2" },
            h("span", { className: "text-muted inline-flex items-center gap-1" }, h(ShieldBanIcon, { size: 11, className: "shrink-0" }), "Circuit & Gate Blocks"),
            h(
              "span",
              { className: "font-mono font-semibold", style: { color: cloudReachable && circuitStatus === "CLOSED" ? palette.okText : palette.warnText } },
              cloudReachable ? `${circuitStatus} · ${gateMetrics?.gateBlocks || 0} blk` : "Disconnected",
            ),
          ),
        ),
      ),
    ),
  );
}

// =============================================================================
// VISUALIZATION 4: MULTI-TRACK SWIMLANE BLACK-BOX FLIGHT RECORDER + PATTERNS
// =============================================================================
const SWIMLANES = [
  { id: "tools", label: "Agent & Tools", short: "Tools / Hooks" },
  { id: "governance", label: "Governance & Gate", short: "Governance" },
  { id: "host", label: "Host & Auth", short: "Host / CLI" },
  { id: "api", label: "Dashboard API", short: "API" },
];

function classifySwimlane(ev) {
  const t = String(ev?.event_type || "").toLowerCase();
  const src = String(ev?.source || "").toLowerCase();
  const op = String(ev?.operation || "").toLowerCase();
  if (t === "governance_decision" || src === "ws_event_scope" || op.startsWith("sel.")) return "governance";
  if (t === "tool_invocation" || src === "hooks" || Boolean(ev?.agent)) return "tools";
  if (src === "host" || src === "cli" || src === "refresh_tokens" || src === "local-bootstrap") return "host";
  return "api";
}

function severityRank(cls) {
  return cls === "danger" ? 3 : cls === "warn" ? 2 : 1;
}

function formatClusterBreakdown(c) {
  if (!c) return "";
  const parts = [];
  if (c.counts.danger > 0) parts.push(`${c.counts.danger} denied/error`);
  if (c.counts.warn > 0) parts.push(`${c.counts.warn} advisory`);
  if (c.counts.ok > 0) parts.push(`${c.counts.ok} healthy`);
  return parts.join(", ");
}

function SwimlaneFlightRecorder({ events, palette, onReplayInGate, onDraftRule }) {
  const [hoveredClusterKey, setHoveredClusterKey] = useState("");
  const [selectedClusterKey, setSelectedClusterKey] = useState("");
  const [selectedEventIdx, setSelectedEventIdx] = useState(0);

  const model = useMemo(() => {
    const stamped = events
      .map((ev) => ({
        ev,
        ts: new Date(ev.timestamp || 0).getTime(),
        lane: classifySwimlane(ev),
        cls: classifyOutcome(ev),
      }))
      .filter((x) => Number.isFinite(x.ts) && x.ts > 0)
      .sort((a, b) => a.ts - b.ts);

    const laneCounts = { tools: 0, governance: 0, host: 0, api: 0 };
    if (stamped.length === 0) {
      return { clusters: [], laneCounts, minTs: 0, maxTs: 0, slotCount: 28, latestAnomalyKey: "" };
    }

    const minTs = stamped[0].ts;
    const maxTs = Math.max(stamped[stamped.length - 1].ts, minTs + 1000);
    const span = maxTs - minTs;
    const slotCount = 28;
    const step = span / slotCount;
    const clusterMap = new Map();

    for (const item of stamped) {
      laneCounts[item.lane] = (laneCounts[item.lane] || 0) + 1;
      const slot = Math.min(slotCount - 1, Math.floor((item.ts - minTs) / step));
      const key = `${item.lane}:${slot}`;
      let c = clusterMap.get(key);
      if (!c) {
        c = {
          key,
          lane: item.lane,
          slot,
          startTs: minTs + slot * step,
          endTs: minTs + (slot + 1) * step,
          worstCls: item.cls,
          counts: { ok: 0, warn: 0, danger: 0 },
          events: [],
        };
        clusterMap.set(key, c);
      }
      c.events.push(item.ev);
      c.counts[item.cls] += 1;
      if (severityRank(item.cls) > severityRank(c.worstCls)) {
        c.worstCls = item.cls;
      }
    }

    for (const c of clusterMap.values()) {
      c.events.sort((a, b) => severityRank(classifyOutcome(b)) - severityRank(classifyOutcome(a)));
    }
    const clusters = Array.from(clusterMap.values()).sort((a, b) => severityRank(a.worstCls) - severityRank(b.worstCls));
    const anomalies = clusters
      .filter((c) => c.worstCls === "danger" || c.worstCls === "warn")
      .sort((a, b) => severityRank(b.worstCls) - severityRank(a.worstCls) || b.slot - a.slot);
    const latestAnomalyKey = anomalies[0]?.key || clusters[clusters.length - 1]?.key || "";
    return { clusters, laneCounts, minTs, maxTs, slotCount, latestAnomalyKey };
  }, [events]);

  const clusterByKey = useMemo(() => {
    const m = new Map();
    for (const c of model.clusters) m.set(c.key, c);
    return m;
  }, [model.clusters]);

  const activeCluster = selectedClusterKey ? clusterByKey.get(selectedClusterKey) || null : null;
  const hoveredCluster = hoveredClusterKey ? clusterByKey.get(hoveredClusterKey) || null : null;
  const inspectedEvents = activeCluster ? activeCluster.events : [];
  const safeIdx = Math.min(selectedEventIdx, Math.max(0, inspectedEvents.length - 1));
  const activeEvent = inspectedEvents[safeIdx] || null;

  const plotLeft = 152;
  const plotRight = 902;
  const plotW = plotRight - plotLeft;
  const laneH = 44;
  const topPad = 14;
  const axisY = topPad + SWIMLANES.length * laneH + 6;
  const svgH = axisY + 22;

  const laneColor = (laneId) =>
    laneId === "tools"
      ? palette.accentStroke
      : laneId === "governance"
        ? palette.okStroke
        : laneId === "host"
          ? palette.infoStroke
          : palette.mutedStroke;

  const clusterX = (slot) => plotLeft + ((slot + 0.5) / model.slotCount) * plotW;
  const laneY = (laneId) => {
    const idx = SWIMLANES.findIndex((l) => l.id === laneId);
    return topPad + idx * laneH + laneH / 2;
  };

  const ticks = useMemo(() => {
    if (!model.minTs || !model.maxTs) return [];
    return [0, 0.25, 0.5, 0.75, 1].map((f) => ({
      x: plotLeft + f * plotW,
      label: fmtShortTime((model.minTs + f * (model.maxTs - model.minTs)) / 1000),
    }));
  }, [model.minTs, model.maxTs, plotW]);

  const hudCluster = hoveredCluster || activeCluster;
  const tooltipCluster = hoveredCluster;

  return h(
    "div",
    { className: "space-y-3" },

    // ALWAYS-VISIBLE VISUAL SYMBOL KEY BAR (never overwritten on hover/selection!)
    h(
      "div",
      { className: "flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-bg-elevated border border-border text-[11px]" },
      h(
        "div",
        { className: "flex flex-wrap items-center gap-x-4 gap-y-1.5 text-muted" },
        // 1. Healthy symbol
        h(
          "span",
          { className: "inline-flex items-center gap-1.5" },
          h(
            "svg",
            { viewBox: "0 0 16 16", width: 14, height: 14, className: "shrink-0", "aria-hidden": "true" },
            h("circle", { cx: 8, cy: 8, r: 6, fill: palette.okStroke }),
          ),
          h("strong", { className: "text-text-strong font-medium" }, "Healthy"),
          h("span", null, "(ok / allowed)"),
        ),
        // 2. Advisory symbol
        h(
          "span",
          { className: "inline-flex items-center gap-1.5" },
          h(
            "svg",
            { viewBox: "0 0 16 16", width: 14, height: 14, className: "shrink-0", "aria-hidden": "true" },
            h("rect", { x: 1.5, y: 1.5, width: 13, height: 13, rx: 4.5, fill: palette.warnStroke }),
            h("text", { x: 8, y: 11.5, textAnchor: "middle", fill: "#ffffff", fontSize: 10, fontWeight: 700 }, "!"),
          ),
          h("strong", { className: "text-text-strong font-medium" }, "Advisory"),
          h("span", null, "(no_token / signed_out)"),
        ),
        // 3. Denied / Error symbol
        h(
          "span",
          { className: "inline-flex items-center gap-1.5" },
          h(
            "svg",
            { viewBox: "0 0 16 16", width: 14, height: 14, className: "shrink-0", "aria-hidden": "true" },
            h("rect", { x: 1.5, y: 1.5, width: 13, height: 13, rx: 2, fill: palette.dangerStroke }),
            h("text", { x: 8, y: 11.5, textAnchor: "middle", fill: "#ffffff", fontSize: 10.5, fontWeight: 700 }, "x"),
          ),
          h("strong", { className: "text-text-strong font-medium" }, "Denied / Error"),
        ),
        // 4. Burst number explanation
        h(
          "span",
          { className: "inline-flex items-center gap-1.5" },
          h(
            "svg",
            { viewBox: "0 0 20 16", width: 18, height: 14, className: "shrink-0", "aria-hidden": "true" },
            h("rect", { x: 1, y: 1, width: 18, height: 14, rx: 7, fill: "none", stroke: palette.textMuted, strokeWidth: 1.25 }),
            h("text", { x: 10, y: 11, textAnchor: "middle", fill: palette.textStrong, fontSize: 9, fontWeight: 700 }, "4"),
          ),
          h("span", null, "Number = events in time slice (color = worst outcome)"),
        ),
      ),
      model.latestAnomalyKey
        ? h(
            "button",
            {
              type: "button",
              onClick: () => {
                setSelectedClusterKey(model.latestAnomalyKey);
                setSelectedEventIdx(0);
              },
              className: "text-[11px] text-accent bg-transparent border-0 p-0 cursor-pointer font-medium shrink-0 inline-flex items-center gap-1",
            },
            h(AlertOctagonIcon, { size: 11 }),
            "Inspect latest anomaly",
            h(ArrowRightIcon, { size: 11 }),
          )
        : null,
    ),

    // Multi-Track Swimlane SVG Canvas
    h(
      "div",
      { className: "border border-border rounded-lg overflow-hidden bg-bg-elevated/40" },
      h(
        "svg",
        {
          viewBox: `0 0 920 ${svgH}`,
          width: 920,
          height: svgH,
          className: "w-full h-auto block select-none",
          role: "group",
          "aria-label": "Multi-track swimlane flight recorder timeline across Agent and Tools, Governance and Gate, Host and Auth, and Dashboard API",
        },
        // Horizontal Swimlane Tracks & Labels
        ...SWIMLANES.map((lane, idx) => {
          const y0 = topPad + idx * laneH;
          const cy = y0 + laneH / 2;
          const count = model.laneCounts[lane.id] || 0;
          return h(
            "g",
            { key: lane.id, "aria-hidden": "true" },
            idx % 2 === 1 ? h("rect", { x: 0, y: y0, width: 920, height: laneH, fill: palette.nodeBg }) : null,
            h("line", { x1: plotLeft, y1: cy, x2: plotRight, y2: cy, stroke: palette.trackBg, strokeWidth: 1.25 }),
            h("line", { x1: 0, y1: y0 + laneH, x2: 920, y2: y0 + laneH, stroke: palette.trackBg, strokeWidth: 0.75 }),
            h("circle", { cx: 14, cy, r: 3.5, fill: laneColor(lane.id) }),
            h("text", { x: 24, y: cy - 2, fill: palette.textStrong, fontSize: 11, fontWeight: 600 }, lane.label),
            h("text", { x: 24, y: cy + 11, fill: palette.textMuted, fontSize: 9.5 }, `${count} event${count === 1 ? "" : "s"}`),
          );
        }),

        // Vertical Subtle Gridlines & Time Axis
        ...ticks.map((t, idx) =>
          h(
            "g",
            { key: idx, "aria-hidden": "true" },
            h("line", { x1: t.x, y1: topPad, x2: t.x, y2: axisY - 4, stroke: palette.trackBg, strokeWidth: 1, strokeDasharray: "2 3" }),
            h(
              "text",
              {
                x: t.x,
                y: axisY + 12,
                textAnchor: idx === 0 ? "start" : idx === ticks.length - 1 ? "end" : "middle",
                fill: palette.textMuted,
                fontSize: 10,
              },
              t.label,
            ),
          ),
        ),

        // Cross-lane hover / selection vertical crosshair (simultaneous cross-subsystem causality)
        hudCluster
          ? h("line", {
              x1: clusterX(hudCluster.slot),
              y1: topPad,
              x2: clusterX(hudCluster.slot),
              y2: axisY - 4,
              stroke: palette.accentStroke,
              strokeWidth: 1.25,
              strokeDasharray: "3 2",
              "aria-hidden": "true",
            })
          : null,

        // Empty state
        model.clusters.length === 0
          ? h("text", { x: plotLeft + plotW / 2, y: topPad + 88, textAnchor: "middle", fill: palette.textMuted, fontSize: 12 }, "No events match the active filters.")
          : null,

        // Interactive Event / Burst Markers (Unified 3-Symbol Grammar: Green Circle | Amber Rounded Badge | Red Square Badge)
        ...model.clusters.map((c) => {
          const cx = clusterX(c.slot);
          const cy = laneY(c.lane);
          const n = c.events.length;
          const isSel = selectedClusterKey === c.key;
          const isHov = hoveredClusterKey === c.key;
          const fill =
            c.worstCls === "danger"
              ? palette.dangerStroke
              : c.worstCls === "warn"
                ? palette.warnStroke
                : palette.okStroke;
          const laneLbl = SWIMLANES.find((l) => l.id === c.lane)?.label || c.lane;
          const breakdown = formatClusterBreakdown(c);
          const glyph = n > 1 ? String(n) : c.worstCls === "danger" ? "x" : c.worstCls === "warn" ? "!" : "";
          const ariaLabel = `${n} event${n === 1 ? "" : "s"} on ${laneLbl} at ${fmtShortTime(c.startTs / 1000)}: ${breakdown}`;

          const w = n >= 10 ? 22 : n > 1 ? 18 : 15;
          const halfW = w / 2;
          const rx = c.worstCls === "danger" ? 2.5 : c.worstCls === "warn" ? 5 : 9;

          return h(
            "g",
            {
              key: c.key,
              role: "button",
              tabIndex: 0,
              "aria-pressed": isSel,
              "aria-label": ariaLabel,
              style: { cursor: "pointer" },
              onMouseEnter: () => setHoveredClusterKey(c.key),
              onMouseLeave: () => setHoveredClusterKey(""),
              onClick: () => {
                setSelectedClusterKey(c.key);
                setSelectedEventIdx(0);
              },
              onKeyDown: (e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setSelectedClusterKey(c.key);
                  setSelectedEventIdx(0);
                }
              },
            },
            // Invisible hit target
            h("rect", { x: cx - 12, y: cy - 16, width: 24, height: 32, fill: "transparent" }),
            // Subtle danger attention ring or active selection halo
            isSel || isHov
              ? h("rect", {
                  x: cx - halfW - 3.5,
                  y: cy - 11.5,
                  width: w + 7,
                  height: 23,
                  rx: rx + 3,
                  fill: palette.accentBg,
                  stroke: palette.accentStroke,
                  strokeWidth: isSel ? 1.75 : 1,
                })
              : c.worstCls === "danger"
                ? h("rect", {
                    x: cx - halfW - 2,
                    y: cy - 10,
                    width: w + 4,
                    height: 20,
                    rx: rx + 1.5,
                    fill: "none",
                    stroke: palette.dangerBorder,
                    strokeWidth: 1.25,
                  })
                : null,
            // Unified shape: Healthy = circle (small dot if 1, numbered circle if >1); Advisory = amber rounded badge; Danger = red sharp badge
            n === 1 && c.worstCls === "ok"
              ? h("circle", { cx, cy, r: 5, fill })
              : h(
                  "g",
                  null,
                  h("rect", {
                    x: cx - halfW,
                    y: cy - 8,
                    width: w,
                    height: 16,
                    rx,
                    fill,
                  }),
                  h(
                    "text",
                    {
                      x: cx,
                      y: cy + 3.5,
                      textAnchor: "middle",
                      fill: "#ffffff",
                      fontSize: n > 1 ? 9.5 : 10,
                      fontWeight: 700,
                      "aria-hidden": n === 1 ? "true" : undefined,
                    },
                    glyph,
                  ),
                ),
          );
        }),

        // In-Canvas Floating Hover Tooltip (anchored directly beside hovered symbol, zero guessing!)
        tooltipCluster
          ? (() => {
              const cx = clusterX(tooltipCluster.slot);
              const cy = laneY(tooltipCluster.lane);
              const tipW = 246;
              const tipH = 54;
              const tipX = Math.max(plotLeft + 4, Math.min(plotRight - tipW - 4, cx - tipW / 2));
              const showAbove = cy > topPad + tipH + 14;
              const tipY = showAbove ? cy - tipH - 14 : cy + 16;
              const laneLbl = SWIMLANES.find((l) => l.id === tooltipCluster.lane)?.label || tooltipCluster.lane;
              const topEv = tooltipCluster.events[0];
              const topOp = `${topEv?.outcome || "ok"} · ${humanizeOperation(topEv)}`.slice(0, 34);
              const breakdown = formatClusterBreakdown(tooltipCluster).slice(0, 36);
              return h(
                "g",
                { "aria-hidden": "true", style: { pointerEvents: "none" } },
                h("rect", {
                  x: tipX,
                  y: tipY,
                  width: tipW,
                  height: tipH,
                  rx: 8,
                  fill: "#111827",
                  stroke: palette.accentBorder,
                  strokeWidth: 1,
                  opacity: 0.96,
                }),
                h("text", { x: tipX + 10, y: tipY + 16, fill: "#ffffff", fontSize: 10.5, fontWeight: 700 }, `${laneLbl} · ${fmtShortTime(tooltipCluster.startTs / 1000)}`),
                h("text", { x: tipX + 10, y: tipY + 31, fill: "#e5e7eb", fontSize: 10 }, breakdown),
                h("text", { x: tipX + 10, y: tipY + 45, fill: "#cbd5e1", fontSize: 9.5 }, topOp),
              );
            })()
          : null,
      ),
    ),

    // Pinned Forensic Inspector Card (exact breakdown + clickable event chips inside burst!)
    activeCluster && activeEvent
      ? h(
          "div",
          { className: "border rounded-lg p-3.5 bg-bg-elevated space-y-2.5", style: { borderColor: palette.accentBorder } },
          h(
            "div",
            { className: "flex flex-wrap items-center justify-between gap-2" },
            h(
              "div",
              { className: "flex flex-wrap items-center gap-2" },
              h(Pill, { tone: classifyOutcome(activeEvent), palette }, String(activeEvent.outcome || "ok")),
              h("span", { className: "text-[13px] font-semibold text-text-strong" }, humanizeOperation(activeEvent)),
              h("span", { className: "font-mono text-[11px] text-muted" }, fmtShortTime(activeEvent.timestamp)),
              inspectedEvents.length > 1
                ? h(Pill, { tone: "muted", palette }, `Slice: ${formatClusterBreakdown(activeCluster)}`)
                : null,
            ),
            h(
              "div",
              { className: "flex items-center gap-1.5" },
              inspectedEvents.length > 1
                ? h(
                    "div",
                    { className: "inline-flex items-center gap-1 mr-1 text-[11px] font-mono text-muted" },
                    h(
                      "button",
                      {
                        type: "button",
                        disabled: safeIdx <= 0,
                        onClick: () => setSelectedEventIdx((i) => Math.max(0, i - 1)),
                        className: "px-1.5 py-0.5 rounded border border-border bg-card text-text cursor-pointer disabled:opacity-40",
                      },
                      "Prev",
                    ),
                    h("span", null, `${safeIdx + 1}/${inspectedEvents.length}`),
                    h(
                      "button",
                      {
                        type: "button",
                        disabled: safeIdx >= inspectedEvents.length - 1,
                        onClick: () => setSelectedEventIdx((i) => Math.min(inspectedEvents.length - 1, i + 1)),
                        className: "px-1.5 py-0.5 rounded border border-border bg-card text-text cursor-pointer disabled:opacity-40",
                      },
                      "Next",
                    ),
                  )
                : null,
              h(
                "button",
                {
                  type: "button",
                  onClick: () => onReplayInGate(activeEvent),
                  className: "px-2.5 py-1 rounded border border-border bg-card text-text text-[11px] font-medium cursor-pointer inline-flex items-center gap-1",
                },
                h(Play, { size: 11 }),
                "Preview tool decision",
              ),
              h(
                "button",
                {
                  type: "button",
                  onClick: () => onDraftRule(activeEvent),
                  className: "px-2.5 py-1 rounded bg-accent text-white text-[11px] font-medium border-0 cursor-pointer inline-flex items-center gap-1",
                },
                h(ShieldCheck, { size: 11 }),
                "Draft & Backtest Rule",
              ),
              h(
                "button",
                {
                  type: "button",
                  onClick: () => setSelectedClusterKey(""),
                  className: "px-2 py-1 rounded border border-border bg-transparent text-muted hover:text-text text-[11px] cursor-pointer inline-flex items-center gap-1",
                },
                h(CloseIcon, { size: 11 }),
                "Close",
              ),
            ),
          ),
          // Clickable mini event selector strip when multiple events share this time slice
          inspectedEvents.length > 1
            ? h(
                "div",
                { className: "flex flex-wrap items-center gap-1" },
                ...inspectedEvents.slice(0, 12).map((ev, idx) => {
                  const evCls = classifyOutcome(ev);
                  const dotColor = evCls === "danger" ? palette.dangerStroke : evCls === "warn" ? palette.warnStroke : palette.okStroke;
                  const active = idx === safeIdx;
                  return h(
                    "button",
                    {
                      key: ev.event_id || idx,
                      type: "button",
                      onClick: () => setSelectedEventIdx(idx),
                      style: active ? { borderColor: palette.accentBorder, background: palette.accentBg, color: palette.accentText } : undefined,
                      className: `px-2 py-0.5 rounded border text-[10px] font-mono cursor-pointer inline-flex items-center gap-1 ${
                        active ? "font-semibold" : "border-border bg-card text-muted hover:text-text"
                      }`,
                    },
                    h("span", { className: "w-1.5 h-1.5 rounded-full shrink-0", style: { background: dotColor } }),
                    `${idx + 1}. ${String(ev.outcome || "ok")}`,
                  );
                }),
                inspectedEvents.length > 12
                  ? h("span", { className: "text-[10px] font-mono text-muted px-1" }, `+${inspectedEvents.length - 12} more`)
                  : null,
              )
            : null,
          h(
            "div",
            {
              style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "8px" },
              className: "text-[11px] font-mono text-muted",
            },
            h("div", { className: "p-2 rounded bg-card border border-border truncate" }, `operation: ${activeEvent.operation || "-"}`),
            h("div", { className: "p-2 rounded bg-card border border-border truncate" }, `caller: ${activeEvent.caller_identity || "-"} · source: ${activeEvent.source || "-"}`),
            h("div", { className: "p-2 rounded bg-card border border-border truncate" }, `resource: ${activeEvent.resources || "-"}`),
          ),
          activeEvent.error
            ? h("div", { className: "text-[11px] font-mono px-2.5 py-1.5 rounded border", style: { color: palette.dangerText, background: palette.dangerBg, borderColor: palette.dangerBorder } }, `error: ${activeEvent.error}`)
            : null,
          h(
            "div",
            { className: "flex flex-wrap items-center gap-2 text-[10px] font-mono text-muted pt-0.5" },
            h(Pill, { tone: "ok", palette }, "SHA-256 Verified"),
            h("span", { className: "break-all" }, `${(activeEvent.prev_hash || "").slice(0, 16)} -> ${(activeEvent.entry_hash || "").slice(0, 16)}`),
          ),
        )
      : null,
  );
}

function GroupedPatternsView({ events, palette, onDrillPattern, onReplayInGate, onDraftRule }) {
  const [sortBy, setSortBy] = useState("volume"); // volume | severity

  const { groups, maxCount, total } = useMemo(() => {
    const map = new Map();
    const stamped = events
      .map((ev) => ({ ev, ts: new Date(ev.timestamp || 0).getTime() }))
      .filter((x) => Number.isFinite(x.ts) && x.ts > 0);
    const minTs = stamped.length > 0 ? Math.min(...stamped.map((x) => x.ts)) : 0;
    const maxTs = stamped.length > 0 ? Math.max(...stamped.map((x) => x.ts), minTs + 1000) : 1000;
    const step = (maxTs - minTs) / 8;

    for (const ev of events) {
      const op = String(ev.operation || ev.tool_kind || "event");
      const out = String(ev.outcome || "ok");
      const lane = classifySwimlane(ev);
      const cls = classifyOutcome(ev);
      const key = `${op}|${out}|${lane}`;
      let g = map.get(key);
      if (!g) {
        g = {
          key,
          operation: op,
          label: humanizeOperation(ev),
          outcome: out,
          lane,
          laneLabel: SWIMLANES.find((l) => l.id === lane)?.short || lane,
          cls,
          count: 0,
          latestEv: ev,
          spark: Array(8).fill(0),
        };
        map.set(key, g);
      }
      g.count += 1;
      const ts = new Date(ev.timestamp || 0).getTime();
      if (Number.isFinite(ts) && ts > 0) {
        const bIdx = Math.min(7, Math.max(0, Math.floor((ts - minTs) / step)));
        g.spark[bIdx] += 1;
        const prevTs = new Date(g.latestEv.timestamp || 0).getTime();
        if (!Number.isFinite(prevTs) || ts > prevTs) g.latestEv = ev;
      }
    }

    const list = Array.from(map.values()).sort((a, b) => {
      if (sortBy === "severity") {
        return severityRank(b.cls) - severityRank(a.cls) || b.count - a.count;
      }
      return b.count - a.count || severityRank(b.cls) - severityRank(a.cls);
    });
    return { groups: list, maxCount: Math.max(1, ...list.map((g) => g.count)), total: Math.max(1, events.length) };
  }, [events, sortBy]);

  if (groups.length === 0) {
    return h("div", { className: "text-[12px] text-muted py-6 text-center" }, "No event patterns match the active filters.");
  }

  return h(
    "div",
    { className: "space-y-2.5" },
    h(
      "div",
      { className: "flex items-center justify-between text-[11px] text-muted" },
      h("span", null, `Clustered ${events.length} signals into ${groups.length} unique (operation, outcome, subsystem) pattern(s).`),
      h(
        "div",
        { className: "inline-flex items-center gap-1" },
        h("span", null, "Sort:"),
        ...[
          { id: "volume", label: "Volume" },
          { id: "severity", label: "Severity" },
        ].map((s) =>
          h(
            "button",
            {
              key: s.id,
              type: "button",
              "aria-pressed": sortBy === s.id,
              onClick: () => setSortBy(s.id),
              style: sortBy === s.id ? { color: palette.accentText, background: palette.accentBg, borderColor: palette.accentBorder } : undefined,
              className: `px-2 py-0.5 rounded border text-[10px] cursor-pointer ${
                sortBy === s.id ? "font-semibold" : "bg-bg-elevated text-muted border-border"
              }`,
            },
            s.label,
          ),
        ),
      ),
    ),
    h(
      "div",
      { className: "divide-y divide-border border border-border rounded-lg overflow-hidden max-h-[380px] overflow-y-auto" },
      ...groups.map((g) => {
        const barPct = Math.max(4, Math.round((g.count / maxCount) * 100));
        const sharePct = Math.round((g.count / total) * 100);
        const barColor = g.cls === "danger" ? palette.dangerStroke : g.cls === "warn" ? palette.warnStroke : palette.okStroke;
        const maxSpark = Math.max(1, ...g.spark);
        return h(
          "div",
          {
            key: g.key,
            style: { display: "grid", gridTemplateColumns: "minmax(0, 1.5fr) minmax(130px, 1fr) 64px auto", gap: "12px", alignItems: "center" },
            className: "px-3 py-2.5 bg-card hover:bg-bg-elevated/50 text-[12px]",
          },
          h(
            "div",
            { className: "min-w-0 space-y-0.5" },
            h(
              "div",
              { className: "flex items-center gap-2 min-w-0" },
              h(Pill, { tone: g.cls, palette }, g.outcome),
              h("span", { className: "font-medium text-text-strong truncate", title: g.operation }, g.label),
            ),
            h("div", { className: "text-[10px] font-mono text-muted truncate" }, `${g.laneLabel} · ${g.operation} · last ${fmtShortTime(g.latestEv.timestamp)}`),
          ),
          h(
            "div",
            { className: "space-y-1 min-w-0" },
            h(
              "div",
              { className: "flex items-center justify-between text-[11px] font-mono" },
              h("span", { className: "font-bold text-text-strong" }, `${g.count}x`),
              h("span", { className: "text-muted" }, `${sharePct}%`),
            ),
            h(
              "div",
              { className: "w-full h-1.5 rounded-full overflow-hidden", style: { background: palette.trackBg } },
              h("div", { className: "h-full rounded-full", style: { width: `${barPct}%`, background: barColor } }),
            ),
          ),
          // 8-bucket inline mini-sparkline
          h(
            "svg",
            { viewBox: "0 0 56 18", width: 56, height: 18, className: "w-14 h-4 shrink-0 block", "aria-hidden": "true" },
            ...g.spark.map((val, idx) => {
              const bh = val > 0 ? Math.max(2, (val / maxSpark) * 16) : 1;
              return h("rect", {
                key: idx,
                x: idx * 7,
                y: 18 - bh,
                width: 5,
                height: bh,
                rx: 1,
                fill: val > 0 ? barColor : palette.trackBg,
              });
            }),
          ),
          h(
            "div",
            { className: "flex items-center gap-1 shrink-0" },
            h(
              "button",
              {
                type: "button",
                onClick: () => onDrillPattern(g.operation),
                className: "px-2 py-1 rounded border border-border bg-bg-elevated text-text text-[10px] cursor-pointer inline-flex items-center gap-1",
              },
              h(Filter, { size: 10 }),
              "Drill",
            ),
            h(
              "button",
              {
                type: "button",
                onClick: () => onReplayInGate(g.latestEv),
                className: "px-2 py-1 rounded border border-border bg-bg-elevated text-text text-[10px] cursor-pointer inline-flex items-center gap-1",
              },
              h(Play, { size: 10 }),
              "Replay",
            ),
            h(
              "button",
              {
                type: "button",
                onClick: () => onDraftRule(g.latestEv),
                className: "px-2 py-1 rounded bg-accent text-white text-[10px] font-medium border-0 cursor-pointer inline-flex items-center gap-1",
              },
              h(ShieldCheck, { size: 10 }),
              "Rule",
            ),
          ),
        );
      }),
    ),
  );
}

// =============================================================================
// VISUALIZATION 5: 4-STAGE PROTECTION SHIELD + CATEGORY-GROUPED RULE INSPECTOR
// =============================================================================
function ActiveGuardrailsPanel({
  controls,
  selVerify,
  selEvents,
  gateMetrics,
  policyCfg,
  undoQueueCount,
  gdprReceiptsCount,
  cloudReachable,
  palette,
}) {
  const [query, setQuery] = useState("");
  const [selectedKey, setSelectedKey] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [itemLimit, setItemLimit] = useState(15);
  const [isWide, setIsWide] = useState(() =>
    typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia("(min-width: 1240px)").matches
      : true,
  );

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return undefined;
    const mq = window.matchMedia("(min-width: 1240px)");
    const onChange = (e) => setIsWide(e.matches);
    setIsWide(mq.matches);
    if (mq.addEventListener) {
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    }
    return undefined;
  }, []);

  const authCheckCount = useMemo(
    () => selEvents.filter((ev) => ev.operation === "dashboard.token_auth").length,
    [selEvents],
  );
  const shellDeniedCount = useMemo(
    () =>
      selEvents.filter((ev) => {
        const outcome = String(ev.outcome || "").toLowerCase();
        const op = String(ev.operation || "").toLowerCase();
        return outcome === "denied" || outcome === "blocked" || op.includes("denied") || op.includes("block");
      }).length,
    [selEvents],
  );

  const byKey = useMemo(() => {
    const m = new Map();
    for (const c of controls) m.set(c.key, c);
    return m;
  }, [controls]);

  const stages = useMemo(() => {
    const getHost = (key) => byKey.get(key) || { key, label: key, count: 0, unit: "", summary: "", items: [], unavailable: true };
    const failLabel = policyCfg?.failModeDestructive === "fail_closed" ? "Fail-Closed" : "Fail-Open";
    const floor = policyCfg?.minRedactPolicy || "soc2_coding";
    const verifiedCount = (selVerify?.valid ?? 0).toLocaleString();

    const makeItem = (def) => {
      const host = def.hostKey ? getHost(def.hostKey) : null;
      const items = def.items || (Array.isArray(host?.items) ? host.items : []);
      return {
        key: def.key,
        name: def.name,
        Icon: def.Icon || ShieldCheck,
        mode: def.mode, // "block" | "scrub" | "advisory"
        modeLabel: def.modeLabel,
        advisoryNote: def.advisoryNote || "",
        metric: def.metric(host),
        summary: def.summary || host?.summary || "",
        source: def.source || host?.source || "",
        isCloud: Boolean(def.isCloud),
        unavailable: def.isCloud ? !cloudReachable : Boolean(host?.unavailable),
        items,
      };
    };

    return [
      {
        id: "prevent",
        step: "1",
        title: "Before Tool Runs",
        verb: "Prevent",
        StageIcon: ShieldBanIcon,
        checks: [
          makeItem({
            key: "denied_commands",
            hostKey: "denied_commands",
            name: "Denied shell commands",
            Icon: TerminalIcon,
            mode: "block",
            modeLabel: "Hard-Block",
            metric: (c) => `${c.count || 0} blocked commands${shellDeniedCount > 0 ? ` · ${shellDeniedCount} triggered` : ""}`,
          }),
          makeItem({
            key: "tool_schemas",
            hostKey: "tool_schemas",
            name: "MCP input validation",
            Icon: FileCodeIcon,
            mode: "scrub",
            modeLabel: "Validate",
            metric: (c) => `${c.count || 0} strict tool schemas`,
          }),
          makeItem({
            key: "slashml_pretool_gate",
            name: "/ ml PreToolUse Gate",
            Icon: ShieldBanIcon,
            mode: "block",
            modeLabel: "Hard-Block",
            isCloud: true,
            metric: () => `${failLabel} · ${gateMetrics?.gateBlocks || 0} blocks / ${gateMetrics?.gateEvaluations || 0} evals`,
            summary: `Evaluates proposed tool calls against active / ml Cloud Memory standing rules before execution (exit code 2 on BLOCK). Destructive tools use ${failLabel} fallback if upstream is unreachable.`,
            source: ".kiro/hooks/slashml-pretool-gate.json + /api/guardrail/intervene",
            items: [
              { label: "Destructive tools outage fallback", detail: failLabel },
              { label: "Read-only tools outage fallback", detail: policyCfg?.failModeReadonly === "fail_closed" ? "Fail-Closed" : "Fail-Open" },
              { label: "Standing rule enforcement", detail: "HTTP /v1/memory/intervene -> BLOCK returns exit code 2" },
            ],
          }),
        ],
      },
      {
        id: "contain",
        step: "2",
        title: "Filesystem & Shell",
        verb: "Contain",
        StageIcon: FolderLockIcon,
        checks: [
          makeItem({
            key: "sensitive_paths",
            hostKey: "sensitive_paths",
            name: "Blocked secret paths",
            Icon: FolderLockIcon,
            mode: "block",
            modeLabel: "Hard-Block",
            metric: (c) => `${c.count || 0} unreadable credential paths`,
          }),
          makeItem({
            key: "write_protected_paths",
            hostKey: "write_protected_paths",
            name: "Write-locked configs",
            Icon: FileLockIcon,
            mode: "block",
            modeLabel: "Hard-Block",
            metric: (c) => `${c.count || 0} read-only config paths`,
          }),
          makeItem({
            key: "suspicious_patterns",
            hostKey: "suspicious_patterns",
            name: "Suspicious bash shapes",
            Icon: ScanEyeIcon,
            mode: "advisory",
            modeLabel: "Advisory only",
            advisoryNote: "Advisory only · logs without blocking",
            metric: (c) => `${c.count || 0} audit patterns`,
          }),
        ],
      },
      {
        id: "scrub",
        step: "3",
        title: "Output & Memory",
        verb: "Scrub & Isolate",
        StageIcon: EyeOffIcon,
        checks: [
          makeItem({
            key: "redaction_paths",
            hostKey: "redaction_paths",
            name: "Output redaction",
            Icon: EyeOffIcon,
            mode: "scrub",
            modeLabel: "Scrub",
            metric: (c) => `${c.count || 0} scrubbed output surfaces`,
          }),
          makeItem({
            key: "credential_families",
            hostKey: "credential_families",
            name: "Credential scanners",
            Icon: KeyRoundIcon,
            mode: "scrub",
            modeLabel: "Scrub",
            metric: (c) => `${c.count || 0} secret & token families`,
          }),
          makeItem({
            key: "exfil_heuristics",
            hostKey: "exfil_heuristics",
            name: "URL exfil blocking",
            Icon: GlobeIcon,
            mode: "block",
            modeLabel: "Hard-Block",
            metric: (c) => `${c.count || 0} payload-level URL blocks`,
          }),
          makeItem({
            key: "slashml_rbac_floor",
            name: "/ ml RBAC & Policy Floor",
            Icon: ScaleIcon,
            mode: "block",
            modeLabel: "Hard-Block",
            isCloud: true,
            metric: () => `${cloudReachable ? "HTTP 403 RBAC" : "Offline"} · Floor: ${floor}`,
            summary: `Enforces storage-layer per-agent RBAC (read_only writes return HTTP 403) using immutable per-policy writer agents, and clamps all writes at or above the org minimum redaction floor (${floor}).`,
            source: "kiro-crew-app/backend/server.mjs",
            items: [
              { label: "Storage-layer per-agent RBAC", detail: "read_only agents receive HTTP 403 on /v1/memories writes" },
              { label: "Minimum redaction floor", detail: `Active floor: ${floor} (callers can tighten, never weaken)` },
              { label: "Immutable per-policy writers", detail: "guardian-writer-tier1 / soc2 / strict eliminate concurrent policy races" },
              { label: "Outbound SSRF allowlist", detail: "HTTPS *.slashml.ai only; blocks 169.254.0.0/16, loopback, and RFC1918" },
            ],
          }),
        ],
      },
      {
        id: "prove",
        step: "4",
        title: "Audit & Recovery",
        verb: "Prove & Undo",
        StageIcon: ScrollTextIcon,
        checks: [
          makeItem({
            key: "audit_surfaces",
            hostKey: "audit_surfaces",
            name: "SHA-256 Event Log",
            Icon: ScrollTextIcon,
            mode: "advisory",
            modeLabel: "Audit Log",
            metric: (c) => `${verifiedCount} verified · ${c.count || 0} surfaces`,
          }),
          makeItem({
            key: "token_auth",
            hostKey: "token_auth",
            name: "Dashboard token auth",
            Icon: FingerprintIcon,
            mode: "block",
            modeLabel: "Hard-Block",
            metric: (c) => `${c.count || 0} auth layers · ${authCheckCount} recent`,
          }),
          makeItem({
            key: "slashml_undo_gdpr",
            name: "/ ml Undo & GDPR Art. 17",
            Icon: UndoIcon,
            mode: "scrub",
            modeLabel: "Recovery",
            isCloud: true,
            metric: () => `${undoQueueCount} undo queued · ${gdprReceiptsCount} purged`,
            summary: "Persists reversible undo_token recovery records, typed-confirmation GDPR Article 17 erasure receipts, and a SHA-256 hash-chained operator audit log in mode 0600 state/ledger.json.",
            source: "state/ledger.json + /api/ledger/export",
            items: [
              { label: "Reversible soft-forget queue", detail: `${undoQueueCount} persisted undo_token record(s) surviving restarts` },
              { label: "Signed GDPR Article 17 erasure", detail: `${gdprReceiptsCount} permanent audit_id receipt(s) requiring reason + typing PURGE` },
              { label: "Exportable compliance bundle", detail: "GET /api/ledger/export downloads receipts + SHA-256 operator audit chain" },
            ],
          }),
        ],
      },
    ];
  }, [byKey, policyCfg, selVerify, gateMetrics, shellDeniedCount, authCheckCount, cloudReachable, undoQueueCount, gdprReceiptsCount]);

  const allChecks = useMemo(() => stages.flatMap((s) => s.checks.map((c) => ({ ...c, stageTitle: `${s.step}. ${s.title}` }))), [stages]);
  const qLower = query.trim().toLowerCase();

  const matchMap = useMemo(() => {
    const map = new Map();
    for (const c of allChecks) {
      const matchedItems = qLower
        ? c.items.filter((it) => `${it.label || ""} ${it.detail || ""}`.toLowerCase().includes(qLower))
        : c.items;
      const metaHit = !qLower || `${c.name} ${c.summary} ${c.metric} ${c.stageTitle}`.toLowerCase().includes(qLower);
      map.set(c.key, { matchedItems, hasMatch: metaHit || matchedItems.length > 0, itemHits: qLower ? matchedItems.length : 0 });
    }
    return map;
  }, [allChecks, qLower]);

  const countsSummary = useMemo(() => {
    let block = 0;
    let scrub = 0;
    let advisory = 0;
    let cloud = 0;
    let online = 0;
    let hostRules = 0;
    for (const c of controls) {
      if (!c.isCloud) hostRules += Number(c.count || 0);
    }
    for (const ch of allChecks) {
      if (ch.mode === "block") block += 1;
      else if (ch.mode === "scrub") scrub += 1;
      else advisory += 1;
      if (ch.isCloud) cloud += 1;
      if (!ch.unavailable) online += 1;
    }
    return { block, scrub, advisory, cloud, online, total: allChecks.length, hostRules };
  }, [allChecks, controls]);

  const selectedCheck = useMemo(() => {
    if (selectedKey) return allChecks.find((c) => c.key === selectedKey) || null;
    if (qLower) {
      return allChecks.find((c) => (matchMap.get(c.key)?.itemHits || 0) > 0) || null;
    }
    return null;
  }, [selectedKey, allChecks, qLower, matchMap]);

  // Smart category grouping for the selected check's items (eliminates repetitive subtitles!)
  const inspectorData = useMemo(() => {
    if (!selectedCheck) return null;
    const rawMatched = matchMap.get(selectedCheck.key)?.matchedItems || selectedCheck.items;
    const catCounts = new Map();
    let shortDetailCount = 0;
    for (const it of rawMatched) {
      const d = String(it.detail || "").trim();
      if (d && d.length <= 36) {
        shortDetailCount += 1;
        catCounts.set(d, (catCounts.get(d) || 0) + 1);
      }
    }
    const useCategories = catCounts.size >= 2 && catCounts.size <= 16 && shortDetailCount >= rawMatched.length * 0.6;
    const categories = useCategories
      ? Array.from(catCounts.entries()).sort((a, b) => b[1] - a[1])
      : [];
    const itemsToShow =
      useCategories && activeCategory !== "all"
        ? rawMatched.filter((it) => String(it.detail || "").trim() === activeCategory)
        : rawMatched;
    return { rawMatched, useCategories, categories, itemsToShow };
  }, [selectedCheck, matchMap, activeCategory]);

  // Orthogonal encoding: dot color ALWAYS encodes enforcement mode; purple card border encodes / ml Cloud.
  const modeDotColor = (mode) => {
    if (mode === "block") return palette.okStroke;
    if (mode === "advisory") return palette.warnStroke;
    return palette.infoStroke;
  };

  const modePillTone = (mode) => {
    if (mode === "block") return "ok";
    if (mode === "advisory") return "warn";
    return "muted";
  };

  return h(
    "div",
    {
      "data-testid": "active-guardrails-shield",
      className: "border border-border bg-card rounded-xl p-4 shadow-none space-y-4",
    },
    // Header + Global Rule Search
    h(
      "div",
      { className: "flex flex-wrap items-center justify-between gap-2" },
      h(
        "div",
        null,
        h("h3", { className: "text-[14px] font-semibold text-text-strong m-0 flex items-center gap-1.5" }, h(ShieldCheck, { size: 15, className: "text-accent shrink-0" }), "How Agents Are Protected (4-Stage Request Lifecycle)"),
        h("div", { className: "text-[11px] text-muted" }, `${countsSummary.hostRules} Kiro host rules + ${countsSummary.cloud} / ml Cloud guardrails mapped to when each intercepts an action. Click any check to inspect its rules.`),
      ),
      h(
        "div",
        { className: "relative flex items-center w-64" },
        h(Search, { size: 13, className: "text-muted pointer-events-none", style: { position: "absolute", left: "9px" } }),
        h("input", {
          type: "text",
          "aria-label": "Search across all active guardrails and rules",
          value: query,
          onChange: (e) => {
            setQuery(e.target.value);
            setActiveCategory("all");
            setItemLimit(15);
          },
          placeholder: `Search all ${countsSummary.hostRules} rules (aws, ssh, curl)...`,
          style: { paddingLeft: "28px" },
          className: "pr-2.5 py-1.5 rounded-md border border-border bg-bg-elevated text-text text-[12px] w-full",
        }),
      ),
    ),

    // Always-visible Orthogonal Enforcement Key (icon color = mode, purple border = / ml Cloud)
    h(
      "div",
      { className: "flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-bg-elevated border border-border text-[11px]" },
      h(
        "div",
        { className: "flex flex-wrap items-center gap-y-1 text-muted", style: { columnGap: "12px" } },
        h("span", { className: "inline-flex items-center gap-1" }, h(ShieldBanIcon, { size: 12, style: { color: palette.okStroke } }), h("strong", { className: "text-text-strong font-medium" }, `Hard-Block (${countsSummary.block})`), " refuses execution"),
        h("span", { className: "inline-flex items-center gap-1" }, h(EyeOffIcon, { size: 12, style: { color: palette.infoStroke } }), h("strong", { className: "text-text-strong font-medium" }, `Scrub / Validate (${countsSummary.scrub})`), " redacts or checks"),
        h("span", { className: "inline-flex items-center gap-1" }, h(ScanEyeIcon, { size: 12, style: { color: palette.warnStroke } }), h("strong", { className: "text-text-strong font-medium" }, `Advisory / Audit (${countsSummary.advisory})`), " logs without blocking"),
        h(
          "span",
          { className: "inline-flex items-center gap-1.5" },
          h("span", {
            style: {
              display: "inline-block",
              width: "13px",
              height: "9px",
              borderRadius: "3px",
              border: `1.5px solid ${palette.accentStroke}`,
              background: palette.accentBg,
            },
          }),
          h("strong", { className: "text-text-strong font-medium" }, `/ ml Cloud (${countsSummary.cloud})`),
          " cross-container",
        ),
      ),
      h(Pill, { tone: countsSummary.online === countsSummary.total ? "ok" : "warn", palette }, `${countsSummary.online}/${countsSummary.total} active`),
    ),

    // 4-Stage Request Lifecycle Shield
    h(
      "div",
      {
        style: isWide
          ? {
              display: "grid",
              gridTemplateColumns: "minmax(0,1fr) 18px minmax(0,1fr) 18px minmax(0,1fr) 18px minmax(0,1fr)",
              alignItems: "stretch",
            }
          : {
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
              gap: "12px",
            },
      },
      ...stages.flatMap((stage, sIdx) => {
        const StageIcon = stage.StageIcon || ShieldCheck;
        const stageEl = h(
          "div",
          {
            key: stage.id,
            className: "rounded-xl border border-border bg-bg-elevated/40 p-3 flex flex-col gap-2 min-w-0",
          },
          h(
            "div",
            { className: "flex items-center justify-between gap-2 pb-1.5 border-b border-border" },
            h(
              "div",
              { className: "min-w-0" },
              h("div", { className: "text-[10px] font-bold tracking-wider uppercase text-muted inline-flex items-center gap-1" }, h(StageIcon, { size: 11, className: "text-accent shrink-0" }), `${stage.step} · ${stage.verb}`),
              h("div", { className: "text-[13px] font-semibold text-text-strong" }, stage.title),
            ),
          ),
          h(
            "div",
            { className: "space-y-1.5 flex-1" },
            ...stage.checks.map((ch) => {
              const info = matchMap.get(ch.key) || { hasMatch: true, itemHits: 0 };
              const isSel = selectedCheck?.key === ch.key;
              const dimmed = Boolean(qLower) && !info.hasMatch;
              const CheckIconComp = ch.Icon || ShieldCheck;
              return h(
                "button",
                {
                  key: ch.key,
                  type: "button",
                  "aria-expanded": isSel,
                  onClick: () => {
                    setSelectedKey(isSel ? "" : ch.key);
                    setActiveCategory("all");
                    setItemLimit(15);
                  },
                  style: isSel
                    ? { borderColor: palette.accentStroke, background: palette.accentBg, opacity: 1 }
                    : ch.isCloud
                      ? { borderColor: palette.accentBorder, background: palette.nodeBg, opacity: dimmed ? 0.35 : 1 }
                      : { opacity: dimmed ? 0.35 : 1 },
                  className: `w-full text-left p-2.5 rounded-lg border transition-colors cursor-pointer space-y-1 ${
                    isSel || ch.isCloud ? "" : "border-border bg-card hover:border-border-strong"
                  }`,
                },
                h(
                  "div",
                  { className: "flex items-start justify-between gap-1.5" },
                  h(
                    "div",
                    { className: "flex items-center gap-1.5 min-w-0" },
                    h(CheckIconComp, { size: 13, className: "shrink-0", style: { color: modeDotColor(ch.mode) } }),
                    h("span", { className: "text-[12px] font-semibold text-text-strong leading-snug" }, ch.name),
                  ),
                  info.itemHits > 0
                    ? h(Pill, { tone: "accent", palette }, `${info.itemHits}`)
                    : null,
                ),
                h("div", { className: "text-[11px] font-mono text-muted leading-snug break-words" }, ch.metric),
                ch.advisoryNote
                  ? h("div", { className: "text-[10px] font-medium leading-snug", style: { color: palette.warnText } }, ch.advisoryNote)
                  : null,
              );
            }),
          ),
        );

        if (!isWide || sIdx === stages.length - 1) return [stageEl];
        const arrowEl = h(
          "div",
          { key: `arr-${stage.id}`, style: { display: "flex", alignItems: "center", justifyContent: "center" }, "aria-hidden": "true" },
          h(
            "svg",
            { viewBox: "0 0 18 24", width: 18, height: 24, style: { width: "18px", height: "24px" } },
            h("path", { d: "M 3 12 L 13 12 M 9 7 L 14 12 L 9 17", fill: "none", stroke: palette.mutedStroke, strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" }),
          ),
        );
        return [stageEl, arrowEl];
      }),
    ),

    // Full-Width, Category-Grouped, Non-Truncated Rule Inspector Drawer
    selectedCheck && inspectorData
      ? h(
          "div",
          { className: "rounded-xl border p-4 bg-bg-elevated space-y-3", style: { borderColor: palette.accentBorder } },
          h(
            "div",
            { className: "flex flex-wrap items-start justify-between gap-2" },
            h(
              "div",
              { className: "space-y-1 min-w-0 flex-1" },
              h(
                "div",
                { className: "flex flex-wrap items-center gap-2" },
                h(selectedCheck.Icon || ShieldCheck, { size: 14, className: "shrink-0", style: { color: modeDotColor(selectedCheck.mode) } }),
                h("span", { className: "text-[13px] font-semibold text-text-strong" }, `${selectedCheck.stageTitle} · ${selectedCheck.name}`),
                h(Pill, { tone: modePillTone(selectedCheck.mode), palette }, selectedCheck.modeLabel),
                selectedCheck.isCloud ? h(Pill, { tone: "accent", palette }, "/ ml Cloud") : null,
                selectedCheck.source ? h("span", { className: "text-[10px] font-mono text-muted" }, selectedCheck.source) : null,
              ),
              h("div", { className: "text-[12px] text-text leading-relaxed" }, selectedCheck.summary),
            ),
            h(
              "button",
              {
                type: "button",
                onClick: () => setSelectedKey(""),
                className: "px-2.5 py-1 rounded border border-border bg-card text-muted hover:text-text text-[11px] cursor-pointer shrink-0 inline-flex items-center gap-1",
              },
              h(CloseIcon, { size: 11 }),
              "Close",
            ),
          ),

          // Category Filter Chips (groups repetitive tags like credential-exfil once instead of repeating 17x!)
          inspectorData.useCategories
            ? h(
                "div",
                { className: "flex flex-wrap items-center gap-1.5" },
                h(
                  "button",
                  {
                    type: "button",
                    "aria-pressed": activeCategory === "all",
                    onClick: () => {
                      setActiveCategory("all");
                      setItemLimit(15);
                    },
                    style: activeCategory === "all" ? { color: palette.accentText, background: palette.accentBg, borderColor: palette.accentBorder } : undefined,
                    className: `px-2 py-0.5 rounded border text-[11px] cursor-pointer ${
                      activeCategory === "all" ? "font-semibold" : "border-border bg-card text-muted hover:text-text"
                    }`,
                  },
                  `All categories (${inspectorData.rawMatched.length})`,
                ),
                ...inspectorData.categories.map(([cat, cnt]) =>
                  h(
                    "button",
                    {
                      key: cat,
                      type: "button",
                      "aria-pressed": activeCategory === cat,
                      onClick: () => {
                        setActiveCategory(cat);
                        setItemLimit(15);
                      },
                      style: activeCategory === cat ? { color: palette.accentText, background: palette.accentBg, borderColor: palette.accentBorder } : undefined,
                      className: `px-2 py-0.5 rounded border text-[11px] font-mono cursor-pointer ${
                        activeCategory === cat ? "font-semibold" : "border-border bg-card text-muted hover:text-text"
                      }`,
                    },
                    `${cat} (${cnt})`,
                  ),
                ),
              )
            : null,

          // Readable, Non-Truncated Full-Text Rules List
          inspectorData.itemsToShow.length === 0
            ? h("div", { className: "text-[12px] text-muted py-2" }, `No underlying rules match "${query}".`)
            : h(
                "div",
                { className: "space-y-2" },
                h(
                  "div",
                  { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: "8px" } },
                  ...inspectorData.itemsToShow.slice(0, itemLimit).map((it, idx) =>
                    h(
                      "div",
                      { key: idx, className: "p-2.5 rounded-lg bg-card border border-border space-y-1 text-[11.5px]" },
                      h("div", { className: "font-mono text-text-strong leading-snug break-words" }, it.label),
                      !inspectorData.useCategories && it.detail
                        ? h("div", { className: "text-[11px] text-muted leading-snug break-words" }, it.detail)
                        : inspectorData.useCategories && activeCategory === "all" && it.detail
                          ? h("div", { className: "text-[10px] font-mono text-muted" }, it.detail)
                          : null,
                    ),
                  ),
                ),
                inspectorData.itemsToShow.length > itemLimit
                  ? h(
                      "button",
                      {
                        type: "button",
                        onClick: () => setItemLimit((n) => n + 24),
                        className: "px-3 py-1 rounded-md border border-border bg-card text-text text-[11px] cursor-pointer inline-flex items-center gap-1",
                      },
                      h(ChevronDownIcon, { size: 12 }),
                      `Show 24 more (${inspectorData.itemsToShow.length - itemLimit} remaining)`,
                    )
                  : null,
              ),
        )
      : null,
  );
}

// =============================================================================
// VISUALIZATION 6: FLEET OPS TELEMETRY COCKPIT (CAPACITY + LATENCY SLO + WORKLOAD)
// =============================================================================
function fmtCountdown(epochSec) {
  if (!epochSec || !Number.isFinite(Number(epochSec))) return "";
  const diffSec = Math.round(Number(epochSec) - Date.now() / 1000);
  if (diffSec <= 0) return "due now";
  const d = Math.floor(diffSec / 86400);
  const hrs = Math.floor((diffSec % 86400) / 3600);
  const mins = Math.floor((diffSec % 3600) / 60);
  if (d > 0) return `in ${d}d ${hrs}h`;
  if (hrs > 0) return `in ${hrs}h ${String(mins).padStart(2, "0")}m`;
  return `in ${Math.max(1, mins)}m`;
}

function formatSessionTitle(s) {
  const raw = String(s?.title || s?.key || "").trim();
  if (!raw || /^dashboard_chat-\d+-\d+$/i.test(raw)) {
    const ag = s?.agent || "default";
    return `Dashboard Chat (${ag})`;
  }
  return raw;
}

function shortenStoreId(store) {
  const s = String(store || "default");
  if (s.length <= 22) return s;
  return `${s.slice(0, 16)}...${s.slice(-4)}`;
}

function FleetTelemetryCockpit({
  palette,
  sessionHealth,
  sessions,
  reconciledSessions,
  reconciledMessages,
  reconciledToolCalls,
  latencyStats,
  status,
  circuitStatus,
  hasRuntimeDegradation,
  onFilterAgent,
}) {
  const healthCounts = sessionHealth?.counts || {};
  const subCaps = sessionHealth?.effective_caps?.subagents || {};
  const gateCaps = sessionHealth?.effective_caps?.spawn_gate || {};
  const running = Number(healthCounts.running ?? subCaps.running ?? 0);
  const capMax = Math.max(1, Number(subCaps.effective ?? subCaps.ceiling ?? 32));
  const gateEff = Number(gateCaps.effective ?? 4);
  const gateFloor = Number(gateCaps.floor ?? 1);
  const gateCeil = Math.max(1, Number(gateCaps.ceiling ?? capMax));
  const stallAfter = Number(sessionHealth?.stall_after_secs ?? 600);

  const runningPct = Math.min(1, running / capMax);
  const gatePct = Math.min(100, Math.max(4, Math.round((gateEff / gateCeil) * 100)));

  // Latency SLO bullet chart geometry (500 ms SLO target, expands cleanly if maxMs exceeds 500)
  const p50 = latencyStats?.p50Ms != null ? Number(latencyStats.p50Ms) : null;
  const p95 = latencyStats?.p95Ms != null ? Number(latencyStats.p95Ms) : null;
  const maxMs = latencyStats?.maxMs != null ? Number(latencyStats.maxMs) : p95;
  const sampleCount = Number(latencyStats?.count ?? 0);
  const sloTarget = 500;
  const scaleMax = Math.max(sloTarget, maxMs ? Math.ceil((maxMs * 1.15) / 100) * 100 : sloTarget);
  const toX = (ms) => Math.min(100, Math.max(0, (Number(ms || 0) / scaleMax) * 100));
  const sloX = toX(sloTarget);
  const p50Ok = p50 == null || p50 <= 250;
  const p95Ok = p95 == null || p95 <= sloTarget;
  const lastOkAt = status?.circuit?.lastSuccessAt ? fmtShortTime(status.circuit.lastSuccessAt) : null;
  const consecFails = Number(status?.circuit?.consecutiveFailures ?? 0);

  // Workload by agent aggregated from live sessions
  const workloadByAgent = useMemo(() => {
    const map = new Map();
    for (const s of sessions) {
      const ag = String(s.agent || "default");
      const prev = map.get(ag) || { agent: ag, messages: 0, sessions: 0 };
      prev.messages += Number(s.messages || 0);
      prev.sessions += 1;
      map.set(ag, prev);
    }
    const list = Array.from(map.values()).sort((a, b) => b.messages - a.messages);
    const totalMsgs = Math.max(1, list.reduce((acc, x) => acc + x.messages, 0));
    return { list, totalMsgs };
  }, [sessions]);

  const barColors = [palette.accentStroke, palette.infoStroke, palette.okStroke, palette.warnStroke];

  return h(
    "div",
    {
      "data-testid": "fleet-ops-cockpit",
      style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))", gap: "14px" },
    },

    // PANEL A: CONCURRENCY & LANE CAPACITY
    h(
      "div",
      { className: "border border-border bg-card rounded-xl p-4 shadow-none flex flex-col justify-between gap-3 min-w-0" },
      h(
        "div",
        { className: "flex items-center justify-between gap-2" },
        h("h3", { className: "text-[13px] font-semibold text-text-strong m-0 flex items-center gap-1.5" }, h(CpuIcon, { size: 14, className: "text-accent shrink-0" }), "Lane Capacity & Queue"),
        h(Pill, { tone: hasRuntimeDegradation ? "warn" : "ok", palette }, hasRuntimeDegradation ? "Degraded" : running > 0 ? `${running} Active` : "Idle · Ready"),
      ),
      h(
        "div",
        { className: "flex items-center gap-3.5" },
        h(RadialGauge, {
          valueLabel: `${running}/${capMax}`,
          pct: runningPct,
          stroke: running > 0 ? palette.accentStroke : palette.okStroke,
          textColor: palette.textStrong,
          trackBg: palette.trackBg,
        }),
        h(
          "div",
          { className: "flex-1 min-w-0 space-y-2" },
          h(
            "div",
            { className: "space-y-1" },
            h(
              "div",
              { className: "flex items-center justify-between text-[11px]" },
              h("span", { className: "text-muted" }, "Burst Concurrency Cap"),
              h("span", { className: "font-mono font-semibold text-text-strong" }, `${gateEff} / ${gateCeil} burst`),
            ),
            // Visual 0..32 bar with active running fill + adaptive spawn gate tick
            h(
              "div",
              { className: "relative w-full h-2.5 rounded-full overflow-hidden", style: { background: palette.trackBg } },
              h("div", {
                style: {
                  position: "absolute",
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: `${gatePct}%`,
                  background: palette.accentBg,
                  borderRight: `2px solid ${palette.accentStroke}`,
                },
                title: `Adaptive spawn gate allows ${gateEff} concurrent launches (floor ${gateFloor}, ceiling ${gateCeil})`,
              }),
              running > 0
                ? h("div", {
                    style: {
                      position: "absolute",
                      left: 0,
                      top: 0,
                      bottom: 0,
                      width: `${Math.max(4, Math.round(runningPct * 100))}%`,
                      background: palette.okStroke,
                    },
                  })
                : null,
            ),
            h("div", { className: "text-[10px] font-mono text-muted" }, `floor ${gateFloor} · ceiling ${gateCeil} · stall > ${stallAfter}s`),
          ),
        ),
      ),
      h(
        "div",
        {
          style: { display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gap: "4px" },
          className: "pt-2 border-t border-border text-center font-mono",
        },
        ...[
          { k: "Run", v: running, tone: running > 0 ? palette.okText : palette.textStrong },
          { k: "Queue", v: Number(healthCounts.queued ?? 0), tone: Number(healthCounts.queued ?? 0) > 0 ? palette.warnText : palette.textStrong },
          { k: "Wait", v: Number(healthCounts.waiting ?? 0), tone: palette.textStrong },
          { k: "Recov", v: Number(healthCounts.recovering ?? 0), tone: Number(healthCounts.recovering ?? 0) > 0 ? palette.warnText : palette.textStrong },
          { k: "Stall", v: Number(healthCounts.stalled ?? 0), tone: Number(healthCounts.stalled ?? 0) > 0 ? palette.dangerText : palette.okText },
        ].map((st) =>
          h(
            "div",
            { key: st.k, className: "py-1 rounded bg-bg-elevated border border-border" },
            h("div", { className: "text-[9.5px] text-muted" }, st.k),
            h("div", { className: "text-[12px] font-bold", style: { color: st.tone } }, String(st.v)),
          ),
        ),
      ),
    ),

    // PANEL B: / ML LATENCY DISTRIBUTION & CIRCUIT SLO BULLET CHART
    h(
      "div",
      { className: "border border-border bg-card rounded-xl p-4 shadow-none flex flex-col justify-between gap-3 min-w-0" },
      h(
        "div",
        { className: "flex items-center justify-between gap-2" },
        h("h3", { className: "text-[13px] font-semibold text-text-strong m-0 flex items-center gap-1.5" }, h(TimerIcon, { size: 14, className: "text-accent shrink-0" }), "/ ml Latency & Circuit SLO"),
        h(Pill, { tone: circuitStatus === "CLOSED" && status?.apiReachable ? "ok" : "warn", palette }, status?.apiReachable ? (circuitStatus === "CLOSED" ? "Cloud Link: Healthy" : circuitStatus === "HALF_OPEN" ? "Cloud Link: Recovering" : "Cloud Link: Outage") : "Offline"),
      ),
      p50 != null
        ? h(
            "div",
            { className: "space-y-2.5" },
            // Inline SVG Bullet Chart (0 .. scaleMax with p50 marker, p95 bar, max whisker, 500 ms SLO line)
            h(
              "svg",
              {
                viewBox: "0 0 280 54",
                width: 280,
                height: 54,
                className: "w-full h-auto block",
                role: "img",
                "aria-label": `/ ml API latency distribution: p50 ${p50} ms, p95 ${p95} ms, max ${maxMs} ms against ${sloTarget} ms SLO`,
              },
              // Background scale track + subtle fast zone (<250ms)
              h("rect", { x: 4, y: 14, width: 272, height: 14, rx: 4, fill: palette.trackBg }),
              h("rect", { x: 4, y: 14, width: (toX(250) / 100) * 272, height: 14, rx: 4, fill: palette.okBg }),
              // Max whisker line (p95 -> max)
              maxMs != null
                ? h("line", {
                    x1: 4 + (toX(p95 ?? p50) / 100) * 272,
                    y1: 21,
                    x2: 4 + (toX(maxMs) / 100) * 272,
                    y2: 21,
                    stroke: palette.mutedStroke,
                    strokeWidth: 2,
                  })
                : null,
              maxMs != null
                ? h("line", {
                    x1: 4 + (toX(maxMs) / 100) * 272,
                    y1: 16,
                    x2: 4 + (toX(maxMs) / 100) * 272,
                    y2: 26,
                    stroke: palette.mutedStroke,
                    strokeWidth: 2,
                  })
                : null,
              // p95 spread bar (0 -> p95)
              p95 != null
                ? h("rect", {
                    x: 4,
                    y: 17,
                    width: Math.max(4, (toX(p95) / 100) * 272),
                    height: 8,
                    rx: 3,
                    fill: p95Ok ? palette.accentStroke : palette.warnStroke,
                    opacity: 0.45,
                  })
                : null,
              // p50 solid median bar (0 -> p50) + crisp diamond pin
              h("rect", {
                x: 4,
                y: 17,
                width: Math.max(4, (toX(p50) / 100) * 272),
                height: 8,
                rx: 3,
                fill: p50Ok ? palette.okStroke : palette.warnStroke,
              }),
              h("circle", {
                cx: 4 + (toX(p50) / 100) * 272,
                cy: 21,
                r: 4.5,
                fill: p50Ok ? palette.okStroke : palette.warnStroke,
                stroke: "#ffffff",
                strokeWidth: 1.5,
              }),
              // 500 ms SLO threshold line
              h("line", {
                x1: 4 + (sloX / 100) * 272,
                y1: 8,
                x2: 4 + (sloX / 100) * 272,
                y2: 34,
                stroke: palette.dangerStroke,
                strokeWidth: 1.25,
                strokeDasharray: "3 2",
              }),
              // Axis tick labels
              h("text", { x: 4, y: 47, fill: palette.textMuted, fontSize: 9.5 }, "0ms"),
              h("text", { x: 4 + (toX(250) / 100) * 272, y: 47, textAnchor: "middle", fill: palette.textMuted, fontSize: 9.5 }, "250ms"),
              h("text", { x: 4 + (sloX / 100) * 272, y: 47, textAnchor: sloX > 85 ? "end" : "middle", fill: palette.dangerText, fontSize: 9.5, fontWeight: 600 }, `${sloTarget}ms SLO`),
            ),
            h(
              "div",
              { style: { display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "6px" }, className: "font-mono text-[11px]" },
              h("div", { className: "p-1.5 rounded bg-bg-elevated border border-border" }, h("div", { className: "text-[9.5px] text-muted" }, "p50 Median"), h("div", { className: "font-bold", style: { color: p50Ok ? palette.okText : palette.warnText } }, `${p50} ms`)),
              h("div", { className: "p-1.5 rounded bg-bg-elevated border border-border" }, h("div", { className: "text-[9.5px] text-muted" }, "p95 Tail"), h("div", { className: "font-bold text-text-strong" }, `${p95 ?? "-"} ms`)),
              h("div", { className: "p-1.5 rounded bg-bg-elevated border border-border" }, h("div", { className: "text-[9.5px] text-muted" }, `Max (N=${sampleCount})`), h("div", { className: "font-bold text-text-strong" }, `${maxMs ?? "-"} ms`)),
            ),
          )
        : h("div", { className: "text-[12px] text-muted py-4 text-center" }, "No / ml latency samples recorded yet."),
      h(
        "div",
        { className: "pt-2 border-t border-border flex items-center justify-between gap-2 text-[10.5px] font-mono text-muted" },
        h("span", null, `${consecFails} consecutive fails`),
        h("span", null, lastOkAt ? `Last OK ${lastOkAt}` : "Awaiting probe"),
      ),
    ),

    // PANEL C: SESSION & TOOL WORKLOAD BREAKDOWN
    h(
      "div",
      { className: "border border-border bg-card rounded-xl p-4 shadow-none flex flex-col justify-between gap-3 min-w-0" },
      h(
        "div",
        { className: "flex items-center justify-between gap-2" },
        h("h3", { className: "text-[13px] font-semibold text-text-strong m-0 flex items-center gap-1.5" }, h(BarChartIcon, { size: 14, className: "text-accent shrink-0" }), "Session & Tool Workload"),
        h(Pill, { tone: "accent", palette }, `${reconciledSessions} sess · ${reconciledMessages} msgs`),
      ),
      workloadByAgent.list.length === 0
        ? h("div", { className: "text-[12px] text-muted py-4 text-center" }, "No active session workload recorded yet.")
        : h(
            "div",
            { className: "space-y-2" },
            ...workloadByAgent.list.slice(0, 4).map((row, idx) => {
              const pct = Math.round((row.messages / workloadByAgent.totalMsgs) * 100);
              const color = barColors[idx % barColors.length];
              return h(
                "button",
                {
                  key: row.agent,
                  type: "button",
                  onClick: () => onFilterAgent && onFilterAgent(row.agent),
                  title: `Filter Flight Recorder by ${row.agent}`,
                  className: "w-full text-left bg-transparent border-0 p-0 cursor-pointer space-y-1 group",
                },
                h(
                  "div",
                  { className: "flex items-center justify-between gap-2 text-[11px]" },
                  h("span", { className: "font-mono text-text-strong font-medium truncate group-hover:text-accent" }, row.agent),
                  h("span", { className: "font-mono text-muted shrink-0" }, `${row.messages} msgs (${pct}%)`),
                ),
                h(
                  "div",
                  { className: "w-full h-2 rounded-full overflow-hidden", style: { background: palette.trackBg } },
                  h("div", { className: "h-full rounded-full", style: { width: `${Math.max(4, pct)}%`, background: color } }),
                ),
              );
            }),
          ),
      h(
        "div",
        { className: "pt-2 border-t border-border flex items-center justify-between gap-2 text-[11px] font-mono" },
        h("span", { className: "inline-flex items-center gap-1 text-text-strong font-semibold" }, h(WrenchIcon, { size: 12, className: "text-accent shrink-0" }), `${reconciledToolCalls} tool calls (SEL)`),
        h("span", { className: "text-muted" }, `avg ${reconciledSessions > 0 ? (reconciledMessages / reconciledSessions).toFixed(1) : "0.0"} msgs/sess`),
      ),
    ),
  );
}

// =============================================================================
// VISUALIZATION 7: 2-MODE LIVE FLEET MAP (STRUCTURED TOPOLOGY | 32-LANE MATRIX)
// =============================================================================
function LiveFleetMap({
  palette,
  crewAgents,
  sessions,
  crons,
  selEvents,
  sessionHealth,
  openFailures,
  gdprReceipts,
  memories,
  localMemCount,
  localScans,
  namespace,
  policyCfg,
  hostRuleCount,
  circuitStatus,
  latencyStats,
  status,
  reconciledToolCalls,
  lastRefreshedAt,
  syncMode,
  onLaunchChat,
  onFilterRecorder,
  onSelectTab,
}) {
  const [viewMode, setViewMode] = useState("topology"); // topology | matrix
  const [selectedNodeId, setSelectedNodeId] = useState("");
  const [hoveredNodeId, setHoveredNodeId] = useState("");
  const [selectedLaneIdx, setSelectedLaneIdx] = useState(null);
  const [isWideMatrix, setIsWideMatrix] = useState(() =>
    typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia("(min-width: 900px)").matches
      : true,
  );

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return undefined;
    const mq = window.matchMedia("(min-width: 900px)");
    const onChange = (e) => setIsWideMatrix(e.matches);
    setIsWideMatrix(mq.matches);
    if (mq.addEventListener) {
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    }
    return undefined;
  }, []);

  const healthCounts = sessionHealth?.counts || {};
  const subCaps = sessionHealth?.effective_caps?.subagents || {};
  const gateCaps = sessionHealth?.effective_caps?.spawn_gate || {};
  const runningCount = Number(healthCounts.running ?? subCaps.running ?? 0);
  const capTotal = Math.max(8, Math.min(64, Number(subCaps.effective ?? subCaps.ceiling ?? 32)));
  const gateEffective = Math.min(capTotal, Math.max(1, Number(gateCaps.effective ?? 4)));
  const stallAfter = Number(sessionHealth?.stall_after_secs ?? 600);

  // Build unified live fleet actors from specialists + Kiro Crew host workspaces + crons + active slots
  const { actors, hubs, surfaces, edges, nodeById } = useMemo(() => {
    const slotEntries = Object.entries(sessionHealth?.slots || {});
    const stalledEntries = Object.entries(sessionHealth?.stalled || {});
    const isRunningName = (name, alt) =>
      slotEntries.some(([k, v]) => {
        const s = `${k} ${v?.agent || ""} ${v?.name || ""}`.toLowerCase();
        return s.includes(String(name || "").toLowerCase()) || (alt && s.includes(String(alt).toLowerCase()));
      });
    const isStalledName = (name, alt) =>
      stalledEntries.some(([k, v]) => {
        const s = `${k} ${v?.agent || ""} ${v?.name || ""}`.toLowerCase();
        return s.includes(String(name || "").toLowerCase()) || (alt && s.includes(String(alt).toLowerCase()));
      });

    const findSessions = (name, alt) =>
      sessions.filter((s) => s.agent === name || (alt && s.agent === alt));
    const findSelActivity = (name, alt) => {
      const nLow = String(name || "").toLowerCase();
      const aLow = alt ? String(alt).toLowerCase() : "";
      let count = 0;
      let denied = 0;
      let lastEv = null;
      for (const ev of selEvents) {
        const hay = `${ev.caller_identity || ""} ${ev.source || ""} ${ev.operation || ""} ${ev.resources || ""}`.toLowerCase();
        if (hay.includes(nLow) || (aLow && hay.includes(aLow))) {
          count += 1;
          if (classifyOutcome(ev) === "danger") denied += 1;
          if (!lastEv) lastEv = ev;
        }
      }
      return { count, denied, lastEv };
    };

    const actorList = [];
    const seen = new Set();

    // 1. / ml Observatory Specialists
    const invSess = findSessions("guardian-investigator");
    const invMsgs = invSess.reduce((acc, s) => acc + Number(s.messages || 0), 0);
    const invSel = findSelActivity("guardian-investigator");
    const invRun = isRunningName("guardian-investigator");
    const invStall = isStalledName("guardian-investigator");
    actorList.push({
      id: "actor:guardian-investigator",
      agentName: "guardian-investigator",
      label: "guardian-investigator",
      kind: "specialist",
      roleLabel: "read_only · @ml-memory",
      badge: invRun ? "Running" : invMsgs > 0 ? `${invMsgs} msgs` : "Ready",
      state: invStall ? "stalled" : invRun ? "running" : invMsgs > 0 ? "recent" : "idle",
      meta: invSess[0] ? `Last chat ${fmtShortTime(invSess[0].modified || invSess[0].created)} · ${openFailures.length} open fail` : `${openFailures.length} open failure(s)`,
      sessions: invSess,
      sel: invSel,
      hubIds: ["hub:gate"],
      surfaceIds: ["surf:vault", "surf:tools"],
      prompt: "Recall active standing guardrails from / ml Cloud Memory and audit recent Kiro Crew SEL failures.",
      description: "Symptom-only bug localizer and SEL failure auditor backed by / ml Cloud Memory.",
    });
    seen.add("guardian-investigator");

    const compSess = findSessions("guardian-compliance");
    const compMsgs = compSess.reduce((acc, s) => acc + Number(s.messages || 0), 0);
    const compCrons = crons.filter((j) => j.agent === "guardian-compliance");
    const compSel = findSelActivity("guardian-compliance");
    const compRun = isRunningName("guardian-compliance");
    actorList.push({
      id: "actor:guardian-compliance",
      agentName: "guardian-compliance",
      label: "guardian-compliance",
      kind: "specialist",
      roleLabel: "read_write · DPO",
      badge: compRun ? "Running" : compCrons.length > 0 ? `${compCrons.length} cron` : "Ready",
      state: compRun ? "running" : compCrons.length > 0 ? "scheduled" : compMsgs > 0 ? "recent" : "idle",
      meta: `${compCrons.length} scheduled · ${gdprReceipts.length} GDPR receipt(s)`,
      sessions: compSess,
      sel: compSel,
      hubIds: ["hub:gate"],
      surfaceIds: ["surf:vault"],
      prompt: "Audit active enterprise policies in / ml Cloud Memory for stale conflicts and summarize GDPR readiness.",
      description: "DPO compliance agent managing redaction floor, undo recovery, and GDPR Art. 17 erasure.",
    });
    seen.add("guardian-compliance");

    // 2. Host Kiro Crew Workspaces
    for (const a of crewAgents.slice(0, 6)) {
      const aName = String(a.name || "agent");
      if (seen.has(aName)) continue;
      seen.add(aName);
      const aSess = findSessions(aName, a.kiro_agent);
      const aMsgs = aSess.reduce((acc, s) => acc + Number(s.messages || 0), 0);
      const aSel = findSelActivity(aName, a.kiro_agent);
      const aRun = Boolean(a.running) || isRunningName(aName, a.kiro_agent);
      const aStall = isStalledName(aName, a.kiro_agent);
      actorList.push({
        id: `actor:${aName}`,
        agentName: aName,
        label: a.display_name || aName,
        kind: "workspace",
        roleLabel: `${a.source || "host"} · ws:${a.workspace || "default"}`,
        badge: aRun ? "Running" : aMsgs > 0 ? `${aMsgs} msgs` : "Ready",
        state: aStall ? "stalled" : aRun ? "running" : aMsgs > 0 ? "recent" : "idle",
        meta: aSess[0] ? `Last chat ${fmtShortTime(aSess[0].modified || aSess[0].created)} · ${shortenStoreId(a.memory_store)}` : `Store: ${shortenStoreId(a.memory_store)}`,
        sessions: aSess,
        sel: aSel,
        hubIds: ["hub:runtime"],
        surfaceIds: ["surf:sqlite", "surf:tools"],
        prompt: "",
        description: `Persistent Kiro Crew workspace (${a.workspace || "default"}) backed by local SQLite store ${a.memory_store || "default"}.`,
      });
    }

    // 3. Scheduled Cron Jobs
    for (const job of crons.slice(0, 4)) {
      const rawName = String(job.name || job.id || "cron");
      const slashIdx = rawName.indexOf("/");
      const shortName = slashIdx > 0 ? rawName.slice(slashIdx + 1) : rawName;
      const cd = fmtCountdown(job.next_run_ts);
      const fails = Number(job.consecutive_failures ?? 0);
      actorList.push({
        id: `actor:cron:${job.id || shortName}`,
        agentName: job.agent || "guardian-compliance",
        label: shortName,
        kind: "cron",
        roleLabel: `cron · ${job.agent || "default"}`,
        badge: job.is_running ? "Running" : job.enabled ? (cd || "Scheduled") : "Paused",
        state: fails > 0 ? "warn" : job.is_running ? "running" : job.enabled ? "scheduled" : "idle",
        meta: `${job.schedule || job.cron_expr || "-"} · ${fails}/${job.auto_pause_after_failures ?? 5} fails`,
        sessions: [],
        sel: { count: 0, denied: 0, lastEv: null },
        hubIds: ["hub:gate"],
        surfaceIds: ["surf:vault"],
        prompt: job.message || "",
        description: job.message || "Scheduled automated compliance audit.",
      });
    }

    // Center Hubs
    const hubList = [
      {
        id: "hub:runtime",
        label: "Kiro Runtime Bus",
        subtitle: `${runningCount}/${capTotal} active · burst cap ${gateEffective}/${capTotal}`,
        meta: `${crewAgents.length} workspaces · ${sessions.length} live sessions`,
        state: Number(healthCounts.stalled ?? 0) > 0 ? "stalled" : runningCount > 0 ? "running" : "idle",
        isCloud: false,
        targetTab: "fleet",
        description: `Supervises up to ${capTotal} concurrent subagent lanes with a burst concurrency cap (${gateEffective}) and ${stallAfter}s stall watchdog.`,
      },
      {
        id: "hub:gate",
        label: "/ ml PreToolUse Gate",
        subtitle: `${circuitStatus === "CLOSED" ? "Cloud Link: Healthy" : circuitStatus === "HALF_OPEN" ? "Cloud Link: Recovering" : "Cloud Link: Outage"} · ${hostRuleCount}+3 rules`,
        meta: latencyStats?.p50Ms != null ? `p50 ${latencyStats.p50Ms} ms · Outage: ${policyCfg.failModeDestructive === "fail_closed" ? "Block destructive" : "Allow"}` : "PreToolUse policy boundary",
        state: circuitStatus !== "CLOSED" ? "warn" : status?.apiReachable ? "running" : "warn",
        isCloud: true,
        targetTab: "security",
        description: `Intercepts tool calls before execution against ${hostRuleCount} Kiro host rules and / ml Cloud standing guardrails (exit code 2 on BLOCK).`,
      },
    ];

    // Right Target Surfaces
    const surfaceList = [
      {
        id: "surf:tools",
        label: "Host Shell & MCP Tools",
        subtitle: `${reconciledToolCalls} SEL tool calls`,
        meta: "113 cmd blocks · 194 strict schemas",
        state: "idle",
        isCloud: false,
        targetTab: "overview",
        description: "Guarded shell, filesystem, and MCP execution boundary monitored continuously by the SHA-256 Security Event Log.",
      },
      {
        id: "surf:sqlite",
        label: "Local SQLite Stores",
        subtitle: `${localMemCount} active · ${localScans} scans`,
        meta: `${crewAgents.length} host workspace store(s)`,
        state: "idle",
        isCloud: false,
        targetTab: "memory",
        description: "Host-local semantic & episodic SQLite memory stores attached to persistent Kiro Crew workspaces.",
      },
      {
        id: "surf:vault",
        label: "/ ml Cloud Vault",
        subtitle: `ns: ${namespace} · ${memories.length} rules`,
        meta: `Floor: ${policyCfg.minRedactPolicy || "soc2_coding"}`,
        state: status?.apiReachable ? "running" : "warn",
        isCloud: true,
        targetTab: "memory",
        description: "Cross-container governed cloud memory with storage-layer RBAC, reversible undo_token recovery, and signed GDPR Art. 17 erasure.",
      },
    ];

    // Directed Routing Edges (Actor -> Hub, Hub -> Surface)
    const edgeList = [];
    const edgeSeen = new Set();
    const pushEdge = (from, to, kind, active) => {
      const k = `${from}->${to}`;
      if (edgeSeen.has(k)) return;
      edgeSeen.add(k);
      edgeList.push({ id: k, from, to, kind, active });
    };

    for (const act of actorList) {
      for (const hid of act.hubIds) {
        pushEdge(act.id, hid, act.kind === "specialist" || act.kind === "cron" ? "cloud" : "runtime", act.state === "running" || act.state === "recent");
      }
    }
    // Runtime bus feeds Shell/MCP tools, SQLite stores, AND routes tool checks through PreToolUse Gate
    pushEdge("hub:runtime", "surf:tools", "runtime", reconciledToolCalls > 0);
    pushEdge("hub:runtime", "surf:sqlite", "runtime", localScans > 0 || crewAgents.length > 0);
    pushEdge("hub:gate", "surf:tools", "cloud", reconciledToolCalls > 0);
    pushEdge("hub:gate", "surf:vault", "cloud", Boolean(status?.apiReachable));

    const map = new Map();
    for (const n of [...actorList, ...hubList, ...surfaceList]) map.set(n.id, n);

    return { actors: actorList, hubs: hubList, surfaces: surfaceList, edges: edgeList, nodeById: map };
  }, [
    crewAgents,
    sessions,
    crons,
    selEvents,
    sessionHealth,
    openFailures,
    gdprReceipts,
    memories,
    localMemCount,
    localScans,
    namespace,
    policyCfg,
    hostRuleCount,
    circuitStatus,
    latencyStats,
    status,
    reconciledToolCalls,
    runningCount,
    capTotal,
    gateEffective,
    stallAfter,
    healthCounts,
  ]);

  // Build 32-lane live slot model from /api/sessions/health
  const lanes = useMemo(() => {
    const activeItems = [];
    for (const [k, v] of Object.entries(sessionHealth?.stalled || {})) {
      activeItems.push({ state: "stalled", label: v?.agent || k, detail: v?.reason || "Stalled > threshold", key: k });
    }
    for (const [k, v] of Object.entries(sessionHealth?.slots || {})) {
      if (sessionHealth?.stalled && sessionHealth.stalled[k]) continue;
      activeItems.push({ state: "running", label: v?.agent || v?.name || k, detail: v?.tool || "Executing lane", key: k });
    }
    for (const item of Array.isArray(sessionHealth?.waiting) ? sessionHealth.waiting : []) {
      activeItems.push({ state: "waiting", label: item?.agent || item?.key || "waiting", detail: item?.reason || "Waiting on tool/approval", key: item?.key || "wait" });
    }
    for (const item of Array.isArray(sessionHealth?.recovering) ? sessionHealth.recovering : []) {
      activeItems.push({ state: "recovering", label: item?.agent || item?.key || "recovering", detail: "Recovering session", key: item?.key || "recov" });
    }
    const qCount = Number(healthCounts.queued ?? 0);
    for (let i = 0; i < qCount; i += 1) {
      activeItems.push({ state: "queued", label: `queued-${i + 1}`, detail: "Queued for spawn gate", key: `q-${i}` });
    }

    return Array.from({ length: capTotal }, (_, idx) => {
      const bound = activeItems[idx] || null;
      return {
        index: idx + 1,
        inGate: idx < gateEffective,
        state: bound ? bound.state : "idle",
        label: bound ? bound.label : "",
        detail: bound ? bound.detail : idx < gateEffective ? "Ready inside adaptive spawn gate" : "Standby burst headroom lane",
      };
    });
  }, [sessionHealth, healthCounts, capTotal, gateEffective]);

  const stateColor = (st) => {
    if (st === "running") return palette.okStroke;
    if (st === "recent") return palette.accentStroke;
    if (st === "scheduled") return palette.infoStroke;
    if (st === "waiting" || st === "recovering" || st === "warn") return palette.warnStroke;
    if (st === "stalled") return palette.dangerStroke;
    if (st === "queued") return palette.infoStroke;
    return palette.mutedStroke;
  };

  // Layout geometry for Topology SVG
  const actorH = 48;
  const actorGap = 10;
  const topY = 30;
  const actorsTotalH = actors.length * actorH + Math.max(0, actors.length - 1) * actorGap;
  const svgH = Math.max(296, topY + actorsTotalH + 20);

  const nodeCoords = useMemo(() => {
    const pos = new Map();
    actors.forEach((a, i) => {
      const y = topY + i * (actorH + actorGap);
      pos.set(a.id, { x: 14, y, w: 256, h: actorH, cx: 142, cy: y + actorH / 2 });
    });
    const hubH = 74;
    const hubGap = 24;
    const hubBlockH = hubs.length * hubH + (hubs.length - 1) * hubGap;
    const hubStartY = topY + Math.max(0, (actorsTotalH - hubBlockH) / 2);
    hubs.forEach((hb, i) => {
      const y = hubStartY + i * (hubH + hubGap);
      pos.set(hb.id, { x: 356, y, w: 212, h: hubH, cx: 462, cy: y + hubH / 2 });
    });
    const surfH = 62;
    const surfGap = 16;
    const surfBlockH = surfaces.length * surfH + (surfaces.length - 1) * surfGap;
    const surfStartY = topY + Math.max(0, (actorsTotalH - surfBlockH) / 2);
    surfaces.forEach((sf, i) => {
      const y = surfStartY + i * (surfH + surfGap);
      pos.set(sf.id, { x: 654, y, w: 252, h: surfH, cx: 780, cy: y + surfH / 2 });
    });
    return pos;
  }, [actors, hubs, surfaces, actorsTotalH]);

  const focusNodeId = hoveredNodeId || selectedNodeId;
  const activeEdgesSet = useMemo(() => {
    if (!focusNodeId) return null;
    const set = new Set();
    const node = nodeById.get(focusNodeId);
    if (!node) return null;
    // Direct incident edges + 2-hop actor -> hub -> surface trace
    for (const e of edges) {
      if (e.from === focusNodeId || e.to === focusNodeId) set.add(e.id);
    }
    if (focusNodeId.startsWith("actor:") && Array.isArray(node.hubIds) && Array.isArray(node.surfaceIds)) {
      for (const hid of node.hubIds) {
        for (const sid of node.surfaceIds) {
          set.add(`${hid}->${sid}`);
        }
      }
    }
    return set;
  }, [focusNodeId, edges, nodeById]);

  const selectedNode = selectedNodeId ? nodeById.get(selectedNodeId) || null : null;
  const selectedLane = selectedLaneIdx != null ? lanes[selectedLaneIdx] || null : null;

  return h(
    "div",
    {
      "data-testid": "live-fleet-map",
      className: "border border-border bg-card rounded-xl p-4 shadow-none space-y-3",
    },
    // Header + Mode Switcher
    h(
      "div",
      { className: "flex flex-wrap items-center justify-between gap-2" },
      h(
        "div",
        { className: "min-w-0" },
        h(
          "div",
          { className: "flex flex-wrap items-center gap-2" },
          h("h2", { className: "text-[14px] font-semibold text-text-strong m-0 flex items-center gap-1.5" }, h(NetworkIcon, { size: 15, className: "text-accent shrink-0" }), "Live Fleet Map"),
          h(
            Pill,
            { tone: runningCount > 0 ? "ok" : "accent", palette },
            h("span", { className: "w-1.5 h-1.5 rounded-full", style: { background: runningCount > 0 ? palette.okStroke : palette.accentStroke } }),
            syncMode === "events" ? `Live SSE · ${runningCount}/${capTotal} active` : `Synced ${lastRefreshedAt || "-"} · ${runningCount}/${capTotal}`,
          ),
        ),
        h("div", { className: "text-[11px] text-muted mt-0.5" }, "Spatial topology of all fleet actors, policy gates, and stores, plus the live 32-lane execution matrix."),
      ),
      h(
        "div",
        { className: "inline-flex items-center p-0.5 rounded-lg bg-bg-elevated border border-border", role: "group", "aria-label": "Live fleet visualization mode" },
        ...[
          { id: "topology", label: "Topology", Icon: NetworkIcon },
          { id: "matrix", label: `${capTotal}-Lane Matrix`, Icon: BoxesIcon },
        ].map((m) =>
          h(
            "button",
            {
              key: m.id,
              type: "button",
              "aria-pressed": viewMode === m.id,
              onClick: () => setViewMode(m.id),
              style: viewMode === m.id ? { color: palette.accentText, background: palette.accentBg, borderColor: palette.accentBorder } : { borderColor: "transparent" },
              className: `px-2.5 py-1 rounded-md text-[11px] cursor-pointer border inline-flex items-center gap-1.5 ${
                viewMode === m.id ? "font-semibold" : "bg-transparent text-muted hover:text-text"
              }`,
            },
            h(m.Icon, { size: 12 }),
            m.label,
          ),
        ),
      ),
    ),

    // Always-visible Live State Legend Bar
    h(
      "div",
      { className: "flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-bg-elevated border border-border text-[11px]" },
      h(
        "div",
        { className: "flex flex-wrap items-center gap-y-1 text-muted", style: { columnGap: "14px" } },
        h("span", { className: "inline-flex items-center gap-1.5" }, h("span", { className: "w-2 h-2 rounded-full", style: { background: palette.okStroke } }), h("strong", { className: "text-text-strong font-medium" }, "Running"), " executing lane"),
        h("span", { className: "inline-flex items-center gap-1.5" }, h("span", { className: "w-2 h-2 rounded-full", style: { background: palette.accentStroke } }), h("strong", { className: "text-text-strong font-medium" }, "Active Chat"), " recent session"),
        h("span", { className: "inline-flex items-center gap-1.5" }, h("span", { className: "w-2 h-2 rounded-full", style: { background: palette.infoStroke } }), h("strong", { className: "text-text-strong font-medium" }, "Scheduled / Queued")),
        h("span", { className: "inline-flex items-center gap-1.5" }, h("span", { className: "w-2 h-2 rounded-full", style: { background: palette.warnStroke } }), h("strong", { className: "text-text-strong font-medium" }, "Waiting / Alert")),
        h("span", { className: "inline-flex items-center gap-1.5" }, h("span", { className: "w-2 h-2 rounded-full", style: { background: palette.dangerStroke } }), h("strong", { className: "text-text-strong font-medium" }, "Stalled")),
        h("span", { className: "inline-flex items-center gap-1.5" }, h("span", { className: "w-2 h-2 rounded-full", style: { background: palette.mutedStroke } }), "Idle / Ready"),
      ),
      h("span", { className: "text-[10.5px] font-mono text-muted" }, `${actors.length} actors · ${capTotal} lanes`),
    ),

    // MODE 1: STRUCTURED LIVE TOPOLOGY SVG
    viewMode === "topology"
      ? h(
          "div",
          { className: "space-y-3" },
          h(
            "div",
            { className: "rounded-xl border border-border bg-bg-elevated/35 overflow-hidden" },
            h(
              "svg",
              {
                viewBox: `0 0 920 ${svgH}`,
                width: 920,
                height: svgH,
                className: "w-full h-auto block select-none",
                role: "group",
                "aria-label": "Interactive live fleet topology connecting fleet actors through runtime and PreToolUse policy gate to memory and tool surfaces",
              },
              // Column Eyebrow Headers
              h("text", { x: 16, y: 18, fill: palette.textMuted, fontSize: 9.5, fontWeight: 700, letterSpacing: "0.06em" }, `FLEET ACTORS (${actors.length})`),
              h("text", { x: 358, y: 18, fill: palette.textMuted, fontSize: 9.5, fontWeight: 700, letterSpacing: "0.06em" }, "RUNTIME & GUARDRAIL GATE"),
              h("text", { x: 656, y: 18, fill: palette.textMuted, fontSize: 9.5, fontWeight: 700, letterSpacing: "0.06em" }, "MEMORY & TOOL SURFACES"),

              // Bezier Routing Edges
              ...edges.map((e) => {
                const a = nodeCoords.get(e.from);
                const b = nodeCoords.get(e.to);
                if (!a || !b) return null;
                const x1 = a.x + a.w;
                const y1 = a.cy;
                const x2 = b.x;
                const y2 = b.cy;
                const mx = (x1 + x2) / 2;
                const isHighlighted = !activeEdgesSet || activeEdgesSet.has(e.id);
                const stroke = e.kind === "cloud" ? palette.accentStroke : palette.mutedStroke;
                return h("path", {
                  key: e.id,
                  d: `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2 - 3} ${y2}`,
                  fill: "none",
                  stroke: isHighlighted ? stroke : palette.trackBg,
                  strokeWidth: activeEdgesSet && isHighlighted ? 2.25 : e.active ? 1.75 : 1.25,
                  strokeDasharray: e.kind === "cloud" ? undefined : "4 3",
                  opacity: isHighlighted ? (activeEdgesSet ? 0.95 : 0.65) : 0.22,
                });
              }),

              // Actor Nodes (Left Column)
              ...actors.map((act) => {
                const p = nodeCoords.get(act.id);
                const isSel = selectedNodeId === act.id;
                const isHov = hoveredNodeId === act.id;
                const dot = stateColor(act.state);
                const shortTitle = act.label.length > 25 ? `${act.label.slice(0, 23)}...` : act.label;
                const shortSub = act.roleLabel.length > 28 ? `${act.roleLabel.slice(0, 26)}...` : act.roleLabel;
                return h(
                  "g",
                  {
                    key: act.id,
                    role: "button",
                    tabIndex: 0,
                    "aria-pressed": isSel,
                    "aria-label": `${act.label} (${act.roleLabel}): ${act.badge}`,
                    style: { cursor: "pointer" },
                    onMouseEnter: () => setHoveredNodeId(act.id),
                    onMouseLeave: () => setHoveredNodeId(""),
                    onClick: () => setSelectedNodeId(isSel ? "" : act.id),
                    onKeyDown: (e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedNodeId(isSel ? "" : act.id);
                      }
                    },
                  },
                  h("rect", {
                    x: p.x,
                    y: p.y,
                    width: p.w,
                    height: p.h,
                    rx: 9,
                    fill: isSel ? palette.accentBg : palette.nodeBg,
                    stroke: isSel || isHov ? palette.accentStroke : act.kind === "specialist" ? palette.accentBorder : palette.nodeStroke,
                    strokeWidth: isSel ? 1.8 : 1.1,
                  }),
                  act.state === "running"
                    ? h("circle", { cx: p.x + 15, cy: p.y + 18, r: 7, fill: dot, opacity: 0.22 })
                    : null,
                  h("circle", { cx: p.x + 15, cy: p.y + 18, r: 3.8, fill: dot }),
                  h("text", { x: p.x + 26, y: p.y + 21, fill: palette.textStrong, fontSize: 11.5, fontWeight: 600 }, shortTitle),
                  h("text", { x: p.x + p.w - 10, y: p.y + 21, textAnchor: "end", fill: act.state === "running" ? palette.okText : palette.accentText, fontSize: 9.5, fontWeight: 600 }, act.badge),
                  h("text", { x: p.x + 26, y: p.y + 36, fill: palette.textMuted, fontSize: 9.5 }, shortSub),
                );
              }),

              // Center Hub Nodes
              ...hubs.map((hb) => {
                const p = nodeCoords.get(hb.id);
                const isSel = selectedNodeId === hb.id;
                const isHov = hoveredNodeId === hb.id;
                const dot = stateColor(hb.state);
                return h(
                  "g",
                  {
                    key: hb.id,
                    role: "button",
                    tabIndex: 0,
                    "aria-pressed": isSel,
                    "aria-label": `${hb.label}: ${hb.subtitle}`,
                    style: { cursor: "pointer" },
                    onMouseEnter: () => setHoveredNodeId(hb.id),
                    onMouseLeave: () => setHoveredNodeId(""),
                    onClick: () => setSelectedNodeId(isSel ? "" : hb.id),
                    onKeyDown: (e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedNodeId(isSel ? "" : hb.id);
                      }
                    },
                  },
                  h("rect", {
                    x: p.x,
                    y: p.y,
                    width: p.w,
                    height: p.h,
                    rx: 10,
                    fill: isSel ? palette.accentBg : hb.isCloud ? palette.accentBg : palette.nodeBg,
                    stroke: isSel || isHov ? palette.accentStroke : hb.isCloud ? palette.accentBorder : palette.nodeStroke,
                    strokeWidth: isSel ? 1.8 : 1.25,
                  }),
                  h("circle", { cx: p.x + 15, cy: p.y + 22, r: 4, fill: dot }),
                  h("text", { x: p.x + 26, y: p.y + 25, fill: palette.textStrong, fontSize: 12, fontWeight: 700 }, hb.label),
                  h("text", { x: p.x + 14, y: p.y + 44, fill: hb.isCloud ? palette.accentText : palette.textStrong, fontSize: 10.5, fontWeight: 600 }, hb.subtitle),
                  h("text", { x: p.x + 14, y: p.y + 59, fill: palette.textMuted, fontSize: 9.5 }, hb.meta),
                );
              }),

              // Right Target Surface Nodes
              ...surfaces.map((sf) => {
                const p = nodeCoords.get(sf.id);
                const isSel = selectedNodeId === sf.id;
                const isHov = hoveredNodeId === sf.id;
                const dot = stateColor(sf.state);
                return h(
                  "g",
                  {
                    key: sf.id,
                    role: "button",
                    tabIndex: 0,
                    "aria-pressed": isSel,
                    "aria-label": `${sf.label}: ${sf.subtitle}`,
                    style: { cursor: "pointer" },
                    onMouseEnter: () => setHoveredNodeId(sf.id),
                    onMouseLeave: () => setHoveredNodeId(""),
                    onClick: () => setSelectedNodeId(isSel ? "" : sf.id),
                    onKeyDown: (e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedNodeId(isSel ? "" : sf.id);
                      }
                    },
                  },
                  h("rect", {
                    x: p.x,
                    y: p.y,
                    width: p.w,
                    height: p.h,
                    rx: 10,
                    fill: isSel ? palette.accentBg : sf.isCloud ? palette.accentBg : palette.nodeBg,
                    stroke: isSel || isHov ? palette.accentStroke : sf.isCloud ? palette.accentBorder : palette.nodeStroke,
                    strokeWidth: isSel ? 1.8 : 1.15,
                  }),
                  h("circle", { cx: p.x + 15, cy: p.y + 20, r: 3.8, fill: dot }),
                  h("text", { x: p.x + 26, y: p.y + 23, fill: palette.textStrong, fontSize: 11.5, fontWeight: 600 }, sf.label),
                  h("text", { x: p.x + 14, y: p.y + 39, fill: sf.isCloud ? palette.accentText : palette.textStrong, fontSize: 10, fontWeight: 600 }, sf.subtitle),
                  h("text", { x: p.x + 14, y: p.y + 52, fill: palette.textMuted, fontSize: 9.5 }, sf.meta),
                );
              }),
            ),
          ),

          // Interactive Selected Node Inspector Drawer
          selectedNode
            ? h(
                "div",
                { className: "p-3 rounded-lg bg-bg-elevated border space-y-2 text-[12px]", style: { borderColor: palette.accentBorder } },
                h(
                  "div",
                  { className: "flex flex-wrap items-center justify-between gap-2" },
                  h(
                    "div",
                    { className: "flex flex-wrap items-center gap-2 min-w-0" },
                    h("span", { className: "w-2.5 h-2.5 rounded-full shrink-0", style: { background: stateColor(selectedNode.state) } }),
                    h("span", { className: "font-semibold text-text-strong" }, selectedNode.label),
                    selectedNode.roleLabel ? h(Pill, { tone: "muted", palette }, selectedNode.roleLabel) : null,
                    selectedNode.badge ? h(Pill, { tone: selectedNode.state === "running" ? "ok" : "accent", palette }, selectedNode.badge) : null,
                  ),
                  h(
                    "div",
                    { className: "flex flex-wrap items-center gap-1.5 shrink-0" },
                    selectedNode.agentName
                      ? h(
                          "button",
                          {
                            type: "button",
                            onClick: () => onLaunchChat && onLaunchChat(selectedNode.agentName, selectedNode.prompt || ""),
                            className: "px-2.5 py-1 rounded bg-accent text-white text-[11px] font-medium border-0 cursor-pointer inline-flex items-center gap-1",
                          },
                          h(MessageSquareIcon, { size: 11 }),
                          "Open Chat",
                        )
                      : null,
                    selectedNode.agentName
                      ? h(
                          "button",
                          {
                            type: "button",
                            onClick: () => onFilterRecorder && onFilterRecorder(selectedNode.agentName),
                            className: "px-2.5 py-1 rounded border border-border bg-card text-text text-[11px] cursor-pointer inline-flex items-center gap-1",
                          },
                          h(Radar, { size: 11 }),
                          "Filter Flight Recorder",
                        )
                      : null,
                    selectedNode.targetTab && selectedNode.targetTab !== "fleet"
                      ? h(
                          "button",
                          {
                            type: "button",
                            onClick: () => onSelectTab && onSelectTab(selectedNode.targetTab),
                            className: "px-2.5 py-1 rounded border border-border bg-card text-text text-[11px] cursor-pointer inline-flex items-center gap-1",
                          },
                          "Open Tab",
                          h(ArrowRightIcon, { size: 11 }),
                        )
                      : null,
                    h(
                      "button",
                      {
                        type: "button",
                        onClick: () => setSelectedNodeId(""),
                        className: "px-2 py-1 rounded border border-border bg-transparent text-muted hover:text-text text-[11px] cursor-pointer inline-flex items-center gap-1",
                      },
                      h(CloseIcon, { size: 11 }),
                      "Close",
                    ),
                  ),
                ),
                h("div", { className: "text-[11.5px] text-text leading-snug" }, selectedNode.description),
                h(
                  "div",
                  { className: "flex flex-wrap items-center gap-x-4 gap-y-1 text-[10.5px] font-mono text-muted" },
                  selectedNode.meta ? h("span", null, selectedNode.meta) : null,
                  selectedNode.sel && selectedNode.sel.count > 0 ? h("span", null, `SEL matches: ${selectedNode.sel.count} (${selectedNode.sel.denied} denied/err)`) : null,
                ),
              )
            : null,
        )
      : // MODE 2: 32-LANE LIVE EXECUTION MATRIX ("AIR TRAFFIC CONTROL" GRID)
        h(
          "div",
          { className: "space-y-3" },
          h(
            "div",
            { className: "flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted" },
            h(
              "span",
              null,
              `Lanes #01-#${String(gateEffective).padStart(2, "0")} sit inside the dashed Burst Concurrency Cap (instant startup window); lanes #${String(gateEffective + 1).padStart(2, "0")}-#${String(capTotal).padStart(2, "0")} provide elastic headroom up to ceiling ${capTotal}.`,
            ),
            h("span", { className: "font-mono text-text-strong" }, `${runningCount} active / ${capTotal - runningCount} available`),
          ),
          h(
            "div",
            {
              style: {
                display: "grid",
                gridTemplateColumns: isWideMatrix ? "repeat(8, minmax(0, 1fr))" : "repeat(4, minmax(0, 1fr))",
                gap: "8px",
              },
            },
            ...lanes.map((lane, idx) => {
              const isSel = selectedLaneIdx === idx;
              const col = stateColor(lane.state);
              const active = lane.state !== "idle";
              return h(
                "button",
                {
                  key: lane.index,
                  type: "button",
                  "aria-pressed": isSel,
                  onClick: () => setSelectedLaneIdx(isSel ? null : idx),
                  style: {
                    borderColor: isSel ? palette.accentStroke : active ? col : lane.inGate ? palette.accentBorder : palette.nodeStroke,
                    borderStyle: lane.inGate && !active && !isSel ? "dashed" : "solid",
                    background: isSel ? palette.accentBg : active ? palette.okBg : lane.inGate ? palette.nodeBg : "transparent",
                  },
                  className: "p-2 rounded-lg border text-left cursor-pointer transition-colors space-y-1 min-w-0",
                },
                h(
                  "div",
                  { className: "flex items-center justify-between gap-1" },
                  h("span", { className: "text-[10px] font-mono font-bold text-text-strong" }, `#${String(lane.index).padStart(2, "0")}`),
                  h("span", { className: "w-2 h-2 rounded-full shrink-0", style: { background: col } }),
                ),
                h(
                  "div",
                  { className: "text-[10px] font-mono truncate", style: { color: active ? palette.textStrong : palette.textMuted } },
                  active ? lane.label : lane.inGate ? "Burst Ready" : "Standby",
                ),
              );
            }),
          ),

          // Selected Lane Telemetry Strip
          selectedLane
            ? h(
                "div",
                { className: "p-3 rounded-lg bg-bg-elevated border flex flex-wrap items-center justify-between gap-2 text-[11.5px]", style: { borderColor: palette.accentBorder } },
                h(
                  "div",
                  { className: "flex flex-wrap items-center gap-2 font-mono" },
                  h("span", { className: "font-bold text-text-strong" }, `Lane #${String(selectedLane.index).padStart(2, "0")}`),
                  h(Pill, { tone: selectedLane.state === "stalled" ? "danger" : selectedLane.state === "running" ? "ok" : selectedLane.inGate ? "accent" : "muted", palette }, selectedLane.state.toUpperCase()),
                  h("span", { className: "text-muted" }, selectedLane.inGate ? `Burst Concurrency Cap (1-${gateEffective})` : `Elastic Headroom (${gateEffective + 1}-${capTotal})`),
                  h("span", { className: "text-text" }, `· ${selectedLane.detail}`),
                ),
                h(
                  "button",
                  {
                    type: "button",
                    onClick: () => setSelectedLaneIdx(null),
                    className: "px-2 py-0.5 rounded border border-border bg-card text-muted hover:text-text text-[11px] cursor-pointer inline-flex items-center gap-1",
                  },
                  h(CloseIcon, { size: 11 }),
                  "Close",
                ),
              )
            : null,

          // Live Actor Heartbeat Strip beneath the 32 lanes
          h(
            "div",
            { className: "pt-2 border-t border-border space-y-1.5" },
            h("div", { className: "text-[10.5px] font-semibold uppercase tracking-wider text-muted" }, "Fleet Actor Heartbeat Strip"),
            h(
              "div",
              { className: "flex flex-wrap items-center gap-1.5" },
              ...actors.map((act) =>
                h(
                  "button",
                  {
                    key: act.id,
                    type: "button",
                    onClick: () => {
                      setSelectedNodeId(act.id);
                      setViewMode("topology");
                    },
                    className: "px-2.5 py-1 rounded-md border border-border bg-bg-elevated hover:border-accent text-[11px] cursor-pointer inline-flex items-center gap-1.5",
                  },
                  h("span", { className: "w-2 h-2 rounded-full shrink-0", style: { background: stateColor(act.state) } }),
                  h("span", { className: "font-medium text-text-strong" }, act.label),
                  h("span", { className: "font-mono text-[10px] text-muted" }, act.badge),
                ),
              ),
            ),
          ),
        ),
  );
}

// =============================================================================
// MAIN PRODUCTION OBSERVATORY APP
// =============================================================================
function KiroObservatoryApp() {
  const api = useAppApi();
  const launcher = useChatLauncher ? useChatLauncher() : null;
  const notify = useNotify ? useNotify() : null;
  const theme = useTheme ? useTheme() : { mode: "light" };
  const isDark = detectIsDark(theme);
  const palette = useMemo(() => getPalette(isDark), [isDark]);

  // 4 production mental-model tabs
  const [tab, setTab] = useState("overview");
  // Default event-driven sync (eliminates 15s self-induced SEL log spam!)
  const [syncMode, setSyncMode] = useState("events"); // events | 30s | 60s | paused
  const [lastRefreshedAt, setLastRefreshedAt] = useState("");
  const [globalError, setGlobalError] = useState("");

  // Host Observatory State
  const [loadingHost, setLoadingHost] = useState(false);
  const [hostLoaded, setHostLoaded] = useState(false);
  const [selVerify, setSelVerify] = useState(null);
  const [selEvents, setSelEvents] = useState([]);
  const [recurringFailures, setRecurringFailures] = useState([]);
  const [failureWindowDays, setFailureWindowDays] = useState(7);
  const [securityControls, setSecurityControls] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [sessionHealth, setSessionHealth] = useState(null);
  const [usage, setUsage] = useState(null);
  const [localMemObs, setLocalMemObs] = useState(null);
  const [crewAgents, setCrewAgents] = useState([]);
  const [crons, setCrons] = useState([]);
  const [hooks, setHooks] = useState([]);

  // Durable Production Ledger State (loaded from backend ledger.json)
  const [ledger, setLedger] = useState(null);
  const [namespaces, setNamespaces] = useState(["kirocrew-guardian"]);
  const [addingNamespace, setAddingNamespace] = useState(false);
  const [newNamespaceInput, setNewNamespaceInput] = useState("");

  // Flight Recorder UX filters (3-Mode Black-Box Recorder: swimlanes | patterns | raw)
  const [recorderView, setRecorderView] = useState("swimlanes");
  const [timeRange, setTimeRange] = useState("all"); // 15m | 1h | 24h | all
  const [hideAuthNoise, setHideAuthNoise] = useState(true);
  const [dedupeRepeats, setDedupeRepeats] = useState(false);
  const [eventFilter, setEventFilter] = useState("all");
  const [eventSearch, setEventSearch] = useState("");
  const [selectedBucket, setSelectedBucket] = useState(null);
  const [expandedEventId, setExpandedEventId] = useState("");
  const [expandedAuditId, setExpandedAuditId] = useState("");
  const [expandedControls, setExpandedControls] = useState({});
  const [memoryKindFilter, setMemoryKindFilter] = useState("all"); // all | sel_guardrail | standing_rule | stale
  const [visibleRows, setVisibleRows] = useState(40);
  const [showTriagedFailures, setShowTriagedFailures] = useState(false);
  const [controlSearch, setControlSearch] = useState("");

  // Backtested Rule Authoring Workbench State
  const [draftRule, setDraftRule] = useState(null); // { signature, text, policy }
  const [runningBacktest, setRunningBacktest] = useState(false);
  const [backtestReport, setBacktestReport] = useState(null);
  const [promotingRule, setPromotingRule] = useState(false);

  // / ml Cloud Vault State
  const [status, setStatus] = useState(null);
  const [namespace, setNamespace] = useState("kirocrew-guardian");
  const [memories, setMemories] = useState([]);
  const [loadingVault, setLoadingVault] = useState(false);
  const [vaultStaleCache, setVaultStaleCache] = useState(false);
  const [vaultError, setVaultError] = useState("");

  // Vault Search, Rule Add, Bulk Select & Typed GDPR Purge Modal
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState(null);
  const [searchLatencyMs, setSearchLatencyMs] = useState(null);
  const [searching, setSearching] = useState(false);
  const [newRuleText, setNewRuleText] = useState("");
  const [redactPolicy, setRedactPolicy] = useState("soc2_coding");
  const [addingRule, setAddingRule] = useState(false);
  const [lastAddInfo, setLastAddInfo] = useState(null);
  const [selectedMemoryIds, setSelectedMemoryIds] = useState([]);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [purgeTarget, setPurgeTarget] = useState(null); // { id, text }
  const [purgeReason, setPurgeReason] = useState("");
  const [purgePhrase, setPurgePhrase] = useState("");
  const [busyMemoryId, setBusyMemoryId] = useState("");

  // Tab 3: PreToolUse Gate Evaluator + Policy Form + Collapsible Diagnostics
  const [toolName, setToolName] = useState("execute_bash");
  const [actionText, setActionText] = useState("");
  const [replayedEventId, setReplayedEventId] = useState("");
  const [simulateOutage, setSimulateOutage] = useState(false);
  const [interveneResult, setInterveneResult] = useState(null);
  const [runningIntervene, setRunningIntervene] = useState(false);

  const [polMinRedact, setPolMinRedact] = useState("soc2_coding");
  const [polFailDestructive, setPolFailDestructive] = useState("fail_closed");
  const [polFailReadonly, setPolFailReadonly] = useState("fail_open");
  const [polStaleDays, setPolStaleDays] = useState(60);
  const [polWebhook, setPolWebhook] = useState("");
  const [savingPolicy, setSavingPolicy] = useState(false);
  const [testingWebhook, setTestingWebhook] = useState(false);

  const [showDiagnostics, setShowDiagnostics] = useState(false);
  const [probeResult, setProbeResult] = useState(null);
  const [runningProbe, setRunningProbe] = useState(false);

  // Connection Settings Form & Fleet UI state
  const [cfgApiKey, setCfgApiKey] = useState("");
  const [cfgBaseUrl, setCfgBaseUrl] = useState("https://api.slashml.ai");
  const [cfgNamespace, setCfgNamespace] = useState("kirocrew-guardian");
  const [savingCfg, setSavingCfg] = useState(false);
  const [testingConn, setTestingConn] = useState(false);
  const [expandedCronId, setExpandedCronId] = useState("");

  const toast = useCallback(
    (msg, kind = "info") => {
      if (typeof notify === "function") {
        try {
          notify(msg, { type: kind });
        } catch {
          // ignore
        }
      }
    },
    [notify],
  );

  const safeGet = useCallback(
    async (path) => {
      try {
        return await api.get(path);
      } catch {
        return null;
      }
    },
    [api],
  );

  const refreshLedger = useCallback(async () => {
    const data = await safeGet(`${API_BASE}/ledger`);
    if (!data || !data.ok) return;
    setLedger(data);
    if (Array.isArray(data.namespaces) && data.namespaces.length > 0) {
      setNamespaces(data.namespaces);
    }
    if (data.policy) {
      setPolMinRedact(data.policy.minRedactPolicy || "soc2_coding");
      setPolFailDestructive(data.policy.failModeDestructive || "fail_closed");
      setPolFailReadonly(data.policy.failModeReadonly || "fail_open");
      setPolStaleDays(data.policy.staleDays ?? 60);
      setPolWebhook(data.policy.alertWebhookUrl || "");
      setRedactPolicy((cur) =>
        (POLICY_RANK[cur] || 0) < (POLICY_RANK[data.policy.minRedactPolicy] || 2)
          ? data.policy.minRedactPolicy
          : cur,
      );
    }
  }, [safeGet]);

  const refreshHostObservatory = useCallback(async () => {
    setLoadingHost(true);
    try {
      const [
        verifyData,
        eventsData,
        failData,
        postureData,
        sessionsData,
        healthData,
        usageData,
        memObsData,
        agentsData,
        cronsData,
        hooksData,
      ] = await Promise.all([
        safeGet("/api/sel/verify"),
        safeGet("/api/sel/events?limit=500"),
        safeGet("/api/sel/recurring-failures"),
        safeGet("/api/security/posture"),
        safeGet("/api/sessions"),
        safeGet("/api/sessions/health"),
        safeGet("/api/usage"),
        safeGet("/api/memory/observability"),
        safeGet("/api/agents"),
        safeGet("/api/crons"),
        safeGet("/api/hooks"),
      ]);

      if (verifyData) setSelVerify(verifyData);
      if (eventsData) {
        setSelEvents(Array.isArray(eventsData) ? eventsData : Array.isArray(eventsData.events) ? eventsData.events : []);
      }
      if (failData) {
        setRecurringFailures(Array.isArray(failData.failures) ? failData.failures : []);
        if (typeof failData.window_days === "number") setFailureWindowDays(failData.window_days);
      }
      if (postureData) setSecurityControls(Array.isArray(postureData.controls) ? postureData.controls : []);
      if (sessionsData) {
        setSessions(Array.isArray(sessionsData) ? sessionsData : Array.isArray(sessionsData.sessions) ? sessionsData.sessions : []);
      }
      if (healthData) setSessionHealth(healthData);
      if (usageData) setUsage(usageData);
      if (memObsData) setLocalMemObs(memObsData);
      if (agentsData) {
        setCrewAgents(Array.isArray(agentsData) ? agentsData : Array.isArray(agentsData.agents) ? agentsData.agents : []);
      }
      if (cronsData) {
        setCrons(Array.isArray(cronsData) ? cronsData : Array.isArray(cronsData.jobs) ? cronsData.jobs : []);
      }
      if (hooksData) {
        setHooks(Array.isArray(hooksData) ? hooksData : Array.isArray(hooksData.hooks) ? hooksData.hooks : []);
      }
      setLastRefreshedAt(new Date().toLocaleTimeString([], { hour12: false }));
    } finally {
      setLoadingHost(false);
      setHostLoaded(true);
    }
  }, [safeGet]);

  const refreshCloudVault = useCallback(
    async (nsOverride) => {
      setLoadingVault(true);
      setGlobalError("");
      setVaultError("");
      try {
        const qs = nsOverride ? `?namespace=${encodeURIComponent(nsOverride)}` : "";
        const st = await api.get(`${API_BASE}/status${qs}`);
        setStatus(st);
        const effNs = nsOverride || st.namespace || "kirocrew-guardian";
        setNamespace(effNs);
        setCfgBaseUrl(st.baseUrl || "https://api.slashml.ai");
        setCfgNamespace(effNs);
        if (st.hasApiKey) {
          const list = await api.get(`${API_BASE}/vault/memories?namespace=${encodeURIComponent(effNs)}&limit=100`);
          setMemories(Array.isArray(list.memories) ? list.memories : []);
          setVaultStaleCache(Boolean(list.staleCache));
        } else {
          setMemories([]);
          setVaultStaleCache(false);
        }
      } catch (err) {
        const msg = err?.message || String(err);
        setVaultError(msg);
        setGlobalError(msg);
      } finally {
        setLoadingVault(false);
      }
    },
    [api],
  );

  const refreshAll = useCallback(() => {
    refreshHostObservatory();
    refreshCloudVault(namespace);
    refreshLedger();
  }, [refreshHostObservatory, refreshCloudVault, refreshLedger, namespace]);

  useEffect(() => {
    refreshHostObservatory();
    refreshCloudVault();
    refreshLedger();
  }, [refreshHostObservatory, refreshCloudVault, refreshLedger]);

  useEffect(() => {
    if (syncMode === "paused" || syncMode === "events") return undefined;
    const intervalMs = syncMode === "30s" ? 30000 : 60000;
    const id = setInterval(() => {
      refreshHostObservatory();
    }, intervalMs);
    return () => clearInterval(id);
  }, [syncMode, refreshHostObservatory]);

  const handleHostEvent = useCallback(() => {
    if (syncMode !== "paused") {
      refreshHostObservatory();
    }
  }, [syncMode, refreshHostObservatory]);

  if (useAppEvents) {
    useAppEvents("agent:status", handleHostEvent);
    useAppEvents("slots", handleHostEvent);
    useAppEvents("notification", handleHostEvent);
  }

  // Time-range filtered events
  const windowedEvents = useMemo(() => {
    if (timeRange === "all") return selEvents;
    const cutoffMs =
      timeRange === "15m"
        ? Date.now() - 15 * 60 * 1000
        : timeRange === "1h"
          ? Date.now() - 60 * 60 * 1000
          : Date.now() - 24 * 60 * 60 * 1000;
    return selEvents.filter((ev) => {
      const ts = new Date(ev.timestamp || 0).getTime();
      return Number.isFinite(ts) && ts >= cutoffMs;
    });
  }, [selEvents, timeRange]);

  const hiddenHeartbeatCount = useMemo(
    () => windowedEvents.filter((ev) => ev.operation === "dashboard.token_auth" && classifyOutcome(ev) !== "danger").length,
    [windowedEvents],
  );
  // Apply ping exclusion to Audit Pulse & Donut too so auth heartbeats never distort signal charts
  const pulseEvents = useMemo(() => {
    if (!hideAuthNoise) return windowedEvents;
    return windowedEvents.filter((ev) => !(ev.operation === "dashboard.token_auth" && classifyOutcome(ev) !== "danger"));
  }, [windowedEvents, hideAuthNoise]);

  const timeBuckets = useMemo(() => buildTimeBuckets(pulseEvents, 16), [pulseEvents]);

  const rawFilteredEvents = useMemo(() => {
    const q = eventSearch.trim().toLowerCase();
    const bucket = selectedBucket !== null ? timeBuckets[selectedBucket] : null;
    return pulseEvents.filter((ev) => {
      const cls = classifyOutcome(ev);
      if (bucket) {
        const ts = new Date(ev.timestamp || 0).getTime();
        if (!(ts >= bucket.startTs && ts <= bucket.endTs + 1)) return false;
      }
      const evType = String(ev.event_type || "").toLowerCase();
      if (eventFilter === "denied" && cls !== "danger") return false;
      if (eventFilter === "tools" && evType !== "tool_invocation") return false;
      if (eventFilter === "governance" && evType !== "governance_decision") return false;
      if (!q) return true;
      const hay = `${ev.event_type || ""} ${ev.operation || ""} ${humanizeOperation(ev)} ${ev.caller_identity || ""} ${ev.outcome || ""} ${ev.resources || ""} ${ev.error || ""}`.toLowerCase();
      return hay.includes(q);
    });
  }, [pulseEvents, selectedBucket, timeBuckets, eventFilter, eventSearch]);

  const filteredEvents = useMemo(() => {
    if (!dedupeRepeats || recorderView !== "raw") return rawFilteredEvents.map((ev) => ({ ev, repeatCount: 1 }));
    const collapsed = [];
    for (const ev of rawFilteredEvents) {
      const key = `${ev.operation || ""}|${ev.outcome || ""}|${ev.error || ""}`;
      const prev = collapsed[collapsed.length - 1];
      if (prev && prev.dedupeKey === key) {
        prev.repeatCount += 1;
      } else {
        collapsed.push({ ev, repeatCount: 1, dedupeKey: key });
      }
    }
    return collapsed;
  }, [rawFilteredEvents, dedupeRepeats, recorderView]);

  // Triage-aware recurring failures
  const triageState = ledger?.triageState || {};
  const openFailures = useMemo(
    () =>
      recurringFailures.filter((f) => {
        const sig = String(f.signature || f.error || "");
        const st = triageState[sig]?.status;
        return !st || st === "open";
      }),
    [recurringFailures, triageState],
  );
  const triagedCount = Math.max(0, recurringFailures.length - openFailures.length);
  const displayedFailures = showTriagedFailures ? recurringFailures : openFailures;

  // Dynamic workspace summary from live Kiro Crew agents (zero hardcoded paths)
  const workspaceSummary = useMemo(() => {
    const ws = Array.from(new Set(crewAgents.map((a) => a.workspace).filter(Boolean)));
    if (ws.length === 0) return `Namespace: ${namespace}`;
    const preview = ws.slice(0, 2).join(", ");
    return `${ws.length} workspace${ws.length === 1 ? "" : "s"}: ${preview}${ws.length > 2 ? "..." : ""}`;
  }, [crewAgents, namespace]);

  // Actions
  const handleSwitchNamespace = async (nextNs) => {
    const cleaned = String(nextNs || "").trim();
    if (!cleaned) return;
    setGlobalError("");
    try {
      await api.post(`${API_BASE}/namespaces`, { namespace: cleaned, setDefault: true });
      setNamespace(cleaned);
      setSearchResults(null);
      setSelectedMemoryIds([]);
      setPurgeTarget(null);
      setPurgeReason("");
      setPurgePhrase("");
      toast(`Switched namespace to ${cleaned}`, "info");
      await Promise.all([refreshCloudVault(cleaned), refreshLedger()]);
    } catch (err) {
      setGlobalError(err?.message || String(err));
    }
  };

  const handleAddNamespaceSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    const cleaned = newNamespaceInput.trim();
    if (!cleaned) return;
    await handleSwitchNamespace(cleaned);
    setNewNamespaceInput("");
    setAddingNamespace(false);
  };

  const openDraftWorkbench = (failureOrEvent, isFailure = true) => {
    const minPol = ledger?.policy?.minRedactPolicy || "soc2_coding";
    if (isFailure) {
      const sig = String(failureOrEvent.signature || failureOrEvent.error || "unknown");
      const text = `STANDING RULE (Kiro SEL ${failureOrEvent.tool_kind || "runtime"} guardrail): Recurring failure "${sig}" occurred ${failureOrEvent.hits || 1} time(s) across ${failureOrEvent.sessions || 1} session(s) (${failureOrEvent.error || "nonzero exit"}). Validate preconditions and surface remediation before repeating this operation.`;
      setDraftRule({ signature: sig, text, policy: minPol });
    } else {
      const op = String(failureOrEvent.operation || failureOrEvent.tool_kind || "operation");
      const detail = String(failureOrEvent.error || failureOrEvent.resources || "");
      const sig = detail ? `${op}|||${detail.slice(0, 64)}` : op;
      const text = `STANDING RULE (Kiro ${op} guardrail): Before executing "${op}"${detail ? ` on "${detail.slice(0, 80)}"` : ""}, verify preconditions and block unsafe retries.`;
      setDraftRule({ signature: sig, text, policy: minPol });
      setTab("overview");
    }
    setBacktestReport(null);
  };

  const runDraftBacktest = async () => {
    if (!draftRule?.text?.trim()) return;
    setRunningBacktest(true);
    setGlobalError("");
    try {
      const res = await api.post(`${API_BASE}/guardrail/backtest`, {
        ruleText: draftRule.text.trim(),
        targetSignature: draftRule.signature || "",
        redactPolicy: draftRule.policy || "soc2_coding",
        events: selEvents.slice(0, 500),
      });
      setBacktestReport(res);
      await refreshLedger();
    } catch (err) {
      setGlobalError(err?.message || String(err));
    } finally {
      setRunningBacktest(false);
    }
  };

  const promoteDraftRule = async () => {
    if (!draftRule?.text?.trim()) return;
    setPromotingRule(true);
    setGlobalError("");
    try {
      const res = await api.post(`${API_BASE}/vault/memorize`, {
        namespace,
        text: draftRule.text.trim(),
        redactPolicy: draftRule.policy || "soc2_coding",
        kind: "sel_guardrail",
        targetSignature: draftRule.signature || "",
        backtested: Boolean(backtestReport),
      });
      toast(`Promoted standing rule (${res.effectivePolicy}) in ${res.latencyMs} ms`, "success");
      setDraftRule(null);
      setBacktestReport(null);
      await Promise.all([refreshCloudVault(namespace), refreshLedger()]);
    } catch (err) {
      setGlobalError(err?.message || String(err));
    } finally {
      setPromotingRule(false);
    }
  };

  const handleTriage = async (signature, nextStatus, note = "") => {
    setGlobalError("");
    try {
      await api.post(`${API_BASE}/triage`, { signature, status: nextStatus, note });
      toast(`Failure "${signature.slice(0, 32)}" marked ${nextStatus}`, "info");
      await refreshLedger();
    } catch (err) {
      setGlobalError(err?.message || String(err));
    }
  };

  const replayEventInGate = (ev) => {
    const inferredTool = ev.tool_kind || (String(ev.operation || "").includes("git") ? "execute_bash" : ev.operation || "execute_bash");
    const cmdText = [ev.operation, ev.resources, ev.error].filter(Boolean).join(" | ");
    setToolName(String(inferredTool));
    setActionText(cmdText || "Recorded Flight Recorder operation");
    setReplayedEventId(ev.event_id || (ev.entry_hash || "").slice(0, 8));
    setInterveneResult(null);
    setTab("security");
  };

  const handleExportFlightRecorder = () => {
    const jsonl = filteredEvents.map((row) => JSON.stringify(row.ev)).join("\n");
    triggerDownload(`kiro-flight-recorder-${Date.now()}.jsonl`, jsonl, "application/x-ndjson");
    toast(`Exported ${filteredEvents.length} Flight Recorder events (JSONL)`, "success");
  };

  const handleExportComplianceBundle = async () => {
    try {
      const bundle = await api.get(`${API_BASE}/ledger/export`);
      triggerDownload(`slashml-observatory-compliance-${Date.now()}.json`, JSON.stringify(bundle, null, 2));
      toast("Downloaded signed compliance & audit bundle", "success");
    } catch (err) {
      setGlobalError(err?.message || String(err));
    }
  };

  const handleSearch = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    const q = searchQuery.trim();
    if (!q) {
      setSearchResults(null);
      return;
    }
    setSearching(true);
    setGlobalError("");
    try {
      const data = await api.post(`${API_BASE}/vault/search`, { namespace, query: q, topK: 10 });
      setSearchResults(Array.isArray(data.results) ? data.results : []);
      setSearchLatencyMs(data.latencyMs ?? null);
    } catch (err) {
      setGlobalError(err?.message || String(err));
    } finally {
      setSearching(false);
    }
  };

  const handleAddRule = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    const text = newRuleText.trim();
    if (!text) return;
    setAddingRule(true);
    setGlobalError("");
    try {
      const data = await api.post(`${API_BASE}/vault/memorize`, { namespace, text, redactPolicy });
      setLastAddInfo(data);
      setNewRuleText("");
      toast(`Standing rule stored (${data.effectivePolicy})`, "success");
      await Promise.all([refreshCloudVault(namespace), refreshLedger()]);
    } catch (err) {
      setGlobalError(err?.message || String(err));
    } finally {
      setAddingRule(false);
    }
  };

  const handleForget = async (mem) => {
    if (!mem?.id) return;
    setBusyMemoryId(mem.id);
    setGlobalError("");
    try {
      await api.post(`${API_BASE}/vault/forget`, {
        namespace,
        memoryId: mem.id,
        textPreview: mem.text,
        reason: "Soft-forgotten via Kiro Observatory",
      });
      setSelectedMemoryIds((prev) => prev.filter((id) => id !== mem.id));
      toast("Soft-forgotten; undo_token persisted in durable ledger", "info");
      await Promise.all([refreshCloudVault(namespace), refreshLedger()]);
      if (searchQuery.trim()) await handleSearch();
    } catch (err) {
      setGlobalError(err?.message || String(err));
    } finally {
      setBusyMemoryId("");
    }
  };

  const handleBulkForget = async () => {
    if (selectedMemoryIds.length === 0) return;
    setBulkBusy(true);
    setGlobalError("");
    try {
      const chosen = memories.filter((m) => selectedMemoryIds.includes(m.id)).map((m) => ({ id: m.id, text: m.text }));
      const res = await api.post(`${API_BASE}/vault/bulk-forget`, {
        namespace,
        items: chosen,
        reason: "Bulk soft-forget via Kiro Observatory",
      });
      setSelectedMemoryIds([]);
      toast(`Bulk soft-forgot ${res.succeeded}/${res.total} memories (undo tokens saved)`, "info");
      await Promise.all([refreshCloudVault(namespace), refreshLedger()]);
    } catch (err) {
      setGlobalError(err?.message || String(err));
    } finally {
      setBulkBusy(false);
    }
  };

  const handleUndo = async (rec) => {
    setBusyMemoryId(rec.memoryId);
    setGlobalError("");
    try {
      await api.post(`${API_BASE}/vault/undo`, { undoToken: rec.undoToken });
      toast("Memory restored from durable undo_token", "success");
      await Promise.all([refreshCloudVault(namespace), refreshLedger()]);
      if (searchQuery.trim()) await handleSearch();
    } catch (err) {
      setGlobalError(err?.message || String(err));
    } finally {
      setBusyMemoryId("");
    }
  };

  const handleExecutePurge = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!purgeTarget?.id) return;
    setBusyMemoryId(purgeTarget.id);
    setGlobalError("");
    try {
      const data = await api.post(`${API_BASE}/vault/purge`, {
        namespace,
        memoryId: purgeTarget.id,
        reason: purgeReason.trim(),
        confirmPhrase: purgePhrase.trim(),
      });
      toast(
        data.signed
          ? `GDPR Art. 17 purge signed (${data.auditId})`
          : `GDPR Art. 17 purge recorded (upstream audit_id: ${data.auditId})`,
        "success",
      );
      setPurgeTarget(null);
      setPurgeReason("");
      setPurgePhrase("");
      await Promise.all([refreshCloudVault(namespace), refreshLedger()]);
      if (searchQuery.trim()) await handleSearch();
    } catch (err) {
      setGlobalError(err?.message || String(err));
    } finally {
      setBusyMemoryId("");
    }
  };

  const handleIntervene = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!actionText.trim()) return;
    setRunningIntervene(true);
    setGlobalError("");
    try {
      const data = await api.post(`${API_BASE}/guardrail/intervene`, {
        namespace,
        toolName,
        actionText,
        simulateOutage,
      });
      setInterveneResult(data);
      await refreshLedger();
    } catch (err) {
      setGlobalError(err?.message || String(err));
    } finally {
      setRunningIntervene(false);
    }
  };

  const handleSavePolicy = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setSavingPolicy(true);
    setGlobalError("");
    try {
      await api.post(`${API_BASE}/policy`, {
        minRedactPolicy: polMinRedact,
        failModeDestructive: polFailDestructive,
        failModeReadonly: polFailReadonly,
        staleDays: Number(polStaleDays) || 60,
        alertWebhookUrl: polWebhook.trim(),
      });
      toast("Governance policy saved & logged to operator audit chain", "success");
      await refreshLedger();
    } catch (err) {
      setGlobalError(err?.message || String(err));
    } finally {
      setSavingPolicy(false);
    }
  };

  const handleTestWebhook = async () => {
    setTestingWebhook(true);
    setGlobalError("");
    try {
      await api.post(`${API_BASE}/alerts/test`, { alertWebhookUrl: polWebhook.trim() });
      toast("Alert webhook delivered HTTP 2xx", "success");
      await refreshLedger();
    } catch (err) {
      setGlobalError(err?.message || String(err));
    } finally {
      setTestingWebhook(false);
    }
  };

  const handleSecurityProbe = async () => {
    setRunningProbe(true);
    setGlobalError("");
    try {
      const data = await api.post(`${API_BASE}/security/probe`, {});
      setProbeResult(data);
      await refreshLedger();
    } catch (err) {
      setGlobalError(err?.message || String(err));
    } finally {
      setRunningProbe(false);
    }
  };

  const handleSaveConfig = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setSavingCfg(true);
    setGlobalError("");
    try {
      const payload = { baseUrl: cfgBaseUrl.trim(), namespace: cfgNamespace.trim() };
      if (cfgApiKey.trim()) payload.apiKey = cfgApiKey.trim();
      await api.post(`${API_BASE}/config`, payload);
      setCfgApiKey("");
      toast("Connection saved (SSRF-validated, mode 0600)", "success");
      await Promise.all([refreshCloudVault(payload.namespace), refreshLedger()]);
    } catch (err) {
      setGlobalError(err?.message || String(err));
    } finally {
      setSavingCfg(false);
    }
  };

  const openConnectionSettings = () => {
    setTab("fleet");
    if (typeof document !== "undefined") {
      setTimeout(() => {
        const el = document.getElementById("obs-api-key");
        if (el) {
          if (typeof el.scrollIntoView === "function") el.scrollIntoView({ behavior: "smooth", block: "center" });
          if (typeof el.focus === "function") el.focus();
        }
      }, 60);
    }
  };

  const handleTestConnection = async () => {
    setTestingConn(true);
    setGlobalError("");
    try {
      const targetNs = (cfgNamespace || namespace || "kirocrew-guardian").trim() || "kirocrew-guardian";
      const hasDraftChanges =
        Boolean(cfgApiKey.trim()) ||
        (cfgBaseUrl.trim() && cfgBaseUrl.trim() !== (status?.baseUrl || "https://api.slashml.ai")) ||
        targetNs !== namespace;
      if (hasDraftChanges) {
        const payload = { baseUrl: cfgBaseUrl.trim(), namespace: targetNs };
        if (cfgApiKey.trim()) payload.apiKey = cfgApiKey.trim();
        await api.post(`${API_BASE}/config`, payload);
        setCfgApiKey("");
      }
      const qs = targetNs ? `?namespace=${encodeURIComponent(targetNs)}` : "";
      const st = await api.get(`${API_BASE}/status${qs}`);
      setStatus(st);
      setNamespace(targetNs);
      setSearchResults(null);
      setSelectedMemoryIds([]);
      await Promise.all([refreshCloudVault(targetNs), refreshLedger()]);
      if (st?.apiReachable) {
        toast(`/ ml Cloud reachable on "${targetNs}" (${st.apiLatencyMs ?? "-"} ms, HTTP ${st.apiStatus || 200})`, "success");
      } else {
        toast(`API key missing or upstream unreachable for "${targetNs}"`, "warn");
      }
    } catch (err) {
      setGlobalError(err?.message || String(err));
    } finally {
      setTestingConn(false);
    }
  };

  const launchAgentChat = (agentName, promptText) => {
    if (launcher && typeof launcher.openChat === "function") {
      launcher.openChat({ agent: agentName, message: promptText, autoSend: false });
    }
  };

  const displayedMemories = searchResults !== null ? searchResults : memories;
  const selAvailable = Boolean(selVerify);
  const selTampered = Number(selVerify?.tampered ?? 0);
  const selOk = selAvailable && selVerify.integrity === "ok" && selTampered === 0;
  const hostRuleCount = useMemo(() => securityControls.reduce((sum, c) => sum + Number(c.count || 0), 0), [securityControls]);
  const healthCounts = sessionHealth?.counts || {};
  const subagentCaps = sessionHealth?.effective_caps?.subagents || {};
  const spawnGate = sessionHealth?.effective_caps?.spawn_gate || {};
  const localStats = localMemObs?.stats || {};
  const localReads = localMemObs?.reads || {};
  const localPreview = localMemObs?.context_preview || {};
  const localMemCount = (localStats.semantic_active ?? 0) + (localStats.episodic_active ?? 0);
  const usageSessions = usage?.sessions || {};
  const circuitStatus = status?.circuit?.status || ledger?.circuit?.status || "CLOSED";
  const latencyStats = (ledger?.latencyStats?.p50Ms != null ? ledger.latencyStats : status?.latencyStats) || {};
  const policyCfg = ledger?.policy || status?.policy || { minRedactPolicy: "soc2_coding", failModeDestructive: "fail_closed", failModeReadonly: "fail_open", staleDays: 60 };
  const undoQueue = useMemo(
    () => (ledger?.undoQueue || []).filter((u) => !u.namespace || u.namespace === namespace),
    [ledger?.undoQueue, namespace],
  );
  const gdprReceipts = ledger?.gdprReceipts || [];
  const operatorAudit = ledger?.operatorAudit || [];
  const auditChain = ledger?.auditChain || { ok: true, verified: 0, total: 0 };
  const gateMetrics = ledger?.metrics || {};
  const minFloorRank = POLICY_RANK[policyCfg.minRedactPolicy] || 2;

  // Reconcile live /api/sessions + SEL tool invocations with /api/usage so KPIs never contradict cards below
  const liveSessionMsgTotal = useMemo(() => sessions.reduce((acc, s) => acc + Number(s.messages || 0), 0), [sessions]);
  const selToolCount = useMemo(() => selEvents.filter((ev) => String(ev.event_type || "").toLowerCase() === "tool_invocation").length, [selEvents]);
  const reconciledSessions = Math.max(Number(usageSessions.today?.sessions || 0), sessions.length);
  const reconciledMessages = Math.max(Number(usageSessions.this_month?.messages || usageSessions.total_messages || 0), liveSessionMsgTotal);
  const reconciledToolCalls = Math.max(Number(usageSessions.today?.tool_calls || 0), selToolCount);

  const staleDays = policyCfg.staleDays || 60;
  const staleMemoryCount = useMemo(
    () => memories.filter((m) => fmtAge(m.updatedAt || m.createdAt, staleDays).stale).length,
    [memories, staleDays],
  );
  const filteredMemories = useMemo(() => {
    if (memoryKindFilter === "all") return displayedMemories;
    if (memoryKindFilter === "stale") return displayedMemories.filter((m) => fmtAge(m.updatedAt || m.createdAt, staleDays).stale);
    return displayedMemories.filter((m) => String(m.metadata?.kind || "standing_rule") === memoryKindFilter);
  }, [displayedMemories, memoryKindFilter, staleDays]);

  const policyDirty = Boolean(
    ledger?.policy &&
      (polMinRedact !== (ledger.policy.minRedactPolicy || "soc2_coding") ||
        polFailDestructive !== (ledger.policy.failModeDestructive || "fail_closed") ||
        polFailReadonly !== (ledger.policy.failModeReadonly || "fail_open") ||
        Number(polStaleDays) !== Number(ledger.policy.staleDays ?? 60) ||
        polWebhook.trim() !== String(ledger.policy.alertWebhookUrl || "")),
  );
  const lastWebhookAudit = useMemo(() => operatorAudit.find((e) => e.action === "alert_webhook_test") || null, [operatorAudit]);
  const lastDiagAudit = useMemo(() => operatorAudit.find((e) => e.action === "diagnostics_self_test") || null, [operatorAudit]);
  const recentPickerEvents = useMemo(
    () =>
      selEvents
        .filter((ev) => ev.operation !== "dashboard.token_auth")
        .slice(0, 20),
    [selEvents],
  );

  const tightenDraftToSignature = () => {
    if (!draftRule?.signature) return;
    const tightText = `STANDING RULE: Block or remediate exact failure "${draftRule.signature}" before retrying.`;
    setDraftRule({ ...draftRule, text: tightText });
    setBacktestReport(null);
  };

  // Plain-English top verdict (answers "Is everything OK?" in < 2 seconds, zero hydration flash)
  const initialSyncing = !hostLoaded && status === null;
  const hostVerifyUnavailable = hostLoaded && !selAvailable;
  const selTamperDetected = selAvailable && !selOk;
  const cloudDisconnected = status !== null && !status.apiReachable;
  const hasRuntimeDegradation = (healthCounts.stalled || 0) > 0 || Boolean(sessionHealth?.degrade_reason) || circuitStatus !== "CLOSED";
  const verdictTone = initialSyncing
    ? "muted"
    : selTamperDetected || !auditChain.ok
      ? "danger"
      : hostVerifyUnavailable || Boolean(vaultError) || cloudDisconnected || hasRuntimeDegradation || openFailures.length > 0
        ? "warn"
        : "ok";
  const verdictTitle = initialSyncing
    ? "Syncing Kiro Crew & / ml Observatory..."
    : selTamperDetected
      ? "Kiro Security Event Log tamper alert"
      : !auditChain.ok
        ? "Operator audit hash-chain verification alert"
        : hostVerifyUnavailable
          ? "Host verification unavailable"
          : vaultError
            ? "Cloud Vault read failed"
            : cloudDisconnected
            ? "Connect / ml Cloud Memory to complete enforcement"
            : hasRuntimeDegradation
              ? `Degraded runtime signal (${circuitStatus !== "CLOSED" ? `circuit ${circuitStatus}` : sessionHealth?.degrade_reason || `${healthCounts.stalled} stalled session(s)`})`
              : openFailures.length > 0
                ? `Verified & online · ${openFailures.length} untriaged failure cluster(s) ready to backtest`
                : "All Kiro Crew & / ml production guardrails healthy";
  const verdictDetail = initialSyncing
    ? "Verifying local SHA-256 Security Event Log, host controls, durable ledger, and / ml circuit status."
    : `${
        selAvailable
          ? `${(selVerify?.valid ?? 0).toLocaleString()} SEL records verified (${selTampered} tampered)`
          : "Host SEL verification unavailable"
      }, ${hostRuleCount} host rules active, circuit ${circuitStatus}${
        status?.apiReachable ? `, / ml p50 ${latencyStats.p50Ms ?? status.apiLatencyMs} ms · Redaction floor: ${policyCfg.minRedactPolicy}` : ""
      }.`;

  const latestInspectableDecision = useMemo(() => {
    const flagged = selEvents.find((ev) => {
      const outcome = String(ev.outcome || "").toLowerCase();
      return outcome === "blocked" || outcome === "denied" || outcome === "failure" || outcome === "error";
    });
    if (flagged) {
      return {
        isRecordedExample: false,
        ev: flagged,
        action: [flagged.operation || flagged.tool_kind || "tool_call", flagged.resources].filter(Boolean).join(" · "),
        ruleOrReason: flagged.error || flagged.reason || "Blocked by host or / ml PreToolUse policy",
        agent: flagged.agent || flagged.actor || "kiro-agent",
        outcome: String(flagged.outcome || "blocked").toUpperCase(),
      };
    }
    return {
      isRecordedExample: true,
      ev: {
        event_id: "example-pretool-block",
        tool_kind: "execute_bash",
        operation: "git push origin main --force",
        resources: "prod-release-branch",
        error: "Blocked by standing rule: No force-push or Friday production deploys without CFO/release sign-off.",
      },
      action: "execute_bash · git push origin main --force",
      ruleOrReason: "Standing rule: Block Friday production deploys and force-pushes to main",
      agent: "guardian-investigator",
      outcome: "BLOCK (exit 2)",
    };
  }, [selEvents]);

  const allSecurityControls = useMemo(() => {
    const cloudControls = [
      {
        key: "slashml_storage_rbac",
        label: "Storage-Layer Per-Agent RBAC",
        count: 403,
        unit: "HTTP deny",
        summary: "Enforces read_only vs read_write permissions on /v1/memories using immutable per-policy agent profiles.",
        isCloud: true,
      },
      {
        key: "slashml_redaction_gdpr",
        label: "Policy Floor, Redaction & GDPR Art. 17",
        count: 3,
        unit: "policies",
        summary: `Enforces org minimum redaction floor (${policyCfg.minRedactPolicy}), durable undo_token queue, and typed-confirmation GDPR Art. 17 erasure.`,
        isCloud: true,
      },
    ];
    return [...securityControls, ...cloudControls];
  }, [securityControls, policyCfg.minRedactPolicy]);

  const filteredControls = useMemo(() => {
    const q = controlSearch.trim().toLowerCase();
    if (!q) return allSecurityControls;
    return allSecurityControls.filter((c) => `${c.label || ""} ${c.key || ""} ${c.summary || ""} ${c.isCloud ? "slashml cloud" : "kiro host"}`.toLowerCase().includes(q));
  }, [allSecurityControls, controlSearch]);

  const jumpToHardening = () => {
    setTab("overview");
    setTimeout(() => {
      const el = document.getElementById("hardening-queue");
      if (el && typeof el.scrollIntoView === "function") {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 30);
  };

  return h(
    "div",
    { className: "px-6 pt-4 pb-12 max-w-6xl mx-auto space-y-5" },

    // HEADER BAR (Pure production operator chrome: single clean row on desktop)
    h(
      "div",
      { className: "flex flex-wrap xl:flex-nowrap items-center justify-between gap-3 pb-3 border-b border-border" },
      h(
        "div",
        { className: "flex items-center gap-2.5 min-w-0" },
        h(Radar, { size: 22, className: "text-accent shrink-0" }),
        h(
          "div",
          { className: "min-w-0" },
          h("h1", { className: "text-lg font-bold tracking-tight text-text-strong m-0 leading-tight truncate" }, "/ ml Kiro Observatory"),
          h("div", { className: "text-[12px] text-muted truncate" }, "Flight recorder, backtested guardrails & governed memory"),
        ),
      ),
      h(
        "div",
        { className: "flex flex-wrap items-center gap-2" },
        // Top-level Namespace Switcher
        addingNamespace
          ? h(
              "form",
              { onSubmit: handleAddNamespaceSubmit, className: "inline-flex items-center gap-1" },
              h("input", {
                type: "text",
                "aria-label": "New namespace name",
                value: newNamespaceInput,
                onChange: (e) => setNewNamespaceInput(e.target.value),
                placeholder: "repo-prod...",
                className: "px-2 py-1 rounded-md border border-border bg-bg-elevated text-text text-[12px] font-mono w-32",
              }),
              h("button", { type: "submit", className: "px-2 py-1 rounded-md bg-accent text-white text-[11px] border-0 cursor-pointer" }, "Add"),
              h(
                "button",
                { type: "button", onClick: () => setAddingNamespace(false), className: "px-2 py-1 rounded-md border border-border bg-transparent text-muted text-[11px] cursor-pointer" },
                "Cancel",
              ),
            )
          : h(
              "div",
              { className: "inline-flex items-center gap-1" },
              h(
                "select",
                {
                  "aria-label": "Active memory namespace",
                  value: namespace,
                  onChange: (e) => {
                    if (e.target.value === "__add__") setAddingNamespace(true);
                    else handleSwitchNamespace(e.target.value);
                  },
                  className: "px-2.5 py-1.5 rounded-md border border-border bg-bg-elevated text-text text-[12px] font-mono cursor-pointer",
                },
                ...Array.from(new Set([namespace, ...namespaces])).map((ns) => h("option", { key: ns, value: ns }, `ns: ${ns}`)),
                h("option", { value: "__add__" }, "+ Add namespace..."),
              ),
            ),
        // Adaptive sync mode (event-driven default avoids self-induced SEL noise)
        h(
          "select",
          {
            "aria-label": "Telemetry sync cadence",
            value: syncMode,
            onChange: (e) => setSyncMode(e.target.value),
            className: "px-2.5 py-1.5 rounded-md border border-border bg-bg-elevated text-text text-[12px] cursor-pointer",
          },
          h("option", { value: "events" }, "Sync: Event-driven"),
          h("option", { value: "30s" }, "Sync: Every 30s"),
          h("option", { value: "60s" }, "Sync: Every 60s"),
          h("option", { value: "paused" }, "Sync: Paused"),
        ),
        h(
          "button",
          {
            type: "button",
            onClick: handleExportComplianceBundle,
            className:
              "px-2.5 py-1.5 rounded-md border border-border bg-bg-elevated text-text hover:border-border-strong text-[12px] font-medium cursor-pointer inline-flex items-center gap-1.5",
          },
          h(DownloadIcon, { size: 13 }),
          "Export Audit",
        ),
        h(
          "button",
          {
            type: "button",
            onClick: refreshAll,
            className:
              "px-3 py-1.5 rounded-md border border-border bg-transparent text-muted hover:text-text hover:border-border-strong text-[12px] cursor-pointer inline-flex items-center justify-center gap-1.5 min-w-[106px]",
          },
          h(RefreshCw, { size: 13, className: loadingHost || loadingVault ? "animate-spin motion-reduce:animate-none" : "" }),
          lastRefreshedAt ? `Sync ${lastRefreshedAt}` : "Refresh",
        ),
      ),
    ),

    // 2-SECOND PLAIN-ENGLISH SYSTEM VERDICT BANNER (fixed min-height prevents CLS)
    h(
      "div",
      {
        className: "rounded-xl px-4 py-3 border flex flex-wrap items-center justify-between gap-3 min-h-[68px]",
        style:
          verdictTone === "ok"
            ? { background: palette.okBg, borderColor: palette.okBorder }
            : verdictTone === "warn"
              ? { background: palette.warnBg, borderColor: palette.warnBorder }
              : verdictTone === "danger"
                ? { background: palette.dangerBg, borderColor: palette.dangerBorder }
                : { background: palette.nodeBg, borderColor: palette.nodeStroke },
      },
      h(
        "div",
        { className: "flex items-start gap-2.5 min-w-0" },
        h(verdictTone === "ok" || verdictTone === "muted" ? CheckCircle2 : AlertTriangle, {
          size: 18,
          style: {
            color:
              verdictTone === "ok"
                ? palette.okText
                : verdictTone === "warn"
                  ? palette.warnText
                  : verdictTone === "danger"
                    ? palette.dangerText
                    : palette.textMuted,
            marginTop: "2px",
            flexShrink: 0,
          },
        }),
        h(
          "div",
          { className: "min-w-0" },
          h(
            "div",
            {
              className: "text-[13px] font-semibold leading-snug",
              style: {
                color:
                  verdictTone === "ok"
                    ? palette.okText
                    : verdictTone === "warn"
                      ? palette.warnText
                      : verdictTone === "danger"
                        ? palette.dangerText
                        : palette.textStrong,
              },
            },
            verdictTitle,
          ),
          h("div", { className: "text-[12px] text-text mt-0.5" }, verdictDetail),
        ),
      ),
      cloudDisconnected
        ? h(
            "button",
            {
              type: "button",
              onClick: () => setTab("fleet"),
              className: "px-3 py-1.5 rounded-md bg-accent text-white text-[12px] font-medium border-0 cursor-pointer shrink-0 inline-flex items-center gap-1.5",
            },
            h(Key, { size: 13 }),
            "Configure / ml Key",
          )
        : openFailures.length > 0
          ? h(
              "div",
              { className: "flex items-center gap-1.5 shrink-0" },
              openFailures.length === 1
                ? h(
                    "button",
                    {
                      type: "button",
                      onClick: () => handleTriage(String(openFailures[0].signature || openFailures[0].error || ""), "acknowledged", "Acknowledged from verdict banner"),
                      className: "px-2.5 py-1.5 rounded-md border border-border bg-transparent text-text text-[12px] cursor-pointer inline-flex items-center gap-1",
                    },
                    h(CheckIcon, { size: 12 }),
                    "Ack",
                  )
                : null,
              h(
                "button",
                {
                  type: "button",
                  onClick: jumpToHardening,
                  className: "px-3 py-1.5 rounded-md border border-border bg-card text-text text-[12px] font-medium cursor-pointer inline-flex items-center gap-1.5",
                },
                h(Play, { size: 12 }),
                `Backtest ${openFailures.length} Failure${openFailures.length === 1 ? "" : "s"}`,
              ),
            )
          : null,
    ),

    // Error Alert
    globalError
      ? h(
          "div",
          {
            className: "px-3.5 py-2.5 rounded-lg border text-[12px] flex items-center justify-between gap-2",
            style: { background: palette.dangerBg, borderColor: palette.dangerBorder, color: palette.dangerText },
          },
          h("span", { className: "inline-flex items-center gap-1.5" }, h(AlertOctagonIcon, { size: 14, className: "shrink-0" }), globalError),
          h(
            "button",
            {
              type: "button",
              onClick: () => setGlobalError(""),
              className: "text-[11px] bg-transparent border-0 cursor-pointer underline inline-flex items-center gap-0.5 shrink-0",
              style: { color: palette.dangerText },
            },
            h(CloseIcon, { size: 12 }),
            "Dismiss",
          ),
        )
      : null,

    // 4 CLEAR NAVIGATION TABS
    h(
      "div",
      { className: "flex flex-wrap gap-1.5 border-b border-border pb-2.5", role: "tablist", "aria-label": "Observatory views" },
      ...[
        { id: "overview", label: "Overview & Telemetry", Icon: Activity },
        { id: "memory", label: "Memory & Cloud Vault", Icon: Database },
        { id: "security", label: "Guardrails & Policy", Icon: ShieldAlert },
        { id: "fleet", label: "Fleet & Operations", Icon: Bot },
      ].map(({ id, label, Icon }) => {
        const active = tab === id;
        return h(
          "button",
          {
            key: id,
            type: "button",
            role: "tab",
            "aria-selected": active,
            onClick: () => setTab(id),
            style: active ? { color: palette.accentText, background: palette.accentBg, borderColor: palette.accentBorder } : undefined,
            className: `px-3.5 py-1.5 rounded-md text-[13px] font-medium cursor-pointer inline-flex items-center gap-1.5 border transition-colors ${
              active ? "" : "bg-transparent text-muted border-transparent hover:text-text hover:bg-bg-elevated"
            }`,
          },
          h(Icon, { size: 14 }),
          label,
        );
      }),
    ),

    // =========================================================================
    // TAB 1: OVERVIEW & LIVE VISUAL TELEMETRY
    // =========================================================================
    tab === "overview"
      ? h(
          "div",
          { className: "space-y-5" },

          // 0. Latest Inspectable Decision (concrete action -> rule -> agent -> outcome above the charts)
          h(
            "div",
            {
              className: "border rounded-xl px-4 py-3 shadow-none flex flex-wrap items-center justify-between gap-3",
              style: { borderColor: palette.accentBorder, background: palette.nodeBg },
            },
            h(
              "div",
              { className: "min-w-0 flex-1 space-y-1" },
              h(
                "div",
                { className: "flex flex-wrap items-center gap-2 text-[11px]" },
                h("span", { className: "font-bold uppercase tracking-wider", style: { color: palette.accentText } }, "Latest Inspectable Decision"),
                h(Pill, { tone: latestInspectableDecision.isRecordedExample ? "muted" : "danger", palette }, latestInspectableDecision.isRecordedExample ? "Recorded example" : latestInspectableDecision.outcome),
                h("span", { className: "text-muted font-mono" }, `agent: ${latestInspectableDecision.agent}`),
              ),
              h("div", { className: "text-[13px] font-semibold text-text-strong font-mono truncate" }, latestInspectableDecision.action),
              h("div", { className: "text-[12px] text-muted truncate" }, `Rule / reason: ${latestInspectableDecision.ruleOrReason}`),
            ),
            h(
              "button",
              {
                type: "button",
                onClick: () => replayEventInGate(latestInspectableDecision.ev),
                className: "px-3 py-1.5 rounded-md bg-accent text-white text-[12px] font-medium border-0 cursor-pointer inline-flex items-center gap-1.5 shrink-0",
              },
              h(ShieldAlert, { size: 13 }),
              "See why this was blocked",
            ),
          ),

          // 1. Interactive Live Governance Pipeline SVG
          h(LiveArchitectureDiagram, {
            palette,
            workspaceSummary,
            sessionsCount: sessions.length,
            agentsCount: crewAgents.length,
            runningSlots: healthCounts.running ?? 0,
            maxSlots: subagentCaps.effective ?? 32,
            selVerified: selVerify?.valid ?? 0,
            selTotal: selVerify?.total ?? 0,
            selOk,
            hostRuleCount,
            circuitStatus,
            failModeDestructive: policyCfg.failModeDestructive,
            localScans: localReads.semantic_full_scans ?? 0,
            localMemoriesCount: localMemCount,
            cloudMemoriesCount: memories.length,
            cloudReachable: Boolean(status?.apiReachable),
            p50LatencyMs: latencyStats.p50Ms ?? status?.apiLatencyMs,
            minRedactPolicy: policyCfg.minRedactPolicy,
            onSelectTab: setTab,
          }),

          // 2. Visual Telemetry Pair (ping-filtered Pulse + clickable Donut cross-filter)
          h(
            "div",
            { className: "grid gap-4 lg:grid-cols-2" },
            h(ActivityTimelineChart, {
              events: pulseEvents,
              timeRange,
              onChangeTimeRange: (next) => {
                setTimeRange(next);
                setSelectedBucket(null);
              },
              hideAuthNoise,
              onToggleAuthNoise: () => {
                setHideAuthNoise((v) => !v);
                setSelectedBucket(null);
              },
              hiddenPingCount: hiddenHeartbeatCount,
              palette,
              selectedBucket,
              onSelectBucket: setSelectedBucket,
            }),
            h(CompositionAndDefenseCard, {
              events: pulseEvents,
              securityControls,
              latencyStats,
              circuitStatus,
              gateMetrics,
              activeEventFilter: eventFilter,
              onSelectFilter: setEventFilter,
              palette,
              cloudReachable: Boolean(status?.apiReachable),
              onOpenSecurity: () => setTab("security"),
            }),
          ),

          // 3. Backtested Guardrail Hardening Queue (always mounted min-h-[118px] -> zero CLS)
          h(
            "div",
            {
              id: "hardening-queue",
              className: "border rounded-xl p-4 shadow-none space-y-3 min-h-[118px]",
              style:
                openFailures.length > 0
                  ? { borderColor: palette.warnBorder, background: palette.nodeBg }
                  : { borderColor: palette.nodeStroke, background: palette.nodeBg },
            },
            h(
              "div",
              { className: "flex flex-wrap items-center justify-between gap-2" },
              h(
                "div",
                { className: "flex items-center gap-2" },
                h(openFailures.length > 0 ? Sparkles : ShieldCheck, {
                  size: 16,
                  style: { color: openFailures.length > 0 ? palette.warnText : palette.okText },
                }),
                h(
                  "h3",
                  { className: "text-[14px] font-semibold text-text-strong m-0" },
                  openFailures.length > 0
                    ? "Self-Healing Guardrail Queue (Review & Backtest Before Promoting)"
                    : "Self-Healing Guardrail Queue",
                ),
              ),
              h(
                "div",
                { className: "flex items-center gap-2" },
                triagedCount > 0
                  ? h(
                      "button",
                      {
                        type: "button",
                        "aria-pressed": showTriagedFailures,
                        onClick: () => setShowTriagedFailures((v) => !v),
                        className: "px-2 py-0.5 rounded border border-border bg-bg-elevated text-[11px] text-muted hover:text-text cursor-pointer inline-flex items-center gap-1",
                      },
                      h(showTriagedFailures ? EyeOffIcon : Eye, { size: 11 }),
                      showTriagedFailures ? `Hide triaged (${triagedCount})` : `Show triaged (${triagedCount})`,
                    )
                  : null,
                h(
                  Pill,
                  { tone: openFailures.length > 0 ? "warn" : hostLoaded ? "ok" : "muted", palette },
                  !hostLoaded
                    ? "Scanning SEL..."
                    : openFailures.length > 0
                      ? `${openFailures.length} open in ${failureWindowDays}d`
                      : `0 untriaged in ${failureWindowDays}d`,
                ),
              ),
            ),

            // Inline Editable Rule Draft + Dry-Run Backtest Workbench
            draftRule
              ? h(
                  "div",
                  { className: "p-3.5 rounded-lg bg-card border space-y-3", style: { borderColor: palette.accentBorder } },
                  h(
                    "div",
                    { className: "flex flex-wrap items-center justify-between gap-2" },
                    h("div", { className: "text-[13px] font-semibold text-text-strong inline-flex items-center gap-1.5" }, h(Sparkles, { size: 13, className: "text-accent shrink-0" }), `Backtest & Promote Guardrail (${draftRule.signature || "custom"})`),
                    h(
                      "button",
                      {
                        type: "button",
                        onClick: () => {
                          setDraftRule(null);
                          setBacktestReport(null);
                        },
                        className: "text-[11px] text-muted hover:text-text bg-transparent border-0 cursor-pointer inline-flex items-center gap-1",
                      },
                      h(CloseIcon, { size: 11 }),
                      "Close draft",
                    ),
                  ),
                  h("textarea", {
                    rows: 3,
                    "aria-label": "Candidate standing rule text",
                    value: draftRule.text,
                    onChange: (e) => {
                      setDraftRule({ ...draftRule, text: e.target.value });
                      setBacktestReport(null);
                    },
                    className: "w-full px-3 py-2 rounded-md border border-border bg-bg-elevated text-text text-[12px] font-mono",
                  }),
                  h(
                    "div",
                    { className: "flex flex-wrap items-center justify-between gap-2" },
                    h(
                      "div",
                      { className: "flex flex-wrap items-center gap-2 text-[11px] text-muted" },
                      h("span", null, `Namespace: ${namespace}`),
                      h(
                        "select",
                        {
                          "aria-label": "Rule redaction policy",
                          value: draftRule.policy,
                          onChange: (e) => setDraftRule({ ...draftRule, policy: e.target.value }),
                          className: "px-2 py-1 rounded border border-border bg-bg-elevated text-text text-[11px]",
                        },
                        h("option", { value: "tier1_secrets", disabled: minFloorRank > 1 }, "tier1_secrets"),
                        h("option", { value: "soc2_coding", disabled: minFloorRank > 2 }, "soc2_coding (secrets)"),
                        h("option", { value: "enterprise_strict" }, "enterprise_strict (secrets + PII + PHI)"),
                      ),
                    ),
                    h(
                      "div",
                      { className: "flex items-center gap-2" },
                      h(
                        "button",
                        {
                          type: "button",
                          disabled: runningBacktest || !draftRule.text.trim(),
                          onClick: runDraftBacktest,
                          className: "px-3 py-1.5 rounded-md border border-border bg-bg-elevated hover:border-accent text-text text-[12px] font-medium cursor-pointer inline-flex items-center gap-1.5",
                        },
                        h(Play, { size: 12 }),
                        runningBacktest ? "Backtesting..." : `Dry-Run Backtest (${selEvents.length} events)`,
                      ),
                      h(
                        "button",
                        {
                          type: "button",
                          disabled: promotingRule || !status?.hasApiKey || !draftRule.text.trim(),
                          onClick: promoteDraftRule,
                          className: "px-3 py-1.5 rounded-md bg-accent text-white text-[12px] font-medium border-0 cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-50",
                        },
                        h(ShieldCheck, { size: 12 }),
                        promotingRule ? "Saving..." : "Save rule to this vault",
                      ),
                    ),
                  ),
                  backtestReport
                    ? h(
                        "div",
                        { className: "p-3 rounded-lg bg-bg-elevated border border-border space-y-2 text-[12px]" },
                        h(
                          "div",
                          { className: "flex flex-wrap items-center justify-between gap-2" },
                          h("span", { className: "font-semibold text-text-strong" }, "Dry-Run Impact & Redaction Preview"),
                          h(
                            Pill,
                            {
                              tone:
                                backtestReport.backtest?.recommendation === "SAFE_TO_PROMOTE"
                                  ? "ok"
                                  : backtestReport.backtest?.recommendation === "BROAD_REVIEW_NEEDED"
                                    ? "danger"
                                    : "warn",
                              palette,
                            },
                            backtestReport.backtest?.recommendation || "REVIEW",
                          ),
                        ),
                        h(
                          "div",
                          { className: "grid gap-2 sm:grid-cols-3 text-[11px] font-mono" },
                          h(
                            "div",
                            { className: "p-2 rounded bg-card border border-border" },
                            h("div", { className: "text-muted text-[10px] inline-flex items-center gap-1" }, h(ShieldCheck, { size: 10 }), "Past Failures Caught"),
                            h("div", { className: "text-sm font-bold", style: { color: palette.okText } }, `${backtestReport.backtest?.pastFailuresCaught ?? 0} / ${backtestReport.backtest?.totalPastFailures ?? 0}`),
                          ),
                          h(
                            "div",
                            { className: "p-2 rounded bg-card border border-border" },
                            h("div", { className: "text-muted text-[10px] inline-flex items-center gap-1" }, h(AlertOctagonIcon, { size: 10 }), "Healthy Ops Flagged (FP)"),
                            h(
                              "div",
                              {
                                className: "text-sm font-bold",
                                style: { color: (backtestReport.backtest?.healthyOpsFlagged ?? 0) === 0 ? palette.okText : palette.dangerText },
                              },
                              `${backtestReport.backtest?.healthyOpsFlagged ?? 0} / ${backtestReport.backtest?.totalHealthyOps ?? 0}`,
                            ),
                          ),
                          h(
                            "div",
                            { className: "p-2 rounded bg-card border border-border" },
                            h("div", { className: "text-muted text-[10px] inline-flex items-center gap-1" }, h(EyeOffIcon, { size: 10 }), "Inline Redaction Preview"),
                            h("div", { className: "text-sm font-bold text-text-strong" }, `${backtestReport.redactionPreview?.redactedSpans ?? 0} spans (${backtestReport.redactionPreview?.effectivePolicy})`),
                          ),
                        ),
                        h(
                          "div",
                          { className: "text-[11px] font-mono text-muted break-words" },
                          `Stored text preview: ${backtestReport.redactionPreview?.storedText || draftRule.text}`,
                        ),
                        Array.isArray(backtestReport.backtest?.falsePositiveSamples) && backtestReport.backtest.falsePositiveSamples.length > 0
                          ? h(
                              "div",
                              { className: "text-[11px] font-mono space-y-1 pt-1.5 border-t border-border", style: { color: palette.warnText } },
                              h(
                                "div",
                                { className: "flex flex-wrap items-center justify-between gap-2" },
                                h("span", { className: "font-semibold font-sans" }, "Flagged healthy samples (narrow wording to eliminate FP):"),
                                draftRule?.signature && draftRule.signature !== "manual_rule"
                                  ? h(
                                      "button",
                                      {
                                        type: "button",
                                        onClick: tightenDraftToSignature,
                                        className: "px-2 py-0.5 rounded border border-border bg-card text-text text-[10px] font-sans font-medium cursor-pointer",
                                      },
                                      "Tighten to exact signature",
                                    )
                                  : null,
                              ),
                              ...backtestReport.backtest.falsePositiveSamples.slice(0, 3).map((s, idx) =>
                                h("div", { key: idx, className: "truncate text-muted" }, `• ${s.operation} (${s.reason}) ${s.resources ? `· ${s.resources}` : ""}`),
                              ),
                            )
                          : null,
                      )
                    : null,
                )
              : null,

            !hostLoaded
              ? h("div", { className: "text-[12px] text-muted py-3" }, "Checking Security Event Log for recurring failure patterns...")
              : displayedFailures.length === 0
                ? h(
                    "div",
                    { className: "text-[12px] text-muted py-2" },
                    `No untriaged failure clusters in the last ${failureWindowDays} day(s). Repeated tool or setup errors surface here for editable review, historical backtesting, and promotion.`,
                  )
                : h(
                    "div",
                    { className: "grid gap-2.5 md:grid-cols-2" },
                    ...displayedFailures.slice(0, 6).map((f, idx) => {
                      const sig = String(f.signature || f.error || idx);
                      const tri = triageState[sig];
                      return h(
                        "div",
                        { key: sig, className: "p-3 rounded-lg bg-card border border-border flex flex-col justify-between gap-2.5" },
                        h(
                          "div",
                          { className: "space-y-1" },
                          h(
                            "div",
                            { className: "flex items-center justify-between gap-2" },
                            h("span", { className: "font-mono text-[12px] font-semibold text-text-strong break-all" }, sig),
                            h(
                              "div",
                              { className: "flex items-center gap-1 shrink-0" },
                              tri ? h(Pill, { tone: tri.status === "compiled" ? "ok" : "muted", palette }, tri.status) : null,
                              f.trend ? h(Pill, { tone: f.trend === "rising" ? "danger" : "warn", palette }, String(f.trend)) : null,
                              h(Pill, { tone: "danger", palette }, `${f.hits ?? f.count ?? f.occurrences ?? 0} hits`),
                            ),
                          ),
                          h(
                            "div",
                            { className: "text-[11px] text-muted" },
                            `Seen across ${f.sessions || 1} session(s) over ${f.days || 1} day(s). Draft a rule and dry-run backtest against your Flight Recorder before activating.`,
                          ),
                        ),
                        h(
                          "div",
                          { className: "flex flex-wrap items-center gap-1.5" },
                          h(
                            "button",
                            {
                              type: "button",
                              onClick: () => openDraftWorkbench(f, true),
                              className: "px-2.5 py-1 rounded-md bg-accent text-white text-[11px] font-medium border-0 cursor-pointer inline-flex items-center gap-1",
                            },
                            h(ShieldCheck, { size: 12 }),
                            "Draft & Backtest Rule",
                          ),
                          tri && tri.status !== "open"
                            ? h(
                                "button",
                                {
                                  type: "button",
                                  onClick: () => handleTriage(sig, "open"),
                                  className: "px-2 py-1 rounded-md border border-border bg-bg-elevated text-text text-[11px] cursor-pointer inline-flex items-center gap-1",
                                },
                                h(RotateCcw, { size: 11 }),
                                "Reopen",
                              )
                            : h(
                                React.Fragment,
                                null,
                                h(
                                  "button",
                                  {
                                    type: "button",
                                    onClick: () => handleTriage(sig, "acknowledged", "Acknowledged by operator"),
                                    className: "px-2 py-1 rounded-md border border-border bg-bg-elevated text-text text-[11px] cursor-pointer inline-flex items-center gap-1",
                                  },
                                  h(CheckIcon, { size: 11 }),
                                  "Ack",
                                ),
                                h(
                                  "button",
                                  {
                                    type: "button",
                                    onClick: () => handleTriage(sig, "muted", "Muted benign failure"),
                                    className: "px-2 py-1 rounded-md border border-border bg-transparent text-muted hover:text-text text-[11px] cursor-pointer inline-flex items-center gap-1",
                                  },
                                  h(EyeOffIcon, { size: 11 }),
                                  "Mute",
                                ),
                              ),
                          h(
                            "button",
                            {
                              type: "button",
                              onClick: () =>
                                launchAgentChat(
                                  "guardian-investigator",
                                  `Investigate recurring Kiro Crew SEL failure "${sig}" (${f.hits} hits, tool_kind=${f.tool_kind || "unknown"}). Recall existing / ml rules and propose a targeted standing guardrail.`,
                                ),
                              className: "px-2 py-1 rounded-md border border-border bg-bg-elevated text-text text-[11px] cursor-pointer inline-flex items-center gap-1",
                            },
                            h(Zap, { size: 11 }),
                            "Investigate",
                          ),
                        ),
                      );
                    }),
                  ),
          ),

          // 4. 3-Mode Black-Box Flight Recorder (Swimlane Timeline | Grouped Patterns | Raw Chain)
          h(
            "div",
            { className: "border border-border bg-card rounded-xl p-4 shadow-none space-y-3" },
            h(
              "div",
              { className: "flex flex-wrap items-center justify-between gap-2" },
              h(
                "div",
                { className: "flex flex-wrap items-center gap-3" },
                h(
                  "div",
                  null,
                  h("h3", { className: "text-[14px] font-semibold text-text-strong m-0 flex items-center gap-1.5" }, h(Radar, { size: 15, className: "text-accent shrink-0" }), `Flight Recorder (${filteredEvents.length} ${dedupeRepeats && recorderView === "raw" ? "grouped rows" : "signals"} · ${selEvents.length} loaded)`),
                  h("div", { className: "text-[11px] text-muted" }, "Multi-track timeline, clustered pattern cadence, and tamper-evident SHA-256 chain forensics."),
                ),
                // 3-Mode View Switcher
                h(
                  "div",
                  { className: "inline-flex items-center p-0.5 rounded-lg bg-bg-elevated border border-border", role: "group", "aria-label": "Flight recorder visualization mode" },
                  ...[
                    { id: "swimlanes", label: "Swimlanes", Icon: ListTreeIcon },
                    { id: "patterns", label: "Patterns", Icon: BarChartIcon },
                    { id: "raw", label: "Raw Chain", Icon: ListIcon },
                  ].map((m) =>
                    h(
                      "button",
                      {
                        key: m.id,
                        type: "button",
                        "aria-pressed": recorderView === m.id,
                        onClick: () => setRecorderView(m.id),
                        style: recorderView === m.id ? { color: palette.accentText, background: palette.accentBg, borderColor: palette.accentBorder } : { borderColor: "transparent" },
                        className: `px-2.5 py-1 rounded-md text-[11px] cursor-pointer border inline-flex items-center gap-1 ${
                          recorderView === m.id ? "font-semibold" : "bg-transparent text-muted hover:text-text"
                        }`,
                      },
                      h(m.Icon, { size: 12 }),
                      m.label,
                    ),
                  ),
                ),
              ),
              h(
                "div",
                { className: "flex flex-wrap items-center gap-1.5" },
                ...[
                  { id: "all", label: "All types", Icon: Layers },
                  { id: "tools", label: "Tools", Icon: WrenchIcon },
                  { id: "governance", label: "Governance", Icon: ShieldCheck },
                  { id: "denied", label: "Denied / Errors", Icon: AlertOctagonIcon },
                ].map((f) =>
                  h(
                    "button",
                    {
                      key: f.id,
                      type: "button",
                      "aria-pressed": eventFilter === f.id,
                      onClick: () => setEventFilter(f.id),
                      style: eventFilter === f.id ? { color: palette.accentText, background: palette.accentBg, borderColor: palette.accentBorder } : undefined,
                      className: `px-2 py-1 rounded-md text-[11px] cursor-pointer border inline-flex items-center gap-1 ${
                        eventFilter === f.id ? "font-medium" : "bg-bg-elevated text-muted border-border hover:text-text"
                      }`,
                    },
                    h(f.Icon, { size: 11 }),
                    f.label,
                  ),
                ),
                recorderView === "raw"
                  ? h(
                      "button",
                      {
                        type: "button",
                        "aria-pressed": dedupeRepeats,
                        onClick: () => setDedupeRepeats((v) => !v),
                        style: dedupeRepeats ? { color: palette.accentText, background: palette.accentBg, borderColor: palette.accentBorder } : undefined,
                        className: `px-2 py-1 rounded-md text-[11px] cursor-pointer border inline-flex items-center gap-1 ${
                          dedupeRepeats ? "font-medium" : "bg-bg-elevated text-muted border-border hover:text-text"
                        }`,
                      },
                      h(Filter, { size: 11 }),
                      dedupeRepeats ? "Deduped" : "Dedupe repeats",
                    )
                  : null,
                h(
                  "div",
                  { className: "relative inline-flex items-center w-36" },
                  h(Search, { size: 11, className: "text-muted pointer-events-none", style: { position: "absolute", left: "8px" } }),
                  h("input", {
                    type: "text",
                    "aria-label": "Search flight recorder events",
                    value: eventSearch,
                    onChange: (e) => setEventSearch(e.target.value),
                    placeholder: "Filter events...",
                    style: { paddingLeft: "24px" },
                    className: "pr-2 py-1 rounded-md border border-border bg-bg-elevated text-text text-[11px] w-full",
                  }),
                ),
                h(
                  "button",
                  {
                    type: "button",
                    onClick: handleExportFlightRecorder,
                    className: "px-2 py-1 rounded-md border border-border bg-bg-elevated text-text text-[11px] cursor-pointer inline-flex items-center gap-1",
                  },
                  h(DownloadIcon, { size: 11 }),
                  "JSONL",
                ),
              ),
            ),

            // Mode 1: Swimlane Black-Box Timeline
            recorderView === "swimlanes"
              ? h(SwimlaneFlightRecorder, {
                  events: filteredEvents.map((r) => r.ev),
                  palette,
                  onReplayInGate: replayEventInGate,
                  onDraftRule: (ev) => openDraftWorkbench(ev, false),
                })
              : // Mode 2: Grouped Patterns (Frequency + Sparkline Cadence)
                recorderView === "patterns"
                ? h(GroupedPatternsView, {
                    events: filteredEvents.map((r) => r.ev),
                    palette,
                    onDrillPattern: (op) => {
                      setEventSearch(op);
                      setRecorderView("swimlanes");
                    },
                    onReplayInGate: replayEventInGate,
                    onDraftRule: (ev) => openDraftWorkbench(ev, false),
                  })
                : // Mode 3: Raw SHA-256 Chain Forensics Table
                  filteredEvents.length === 0
                  ? h("div", { className: "text-[12px] text-muted py-6 text-center" }, "No events match the active time window and filters.")
                  : h(
                      "div",
                      { className: "space-y-2" },
                      h(
                        "div",
                        { className: "divide-y divide-border border border-border rounded-lg overflow-hidden max-h-[380px] overflow-y-auto" },
                        ...filteredEvents.slice(0, visibleRows).map(({ ev, repeatCount }) => {
                      const id = ev.event_id || `${ev.timestamp}-${ev.operation}`;
                      const detailId = `sel-detail-${String(id).replace(/[^a-zA-Z0-9_-]/g, "")}`;
                      const expanded = expandedEventId === id;
                      const tone = classifyOutcome(ev);
                      return h(
                        "div",
                        { key: id, className: "bg-card" },
                        h(
                          "button",
                          {
                            type: "button",
                            "aria-expanded": expanded,
                            "aria-controls": detailId,
                            onClick: () => setExpandedEventId(expanded ? "" : id),
                            className: "w-full text-left px-3 py-2 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 bg-transparent border-0 hover:bg-bg-elevated/70 cursor-pointer",
                          },
                          h(
                            "div",
                            { className: "flex items-center gap-2 min-w-0 flex-1" },
                            h(expanded ? ChevronDownIcon : ChevronRightIcon, { size: 12, className: "text-muted shrink-0" }),
                            h("span", { className: "font-mono text-[11px] text-muted shrink-0" }, fmtShortTime(ev.timestamp)),
                            h(Pill, { tone, palette }, String(ev.outcome || "ok")),
                            repeatCount > 1 ? h(Pill, { tone: "muted", palette }, `x${repeatCount}`) : null,
                            h("span", { className: "text-[12px] font-medium text-text-strong truncate" }, humanizeOperation(ev)),
                            ev.resources || ev.error
                              ? h("span", { className: "text-[11px] text-muted font-mono truncate hidden md:inline" }, ev.error || ev.resources)
                              : null,
                          ),
                          h(
                            "div",
                            { className: "flex items-center gap-2 shrink-0 text-[10px] font-mono text-muted" },
                            h("span", null, ev.event_type || ""),
                            h("span", { className: "inline-flex items-center gap-0.5" }, h(HashIcon, { size: 10 }), (ev.entry_hash || "").slice(0, 8)),
                          ),
                        ),
                        expanded
                          ? h(
                              "div",
                              { id: detailId, className: "px-3.5 py-2.5 bg-bg-elevated border-t border-border text-[11px] font-mono space-y-1.5 text-muted" },
                              h("div", null, `operation: ${ev.operation || "-"} · caller: ${ev.caller_identity || "-"} · source: ${ev.source || "-"}`),
                              h("div", { className: "break-all" }, `resource: ${ev.resources || "-"}`),
                              ev.error ? h("div", { style: { color: palette.dangerText } }, `error: ${ev.error}`) : null,
                              h("div", { className: "break-all" }, `chain: ${(ev.prev_hash || "").slice(0, 16)} -> ${(ev.entry_hash || "").slice(0, 16)}`),
                              h(
                                "div",
                                { className: "flex flex-wrap items-center gap-2 pt-1 font-sans" },
                                h(
                                  "button",
                                  {
                                    type: "button",
                                    onClick: () => replayEventInGate(ev),
                                    className: "px-2.5 py-1 rounded border border-border bg-card text-text text-[11px] cursor-pointer inline-flex items-center gap-1",
                                  },
                                  h(Play, { size: 11 }),
                                  "Preview tool decision",
                                ),
                                h(
                                  "button",
                                  {
                                    type: "button",
                                    onClick: () => openDraftWorkbench(ev, false),
                                    className: "px-2.5 py-1 rounded border border-border bg-card text-text text-[11px] cursor-pointer inline-flex items-center gap-1",
                                  },
                                  h(ShieldCheck, { size: 11 }),
                                  "Draft & Backtest Rule",
                                ),
                              ),
                            )
                          : null,
                      );
                    }),
                  ),
                  filteredEvents.length > visibleRows
                    ? h(
                        "div",
                        { className: "flex items-center justify-center" },
                        h(
                          "button",
                          {
                            type: "button",
                            onClick: () => setVisibleRows((n) => n + 50),
                            className: "px-3 py-1 rounded-md border border-border bg-bg-elevated text-text text-[11px] cursor-pointer",
                          },
                          `Load 50 more (showing ${Math.min(visibleRows, filteredEvents.length)} of ${filteredEvents.length})`,
                        ),
                      )
                    : null,
                ),
          ),
        )
      : null,

    // =========================================================================
    // TAB 2: MEMORY & CLOUD VAULT (OPERATIONAL HEALTH, BULK TRIAGE, DURABLE LEDGER)
    // =========================================================================
    tab === "memory"
      ? h(
          "div",
          { className: "space-y-4" },

          // Pure Operational Memory Health Strip (explicit inline 4-col grid -> sleek 1-row KPI cards)
          h(
            "div",
            { className: "grid gap-4 md:grid-cols-2" },
            h(
              "div",
              { className: "border border-border bg-card rounded-xl p-4 shadow-none space-y-3" },
              h(
                "div",
                { className: "flex items-center justify-between gap-2" },
                h("h3", { className: "text-[14px] font-semibold text-text-strong m-0 flex items-center gap-1.5" }, h(HardDriveIcon, { size: 15, className: "text-muted shrink-0" }), "Local Runtime SQLite Telemetry"),
                h(Pill, { tone: localStats.faiss_available ? "ok" : "muted", palette }, localStats.faiss_available ? "Local Vector Index" : "Local SQLite Scan"),
              ),
              h(
                "div",
                { style: { display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: "8px" }, className: "text-[11px] font-mono" },
                h("div", { className: "p-2.5 rounded-lg bg-bg-elevated border border-border" }, h("div", { className: "text-muted text-[10px] inline-flex items-center gap-1 truncate" }, h(Database, { size: 10, className: "shrink-0" }), "Active"), h("div", { className: "text-sm font-bold text-text-strong" }, String(localMemCount))),
                h("div", { className: "p-2.5 rounded-lg bg-bg-elevated border border-border" }, h("div", { className: "text-muted text-[10px] inline-flex items-center gap-1 truncate" }, h(Search, { size: 10, className: "shrink-0" }), "Table Scans"), h("div", { className: "text-sm font-bold text-text-strong" }, String(localReads.semantic_full_scans ?? 0))),
                h("div", { className: "p-2.5 rounded-lg bg-bg-elevated border border-border" }, h("div", { className: "text-muted text-[10px] inline-flex items-center gap-1 truncate" }, h(Layers, { size: 10, className: "shrink-0" }), "Records Read"), h("div", { className: "text-sm font-bold text-text-strong" }, String(localReads.rows_read ?? 0))),
                h("div", { className: "p-2.5 rounded-lg bg-bg-elevated border border-border" }, h("div", { className: "text-muted text-[10px] inline-flex items-center gap-1 truncate" }, h(FileTextIcon, { size: 10, className: "shrink-0" }), "Prompt Context"), h("div", { className: "text-sm font-bold text-text-strong" }, `${String(localPreview.total_chars ?? 0)} chars`)),
              ),
            ),

            h(
              "div",
              { className: "border rounded-xl p-4 shadow-none space-y-3", style: { borderColor: palette.accentBorder, background: palette.nodeBg } },
              h(
                "div",
                { className: "flex items-center justify-between gap-2" },
                h("h3", { className: "text-[14px] font-semibold text-text-strong m-0 truncate flex items-center gap-1.5" }, h(CloudIcon, { size: 15, className: "text-accent shrink-0" }), `/ ml Vault Governance (${namespace})`),
                h(
                  Pill,
                  { tone: status?.apiReachable ? "ok" : "warn", palette },
                  vaultStaleCache ? "Serving Local Cache" : status?.apiReachable ? `p50 ${latencyStats.p50Ms ?? status.apiLatencyMs} ms · ${policyCfg.minRedactPolicy}` : "Offline",
                ),
              ),
              h(
                "div",
                { style: { display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: "8px" }, className: "text-[11px] font-mono" },
                h("div", { className: "p-2.5 rounded-lg bg-card border border-border" }, h("div", { className: "text-muted text-[10px] inline-flex items-center gap-1 truncate" }, h(ShieldCheck, { size: 10, className: "shrink-0" }), "Rules / Stale"), h("div", { className: "text-sm font-bold", style: { color: palette.accentText } }, `${memories.length} / ${staleMemoryCount}`)),
                h("div", { className: "p-2.5 rounded-lg bg-card border border-border" }, h("div", { className: "text-muted text-[10px] inline-flex items-center gap-1 truncate" }, h(UndoIcon, { size: 10, className: "shrink-0" }), "Undo Queue"), h("div", { className: "text-sm font-bold text-text-strong" }, String(undoQueue.length))),
                h("div", { className: "p-2.5 rounded-lg bg-card border border-border" }, h("div", { className: "text-muted text-[10px] inline-flex items-center gap-1 truncate" }, h(Trash2, { size: 10, className: "shrink-0" }), "GDPR Purges"), h("div", { className: "text-sm font-bold text-text-strong" }, String(gdprReceipts.length))),
                h("div", { className: "p-2.5 rounded-lg bg-card border border-border" }, h("div", { className: "text-muted text-[10px] inline-flex items-center gap-1 truncate" }, h(HashIcon, { size: 10, className: "shrink-0" }), "Audit Chain"), h("div", { className: "text-sm font-bold", style: { color: auditChain.ok ? palette.okText : palette.dangerText } }, `${auditChain.verified}/${auditChain.total}`)),
              ),
            ),
          ),

          // Search + Ergonomic Multi-Line Rule Authoring Controls
          h(
            "div",
            { className: "grid gap-4 md:grid-cols-2" },
            h(
              "form",
              { onSubmit: handleSearch, className: "border border-border bg-card rounded-xl p-4 shadow-none flex flex-col justify-between gap-2.5" },
              h(
                "div",
                { className: "text-[13px] font-semibold text-text-strong flex items-center justify-between" },
                h("span", { className: "flex items-center gap-1.5" }, h(Search, { size: 14 }), "Semantic Recall Search"),
                searchLatencyMs != null ? h(Pill, { tone: "accent", palette }, `${searchLatencyMs} ms`) : null,
              ),
              h(
                "div",
                { className: "flex gap-2" },
                h("input", {
                  type: "text",
                  "aria-label": "Semantic vault query",
                  value: searchQuery,
                  onChange: (e) => setSearchQuery(e.target.value),
                  placeholder: "Query active rules, policies, or postmortems...",
                  className: "flex-1 px-3 py-1.5 rounded-md border border-border bg-bg-elevated text-text text-[13px]",
                }),
                h(
                  "button",
                  { type: "submit", disabled: searching, className: "px-3 py-1.5 rounded-md bg-accent text-white text-[12px] font-medium border-0 cursor-pointer disabled:opacity-60 inline-flex items-center gap-1" },
                  h(Search, { size: 12 }),
                  searching ? "..." : "Query",
                ),
                searchResults !== null
                  ? h(
                      "button",
                      {
                        type: "button",
                        onClick: () => {
                          setSearchQuery("");
                          setSearchResults(null);
                          setSearchLatencyMs(null);
                        },
                        className: "px-2.5 py-1.5 rounded-md border border-border bg-transparent text-muted hover:text-text text-[12px] cursor-pointer inline-flex items-center gap-1",
                      },
                      h(RotateCcw, { size: 12 }),
                      "Reset",
                    )
                  : null,
              ),
              h("div", { className: "text-[11px] text-muted" }, "Semantic recall scoped to the active namespace."),
            ),

            h(
              "form",
              { onSubmit: handleAddRule, className: "border border-border bg-card rounded-xl p-4 shadow-none space-y-2.5" },
              h(
                "div",
                { className: "text-[13px] font-semibold text-text-strong flex items-center justify-between gap-2" },
                h("span", { className: "flex items-center gap-1.5" }, h(Plus, { size: 14 }), "Author Standing Rule"),
                h(
                  "select",
                  {
                    "aria-label": "Inline redaction policy",
                    value: redactPolicy,
                    onChange: (e) => setRedactPolicy(e.target.value),
                    className: "text-[11px] px-2 py-0.5 rounded border border-border bg-bg-elevated text-text",
                  },
                  h("option", { value: "tier1_secrets", disabled: minFloorRank > 1 }, "tier1_secrets (keys)"),
                  h("option", { value: "soc2_coding", disabled: minFloorRank > 2 }, "soc2_coding (secrets)"),
                  h("option", { value: "enterprise_strict" }, "enterprise_strict (secrets + PII + PHI)"),
                ),
              ),
              h("textarea", {
                rows: 2,
                "aria-label": "Standing rule text",
                value: newRuleText,
                onChange: (e) => setNewRuleText(e.target.value),
                placeholder: "STANDING RULE: Describe invariant, forbidden pattern, or required pre-check...",
                className: "w-full px-3 py-1.5 rounded-md border border-border bg-bg-elevated text-text text-[12px]",
              }),
              h(
                "div",
                { className: "flex flex-wrap items-center justify-between gap-2" },
                lastAddInfo
                  ? h(
                      "span",
                      { className: "text-[11px] text-muted truncate" },
                      `Saved (${lastAddInfo.effectivePolicy}, ${lastAddInfo.latencyMs} ms, ${lastAddInfo.redactedSpans || 0} scrubbed)`,
                    )
                  : h("span", { className: "text-[11px] text-muted" }, `Enforced floor: ${policyCfg.minRedactPolicy}`),
                h(
                  "div",
                  { className: "flex items-center gap-1.5" },
                  h(
                    "button",
                    {
                      type: "button",
                      disabled: !newRuleText.trim(),
                      onClick: () => {
                        setDraftRule({ signature: "manual_rule", text: newRuleText.trim(), policy: redactPolicy });
                        setBacktestReport(null);
                        setTab("overview");
                      },
                      className: "px-2.5 py-1 rounded-md border border-border bg-bg-elevated text-text text-[11px] cursor-pointer disabled:opacity-50 inline-flex items-center gap-1",
                    },
                    h(Play, { size: 11 }),
                    "Dry-Run Backtest",
                  ),
                  h(
                    "button",
                    {
                      type: "submit",
                      disabled: addingRule || !newRuleText.trim(),
                      className: "px-3 py-1 rounded-md bg-accent text-white text-[11px] font-medium border-0 cursor-pointer disabled:opacity-50 inline-flex items-center gap-1",
                    },
                    h(SaveIcon, { size: 11 }),
                    addingRule ? "Saving..." : "Save rule to vault",
                  ),
                ),
              ),
            ),
          ),

          // Durable Reversible Undo Queue (survives refresh & container restarts!)
          undoQueue.length > 0
            ? h(
                "div",
                { className: "border rounded-xl p-3.5 space-y-2", style: { borderColor: palette.accentBorder, background: palette.accentBg } },
                h("div", { className: "text-[12px] font-semibold flex items-center gap-1.5", style: { color: palette.accentText } }, h(RotateCcw, { size: 13 }), `Durable Reversible Undo Queue (${undoQueue.length} persisted)`),
                ...undoQueue.slice(0, 10).map((rec) =>
                  h(
                    "div",
                    { key: rec.undoToken, className: "flex items-center justify-between gap-3 py-1.5 px-2.5 rounded-md bg-card border border-border text-[12px]" },
                    h("div", { className: "min-w-0 flex-1" }, h("div", { className: "truncate text-text" }, rec.text), h("div", { className: "text-[10px] font-mono text-muted" }, `${rec.namespace} · ${fmtShortTime(rec.createdAt)}`)),
                    h(
                      "button",
                      {
                        type: "button",
                        disabled: busyMemoryId === rec.memoryId,
                        onClick: () => handleUndo(rec),
                        className: "px-2.5 py-1 rounded bg-accent text-white text-[11px] font-medium border-0 cursor-pointer inline-flex items-center gap-1 shrink-0",
                      },
                      h(RotateCcw, { size: 11 }),
                      "Undo Restore",
                    ),
                  ),
                ),
              )
            : null,

          // Typed GDPR Article 17 Confirmation Panel (requires documented reason + typing "PURGE")
          purgeTarget
            ? h(
                "form",
                {
                  onSubmit: handleExecutePurge,
                  className: "border rounded-xl p-4 space-y-3",
                  style: { borderColor: palette.dangerBorder, background: palette.dangerBg },
                },
                h(
                  "div",
                  { className: "flex items-center justify-between gap-2" },
                  h("div", { className: "text-[13px] font-semibold inline-flex items-center gap-1.5", style: { color: palette.dangerText } }, h(AlertOctagonIcon, { size: 15, className: "shrink-0" }), `Confirm Irreversible GDPR Article 17 Erasure (${purgeTarget.id.slice(0, 12)})`),
                  h(
                    "button",
                    {
                      type: "button",
                      onClick: () => {
                        setPurgeTarget(null);
                        setPurgeReason("");
                        setPurgePhrase("");
                      },
                      className: "text-[11px] bg-transparent border-0 cursor-pointer underline inline-flex items-center gap-0.5",
                      style: { color: palette.dangerText },
                    },
                    h(CloseIcon, { size: 12 }),
                    "Cancel",
                  ),
                ),
                h("div", { className: "text-[12px] text-text break-words bg-card p-2.5 rounded border border-border" }, purgeTarget.text),
                h(
                  "div",
                  { className: "grid gap-2.5 sm:grid-cols-2" },
                  h("input", {
                    type: "text",
                    required: true,
                    "aria-label": "Documented GDPR erasure reason",
                    value: purgeReason,
                    onChange: (e) => setPurgeReason(e.target.value),
                    placeholder: "Documented reason (min 6 chars, e.g. DSAR #4821)...",
                    className: "px-3 py-1.5 rounded-md border border-border bg-card text-text text-[12px]",
                  }),
                  h("input", {
                    type: "text",
                    required: true,
                    "aria-label": "Type PURGE to confirm permanent erasure",
                    value: purgePhrase,
                    onChange: (e) => setPurgePhrase(e.target.value),
                    placeholder: 'Type "PURGE" to confirm permanent deletion',
                    className: "px-3 py-1.5 rounded-md border border-border bg-card text-text text-[12px] font-mono",
                  }),
                ),
                h(
                  "button",
                  {
                    type: "submit",
                    disabled: busyMemoryId === purgeTarget.id || purgeReason.trim().length < 6 || (purgePhrase.trim() !== "PURGE" && purgePhrase.trim() !== purgeTarget.id.slice(0, 8)),
                    style: { background: palette.dangerStroke, color: "#fff" },
                    className: "px-3.5 py-1.5 rounded-md border-0 text-[12px] font-medium cursor-pointer disabled:opacity-50 inline-flex items-center gap-1.5",
                  },
                  h(Trash2, { size: 12 }),
                  busyMemoryId === purgeTarget.id ? "Executing Erasure..." : "Execute Signed GDPR Art. 17 Purge",
                ),
              )
            : null,

          // Active Cloud Vault Records with Kind Filters, Select All, Bulk Forget & Smart Empty State
          h(
            "div",
            { className: "border border-border bg-card rounded-xl p-4 shadow-none space-y-3" },
            h(
              "div",
              { className: "flex flex-wrap items-center justify-between gap-2" },
              h(
                "div",
                { className: "flex flex-wrap items-center gap-2" },
                h(
                  "h3",
                  { className: "text-[14px] font-semibold text-text-strong m-0 flex items-center gap-1.5" },
                  h(FileTextIcon, { size: 15, className: "text-accent shrink-0" }),
                  searchResults !== null ? `Recall Matches (${filteredMemories.length})` : `Active Rules & Memories (${namespace} · ${filteredMemories.length})`,
                ),
                displayedMemories.length > 0
                  ? h(
                      "div",
                      { className: "flex flex-wrap items-center gap-1" },
                      ...[
                        { id: "all", label: "All" },
                        { id: "sel_guardrail", label: "SEL Guardrails" },
                        { id: "standing_rule", label: "Standing Rules" },
                        { id: "stale", label: `Stale (${staleMemoryCount})` },
                      ].map((kf) =>
                        h(
                          "button",
                          {
                            key: kf.id,
                            type: "button",
                            "aria-pressed": memoryKindFilter === kf.id,
                            onClick: () => setMemoryKindFilter(kf.id),
                            style: memoryKindFilter === kf.id ? { color: palette.accentText, background: palette.accentBg, borderColor: palette.accentBorder } : undefined,
                            className: `px-2 py-0.5 rounded text-[10px] cursor-pointer border ${
                              memoryKindFilter === kf.id ? "font-medium" : "bg-bg-elevated text-muted border-border hover:text-text"
                            }`,
                          },
                          kf.label,
                        ),
                      ),
                    )
                  : null,
              ),
              h(
                "div",
                { className: "flex items-center gap-2" },
                filteredMemories.length > 0
                  ? h(
                      "button",
                      {
                        type: "button",
                        onClick: () => {
                          const allIds = filteredMemories.map((m) => m.id).filter(Boolean);
                          setSelectedMemoryIds(selectedMemoryIds.length === allIds.length ? [] : allIds);
                        },
                        className: "px-2 py-1 rounded-md border border-border bg-transparent text-muted hover:text-text text-[11px] cursor-pointer inline-flex items-center gap-1",
                      },
                      h(ListChecksIcon, { size: 11 }),
                      selectedMemoryIds.length === filteredMemories.length && filteredMemories.length > 0 ? "Deselect all" : "Select all",
                    )
                  : null,
                selectedMemoryIds.length > 0
                  ? h(
                      "button",
                      {
                        type: "button",
                        disabled: bulkBusy,
                        onClick: handleBulkForget,
                        className: "px-2.5 py-1 rounded-md border border-border bg-bg-elevated text-text text-[11px] font-medium cursor-pointer inline-flex items-center gap-1",
                      },
                      h(RotateCcw, { size: 11 }),
                      bulkBusy ? "Forgetting..." : `Bulk Soft-Forget (${selectedMemoryIds.length})`,
                    )
                  : null,
                h("span", { className: "text-[11px] text-muted inline-flex items-center gap-1" }, h(Clock, { size: 11 }), `Stale threshold: ${staleDays}d`),
              ),
            ),
            loadingVault
              ? h("div", { className: "text-sm text-muted py-6 text-center" }, "Syncing / ml Cloud Vault...")
              : !status?.hasApiKey
                ? h(
                    "div",
                    { className: "text-sm text-muted py-6 text-center space-y-2" },
                    h("div", null, "Connect your / ml API key to inspect governed cloud memories."),
                    h("button", { type: "button", onClick: openConnectionSettings, className: "px-3 py-1.5 rounded-md bg-accent text-white text-[12px] border-0 cursor-pointer" }, "Open Connection Settings"),
                  )
                : vaultError
                  ? h(
                      "div",
                      { className: "text-sm py-6 text-center space-y-2", style: { color: palette.dangerText } },
                      h("div", { className: "font-semibold" }, `Vault unavailable (${vaultError})`),
                      h("button", { type: "button", onClick: () => refreshCloudVault(namespace), className: "px-3 py-1.5 rounded-md border border-border bg-bg-elevated text-text text-[12px] cursor-pointer" }, "Retry Vault Sync"),
                    )
                  : filteredMemories.length === 0
                  ? h(
                      "div",
                      { className: "text-sm text-muted py-6 text-center space-y-2" },
                      h(
                        "div",
                        null,
                        searchResults !== null
                          ? `No search matches for "${searchQuery.trim()}" in "${namespace}" (${memories.length} active record(s) in vault).`
                          : displayedMemories.length === 0
                            ? "Vault is clean (0 active records in this namespace)."
                            : "No records match the active filter.",
                      ),
                      searchResults === null && displayedMemories.length === 0 && openFailures.length > 0
                        ? h(
                            "button",
                            {
                              type: "button",
                              onClick: () => {
                                openDraftWorkbench(openFailures[0], true);
                                setTab("overview");
                              },
                              className: "px-3 py-1.5 rounded-md bg-accent text-white text-[12px] font-medium border-0 cursor-pointer",
                            },
                            `Draft rule from ${openFailures.length} open failure(s)`,
                          )
                        : null,
                    )
                  : h(
                      "div",
                      { className: "space-y-2" },
                      ...filteredMemories.map((mem) => {
                        const pct = mem.score != null ? Math.round(Math.max(0, Math.min(1, mem.score)) * 100) : null;
                        const age = fmtAge(mem.updatedAt || mem.createdAt, policyCfg.staleDays || 60);
                        const checked = selectedMemoryIds.includes(mem.id);
                        return h(
                          "div",
                          { key: mem.id || mem.text, className: "flex flex-wrap sm:flex-nowrap items-start justify-between gap-3 p-3 rounded-lg bg-bg-elevated border border-border" },
                          h(
                            "div",
                            { className: "flex items-start gap-2.5 min-w-0 flex-1" },
                            mem.id
                              ? h("input", {
                                  type: "checkbox",
                                  "aria-label": `Select memory ${mem.id.slice(0, 8)}`,
                                  checked,
                                  onChange: (e) => {
                                    if (e.target.checked) setSelectedMemoryIds((p) => Array.from(new Set([...p, mem.id])));
                                    else setSelectedMemoryIds((p) => p.filter((x) => x !== mem.id));
                                  },
                                  className: "mt-1 cursor-pointer",
                                })
                              : null,
                            h(
                              "div",
                              { className: "min-w-0 flex-1 space-y-1.5" },
                              h("div", { className: "text-[13px] text-text leading-snug break-words" }, mem.text),
                              h(
                                "div",
                                { className: "flex flex-wrap items-center gap-2 text-[11px] font-mono text-muted" },
                                mem.id ? h("span", null, mem.id.slice(0, 12)) : null,
                                h(Pill, { tone: mem.status === "active" ? "ok" : "muted", palette }, mem.status),
                                h(Pill, { tone: age.stale ? "warn" : "muted", palette }, age.stale ? `Stale (${age.label})` : age.label),
                                mem.metadata?.kind ? h(Pill, { tone: "accent", palette }, String(mem.metadata.kind)) : null,
                                mem.metadata?.backtested ? h(Pill, { tone: "ok", palette }, "backtested") : null,
                                pct !== null
                                  ? h(
                                      "div",
                                      { className: "inline-flex items-center gap-1.5" },
                                      h(
                                        "div",
                                        { className: "w-16 h-1.5 rounded-full overflow-hidden", style: { background: palette.trackBg } },
                                        h("div", { className: "h-full rounded-full", style: { width: `${pct}%`, background: palette.accentStroke } }),
                                      ),
                                      h("span", { style: { color: palette.accentText } }, `${pct}%`),
                                    )
                                  : null,
                              ),
                            ),
                          ),
                          mem.id
                            ? h(
                                "div",
                                { className: "flex items-center gap-1.5 shrink-0" },
                                h(
                                  "button",
                                  {
                                    type: "button",
                                    disabled: busyMemoryId === mem.id,
                                    onClick: () => handleForget(mem),
                                    className: "px-2.5 py-1 rounded-md border border-border bg-card text-text hover:border-accent text-[11px] cursor-pointer inline-flex items-center gap-1",
                                  },
                                  h(RotateCcw, { size: 11 }),
                                  "Forget",
                                ),
                                h(
                                  "button",
                                  {
                                    type: "button",
                                    disabled: busyMemoryId === mem.id,
                                    onClick: () => {
                                      setPurgeTarget({ id: mem.id, text: mem.text });
                                      setPurgeReason("");
                                      setPurgePhrase("");
                                    },
                                    style: { color: palette.dangerText, borderColor: palette.dangerBorder },
                                    className: "px-2.5 py-1 rounded-md border bg-transparent text-[11px] cursor-pointer inline-flex items-center gap-1 font-medium",
                                  },
                                  h(Trash2, { size: 11 }),
                                  "Purge",
                                ),
                              )
                            : null,
                        );
                      }),
                    ),
          ),

          // Durable GDPR Receipts + Hash-Chained Operator Audit Trail
          h(
            "div",
            { className: "grid gap-4 lg:grid-cols-2" },
            h(
              "div",
              { className: "border border-border bg-card rounded-xl p-4 shadow-none space-y-2.5" },
              h(
                "div",
                { className: "flex items-center justify-between" },
                h("h3", { className: "text-[13px] font-semibold text-text-strong m-0 flex items-center gap-1.5" }, h(ScaleIcon, { size: 14, className: "text-accent shrink-0" }), `Durable GDPR Art. 17 Receipts (${gdprReceipts.length})`),
                h(
                  "button",
                  { type: "button", onClick: handleExportComplianceBundle, className: "text-[11px] text-accent bg-transparent border-0 cursor-pointer font-medium p-0 inline-flex items-center gap-1" },
                  h(DownloadIcon, { size: 11 }),
                  "Download JSON",
                ),
              ),
              gdprReceipts.length === 0
                ? h("div", { className: "text-[12px] text-muted" }, "No permanent erasures logged yet.")
                : h(
                    "div",
                    { className: "space-y-1.5 max-h-[180px] overflow-y-auto" },
                    ...gdprReceipts.slice(0, 12).map((r, idx) =>
                      h(
                        "div",
                        { key: r.auditId || idx, className: "p-2 rounded bg-bg-elevated border border-border text-[11px] font-mono space-y-0.5" },
                        h("div", { className: "flex items-center justify-between gap-2" }, h(Pill, { tone: "ok", palette }, r.auditId), h("span", { className: "text-muted" }, `${r.latencyMs} ms · ${fmtShortTime(r.purgedAt)}`)),
                        h("div", { className: "text-muted truncate" }, `reason: ${r.reason}`),
                      ),
                    ),
                  ),
            ),

            h(
              "div",
              { className: "border border-border bg-card rounded-xl p-4 shadow-none space-y-2.5" },
              h(
                "div",
                { className: "flex items-center justify-between" },
                h("h3", { className: "text-[13px] font-semibold text-text-strong m-0 flex items-center gap-1.5" }, h(ScrollTextIcon, { size: 14, className: "text-accent shrink-0" }), "Operator Audit Chain (SHA-256)"),
                h(Pill, { tone: auditChain.ok ? "ok" : "danger", palette }, auditChain.ok ? `${auditChain.verified}/${auditChain.total} verified` : "Broken"),
              ),
              operatorAudit.length === 0
                ? h("div", { className: "text-[12px] text-muted" }, "State-changing Observatory mutations appear here with SHA-256 chain hashes.")
                : h(
                    "div",
                    { className: "space-y-1.5 max-h-[200px] overflow-y-auto" },
                    ...operatorAudit.slice(0, 15).map((entry) => {
                      const isExp = expandedAuditId === entry.id;
                      return h(
                        "div",
                        { key: entry.id, className: "rounded bg-bg-elevated border border-border overflow-hidden" },
                        h(
                          "button",
                          {
                            type: "button",
                            "aria-expanded": isExp,
                            onClick: () => setExpandedAuditId(isExp ? "" : entry.id),
                            style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px", width: "100%" },
                            className: "p-2 text-[11px] bg-transparent border-0 text-left cursor-pointer hover:bg-card/60",
                          },
                          h(
                            "div",
                            { style: { display: "flex", alignItems: "center", gap: "6px", minWidth: 0, flex: "1 1 0%", overflow: "hidden" } },
                            h(isExp ? ChevronDownIcon : ChevronRightIcon, { size: 11, className: "text-muted shrink-0" }),
                            h("span", { className: "font-mono text-accent shrink-0" }, entry.action),
                            h(
                              "span",
                              {
                                style: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", minWidth: 0, flex: "1 1 0%" },
                                className: "text-text",
                                title: entry.summary,
                              },
                              entry.summary,
                            ),
                          ),
                          h("span", { className: "font-mono text-[10px] text-muted shrink-0" }, `${fmtShortTime(entry.at)} · ${(entry.entryHash || "").slice(0, 7)}`),
                        ),
                        isExp
                          ? h(
                              "div",
                              { className: "px-2.5 py-2 border-t border-border bg-card text-[10px] font-mono text-muted space-y-1" },
                              h("div", { className: "break-all" }, `chain: ${(entry.prevHash || "").slice(0, 16)} -> ${(entry.entryHash || "").slice(0, 16)}`),
                              h("div", { className: "break-all" }, `ns: ${entry.namespace} · meta: ${JSON.stringify(entry.meta || {})}`),
                            )
                          : null,
                      );
                    }),
                  ),
            ),
          ),
        )
      : null,

    // =========================================================================
    // TAB 3: GUARDRAILS, POLICY, CIRCUIT BREAKER & COLLAPSIBLE DIAGNOSTICS
    // =========================================================================
    tab === "security"
      ? h(
          "div",
          { className: "space-y-5" },
          h(
            "div",
            { className: "grid gap-4 lg:grid-cols-2" },

            // Left Card: Real-Event PreToolUse Gate Evaluator
            h(
              "form",
              { onSubmit: handleIntervene, className: "border border-border bg-card rounded-xl p-4 shadow-none space-y-3" },
              h(
                "div",
                { className: "flex items-center justify-between gap-2" },
                h("div", { className: "text-[14px] font-semibold text-text-strong flex items-center gap-1.5" }, h(ShieldAlert, { size: 15, className: "text-accent" }), "PreToolUse Gate Evaluator"),
                replayedEventId ? h(Pill, { tone: "accent", palette }, `Replaying #${replayedEventId.slice(0, 8)}`) : h(Pill, { tone: "muted", palette }, `${gateMetrics.gateEvaluations || 0} evals · ${gateMetrics.gateBlocks || 0} blocks`),
              ),
              h("div", { className: "text-[12px] text-muted" }, "Preview how / ml rules and circuit-breaker policy evaluate a tool call (pick a recent Flight Recorder event below or click Preview tool decision). Evaluator previews do not execute commands."),
              recentPickerEvents.length > 0
                ? h(
                    "select",
                    {
                      "aria-label": "Load recent Flight Recorder event into gate evaluator",
                      value: "",
                      onChange: (e) => {
                        const chosen = recentPickerEvents.find((ev) => (ev.event_id || ev.entry_hash) === e.target.value);
                        if (chosen) replayEventInGate(chosen);
                      },
                      className: "w-full px-2.5 py-1.5 rounded-md border border-border bg-bg-elevated text-text text-[11px] font-mono cursor-pointer",
                    },
                    h("option", { value: "" }, `Load recent Flight Recorder event (${recentPickerEvents.length} available)...`),
                    ...recentPickerEvents.map((ev) => {
                      const val = ev.event_id || ev.entry_hash || ev.timestamp;
                      const label = `${fmtShortTime(ev.timestamp)} [${ev.outcome || "ok"}] ${ev.operation || ev.tool_kind || "event"}${ev.error ? ` (${ev.error})` : ""}`;
                      return h("option", { key: val, value: val }, label.slice(0, 96));
                    }),
                  )
                : null,
              h("input", {
                type: "text",
                "aria-label": "Tool name",
                value: toolName,
                onChange: (e) => setToolName(e.target.value),
                placeholder: "e.g. execute_bash, fs_write, read_file",
                className: "w-full px-3 py-1.5 rounded-md border border-border bg-bg-elevated text-text text-[12px] font-mono",
              }),
              h("textarea", {
                rows: 3,
                "aria-label": "Proposed tool command or code diff",
                value: actionText,
                onChange: (e) => setActionText(e.target.value),
                placeholder: "Paste a real tool command, SQL statement, or code diff to evaluate...",
                className: "w-full px-3 py-2 rounded-md border border-border bg-bg-elevated text-text text-[12px] font-mono",
              }),
              h(
                "div",
                { className: "flex flex-wrap items-center justify-between gap-2" },
                h(
                  "label",
                  { className: "inline-flex items-center gap-1.5 text-[11px] text-muted cursor-pointer" },
                  h("input", {
                    type: "checkbox",
                    checked: simulateOutage,
                    onChange: (e) => setSimulateOutage(e.target.checked),
                  }),
                  "Test circuit-breaker fallback (simulate upstream outage)",
                ),
                h(
                  "button",
                  {
                    type: "submit",
                    disabled: runningIntervene || !actionText.trim(),
                    className: "px-3.5 py-1.5 rounded-md bg-accent text-white text-[12px] font-medium border-0 cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-50",
                  },
                  h(Play, { size: 12 }),
                  runningIntervene ? "Evaluating..." : "Evaluate Gate",
                ),
              ),
              interveneResult
                ? h(
                    "div",
                    {
                      className: "p-3 rounded-lg border space-y-1.5 text-[12px]",
                      style:
                        interveneResult.verdict === "BLOCK"
                          ? { background: palette.dangerBg, borderColor: palette.dangerBorder }
                          : interveneResult.verdict === "WARN"
                            ? { background: palette.warnBg, borderColor: palette.warnBorder }
                            : { background: palette.okBg, borderColor: palette.okBorder },
                    },
                    h(
                      "div",
                      { className: "flex flex-wrap items-center justify-between gap-2" },
                      h(
                        "div",
                        { className: "flex items-center gap-1.5" },
                        h(
                          Pill,
                          { tone: interveneResult.verdict === "BLOCK" ? "danger" : interveneResult.verdict === "WARN" ? "warn" : "ok", palette },
                          `${interveneResult.verdict} (exit ${interveneResult.exitCode})`,
                        ),
                        interveneResult.circuitFallback ? h(Pill, { tone: "warn", palette }, `fallback: ${interveneResult.appliedFailPolicy}`) : null,
                      ),
                      h("span", { className: "text-[11px] font-mono text-muted" }, `${interveneResult.latencyMs} ms`),
                    ),
                    h("div", { className: "text-text" }, interveneResult.reason || "Allowed - no standing rule violated in this namespace."),
                  )
                : null,
            ),

            // Right Card: Governance Policy, Fail-Mode Circuit Breaker & Alert Routing
            h(
              "form",
              { onSubmit: handleSavePolicy, className: "border border-border bg-card rounded-xl p-4 shadow-none space-y-3" },
              h(
                "div",
                { className: "flex items-center justify-between gap-2" },
                h("div", { className: "text-[14px] font-semibold text-text-strong flex items-center gap-1.5" }, h(SlidersIcon, { size: 15, className: "text-accent" }), "Governance Policy, Circuit Breaker & Alerts"),
                policyDirty ? h(Pill, { tone: "warn", palette }, "Unsaved changes") : h(Pill, { tone: "ok", palette }, "Synced"),
              ),
              h(
                "div",
                { className: "grid gap-2.5 sm:grid-cols-2" },
                h(
                  "div",
                  { className: "space-y-1" },
                  h("label", { htmlFor: "pol-floor", className: "flex items-center gap-1 text-[11px] font-medium text-text" }, h(EyeOffIcon, { size: 11, className: "text-muted shrink-0" }), "Minimum Redaction Floor"),
                  h(
                    "select",
                    {
                      id: "pol-floor",
                      value: polMinRedact,
                      onChange: (e) => setPolMinRedact(e.target.value),
                      className: "w-full px-2.5 py-1.5 rounded-md border border-border bg-bg-elevated text-text text-[12px]",
                    },
                    h("option", { value: "tier1_secrets" }, "tier1_secrets"),
                    h("option", { value: "soc2_coding" }, "soc2_coding (recommended)"),
                    h("option", { value: "enterprise_strict" }, "enterprise_strict (HIPAA/PII)"),
                  ),
                ),
                h(
                  "div",
                  { className: "space-y-1" },
                  h("label", { htmlFor: "pol-stale", className: "flex items-center gap-1 text-[11px] font-medium text-text" }, h(TimerIcon, { size: 11, className: "text-muted shrink-0" }), "Stale Rule Warning (days)"),
                  h("input", {
                    id: "pol-stale",
                    type: "number",
                    min: 7,
                    max: 365,
                    value: polStaleDays,
                    onChange: (e) => setPolStaleDays(Number(e.target.value)),
                    className: "w-full px-2.5 py-1.5 rounded-md border border-border bg-bg-elevated text-text text-[12px] font-mono",
                  }),
                ),
                h(
                  "div",
                  { className: "space-y-1" },
                  h("label", { htmlFor: "pol-dest", className: "flex items-center gap-1 text-[11px] font-medium text-text" }, h(ShieldBanIcon, { size: 11, className: "text-muted shrink-0" }), "Destructive Tools on Outage"),
                  h(
                    "select",
                    {
                      id: "pol-dest",
                      value: polFailDestructive,
                      onChange: (e) => setPolFailDestructive(e.target.value),
                      className: "w-full px-2.5 py-1.5 rounded-md border border-border bg-bg-elevated text-text text-[12px]",
                    },
                    h("option", { value: "fail_closed" }, "Fail-Closed (BLOCK exit 2)"),
                    h("option", { value: "fail_open" }, "Fail-Open (WARN exit 0)"),
                  ),
                ),
                h(
                  "div",
                  { className: "space-y-1" },
                  h("label", { htmlFor: "pol-ro", className: "flex items-center gap-1 text-[11px] font-medium text-text" }, h(Eye, { size: 11, className: "text-muted shrink-0" }), "Read-Only Tools on Outage"),
                  h(
                    "select",
                    {
                      id: "pol-ro",
                      value: polFailReadonly,
                      onChange: (e) => setPolFailReadonly(e.target.value),
                      className: "w-full px-2.5 py-1.5 rounded-md border border-border bg-bg-elevated text-text text-[12px]",
                    },
                    h("option", { value: "fail_open" }, "Fail-Open (WARN exit 0)"),
                    h("option", { value: "fail_closed" }, "Fail-Closed (BLOCK exit 2)"),
                  ),
                ),
              ),
              h(
                "div",
                { className: "space-y-1" },
                h("label", { htmlFor: "pol-hook", className: "flex items-center gap-1 text-[11px] font-medium text-text" }, h(WebhookIcon, { size: 11, className: "text-muted shrink-0" }), "Alert Webhook URL (HTTPS only, fires on PreToolUse BLOCK)"),
                h("input", {
                  id: "pol-hook",
                  type: "url",
                  value: polWebhook,
                  onChange: (e) => setPolWebhook(e.target.value),
                  placeholder: "https://hooks.slack.com/services/...",
                  className: "w-full px-2.5 py-1.5 rounded-md border border-border bg-bg-elevated text-text text-[12px] font-mono",
                }),
              ),
              h(
                "div",
                { className: "flex flex-wrap items-center gap-2" },
                h(
                  "button",
                  { type: "submit", disabled: savingPolicy, className: "px-3.5 py-1.5 rounded-md bg-accent text-white text-[12px] font-medium border-0 cursor-pointer inline-flex items-center gap-1.5" },
                  h(SaveIcon, { size: 12 }),
                  savingPolicy ? "Saving..." : "Save Policy",
                ),
                polWebhook.trim()
                  ? h(
                      "button",
                      {
                        type: "button",
                        disabled: testingWebhook,
                        onClick: handleTestWebhook,
                        className: "px-3 py-1.5 rounded-md border border-border bg-bg-elevated text-text text-[12px] cursor-pointer inline-flex items-center gap-1.5",
                      },
                      h(SendIcon, { size: 12 }),
                      testingWebhook ? "Sending..." : "Test Webhook",
                    )
                  : null,
                lastWebhookAudit
                  ? h("span", { className: "text-[11px] font-mono text-muted" }, `Last test: ${fmtShortTime(lastWebhookAudit.at)}`)
                  : null,
              ),
            ),
          ),

          // 4-Stage Request Lifecycle Protection Shield + Category-Grouped Rule Inspector
          h(ActiveGuardrailsPanel, {
            controls: allSecurityControls,
            selVerify,
            selEvents,
            gateMetrics,
            policyCfg,
            undoQueueCount: undoQueue.length,
            gdprReceiptsCount: gdprReceipts.length,
            cloudReachable: Boolean(status?.apiReachable),
            palette,
          }),

          // Collapsible Diagnostics & Synthetic Self-Test Drawer (tucked cleanly away from daily operator workflows)
          h(
            "div",
            { className: "border border-border bg-card rounded-xl p-4 shadow-none space-y-3" },
            h(
              "button",
              {
                type: "button",
                "aria-expanded": showDiagnostics,
                onClick: () => setShowDiagnostics((v) => !v),
                className: "w-full flex items-center justify-between gap-2 bg-transparent border-0 p-0 cursor-pointer text-left",
              },
              h(
                "div",
                { className: "flex flex-wrap items-center gap-2" },
                h(Lock, { size: 14, className: "text-muted" }),
                h("span", { className: "text-[13px] font-semibold text-text-strong" }, "Diagnostics & Synthetic Self-Test"),
                h(Pill, { tone: "muted", palette }, "Optional synthetic traffic"),
                lastDiagAudit ? h(Pill, { tone: "ok", palette }, `Last run ${fmtShortTime(lastDiagAudit.at)}`) : null,
              ),
              h("span", { className: "text-[11px] text-accent font-medium inline-flex items-center gap-1 shrink-0" }, showDiagnostics ? "Hide" : "Expand", h(showDiagnostics ? ChevronDownIcon : ChevronRightIcon, { size: 13 })),
            ),
            showDiagnostics
              ? h(
                  "div",
                  { className: "pt-2 border-t border-border space-y-3" },
                  h("div", { className: "text-[12px] text-muted" }, "Verifies storage-layer read_only write denial (HTTP 403) and inline enterprise_strict redaction using an ephemeral probe agent that is deleted immediately afterward."),
                  h(
                    "button",
                    {
                      type: "button",
                      disabled: runningProbe,
                      onClick: handleSecurityProbe,
                      className: "px-3.5 py-1.5 rounded-md border border-border bg-bg-elevated hover:border-accent text-text text-[12px] font-medium cursor-pointer inline-flex items-center gap-1.5",
                    },
                    h(ShieldCheck, { size: 13 }),
                    runningProbe ? "Running Self-Test..." : "Run RBAC 403 + Redaction Self-Test",
                  ),
                  probeResult
                    ? h(
                        "div",
                        { className: "grid gap-2.5 md:grid-cols-2 text-[12px]" },
                        h(
                          "div",
                          { className: "p-3 rounded-lg bg-bg-elevated border border-border space-y-1" },
                          h("div", { className: "flex items-center justify-between" }, h("span", { className: "font-semibold text-text-strong" }, "Storage-Layer RBAC"), h(Pill, { tone: probeResult.rbac?.blockedWith403 ? "ok" : "danger", palette }, `HTTP ${probeResult.rbac?.writeStatus} · ${probeResult.rbac?.latencyMs} ms`)),
                          h("div", { className: "text-[11px] font-mono text-muted" }, `${probeResult.rbac?.agentId} [read_only]`),
                          h("div", { className: "text-text" }, probeResult.rbac?.detail),
                        ),
                        h(
                          "div",
                          { className: "p-3 rounded-lg bg-bg-elevated border border-border space-y-1" },
                          h("div", { className: "flex items-center justify-between" }, h("span", { className: "font-semibold text-text-strong" }, "Inline Redaction"), h(Pill, { tone: "ok", palette }, `${probeResult.redaction?.redactedCount || 0} spans · ${probeResult.redaction?.latencyMs} ms`)),
                          h("div", { className: "font-mono text-[11px] text-text break-words" }, probeResult.redaction?.redactedText || "-"),
                        ),
                      )
                    : null,
                )
              : null,
          ),
        )
      : null,

    // =========================================================================
    // TAB 4: FLEET, USAGE TELEMETRY, CRONS & SSRF-SAFE CONNECTION
    // =========================================================================
    tab === "fleet"
      ? (() => {
          const invSessions = sessions.filter((s) => s.agent === "guardian-investigator");
          const invMsgs = invSessions.reduce((acc, s) => acc + Number(s.messages || 0), 0);
          const compCrons = crons.filter((j) => j.agent === "guardian-compliance");
          const maxSessionMsgs = Math.max(1, ...sessions.map((s) => Number(s.messages || 0)));
          const postureRows = [
            { Icon: ServerIcon, k: "Network Bind", v: "127.0.0.1 loopback only (configured)", ok: true, live: false },
            { Icon: FingerprintIcon, k: "Proxy Auth", v: "X-KiroCrew-Proxy HMAC-SHA256 (configured)", ok: true, live: false },
            { Icon: FileLockIcon, k: "Secret & Ledger Store", v: "Owner-only 0600 state/ (configured)", ok: true, live: false },
            { Icon: GlobeIcon, k: "Outbound SSRF Guard", v: "HTTPS *.slashml.ai allowlist (configured)", ok: true, live: false },
            { Icon: UsersIcon, k: "Writer Concurrency", v: "Immutable per-policy profiles (configured)", ok: true, live: false },
            {
              Icon: HashIcon,
              k: "Operator Audit Chain",
              v: ledger ? `${auditChain.verified}/${auditChain.total} SHA-256 links verified` : "Ledger unavailable",
              ok: Boolean(ledger && auditChain.ok),
              live: true,
            },
          ];
          const postureConfigured = postureRows.filter((r) => !r.live).length;
          const postureLiveOk = Boolean(ledger && auditChain.ok);

          return h(
            "div",
            { className: "space-y-5" },

            // TIER 0: 2-Mode Live Fleet Map (Structured Live Topology | 32-Lane Matrix)
            h(LiveFleetMap, {
              palette,
              crewAgents,
              sessions,
              crons,
              selEvents,
              sessionHealth,
              openFailures,
              gdprReceipts,
              memories,
              localMemCount,
              localScans: localReads.semantic_full_scans ?? 0,
              namespace,
              policyCfg,
              hostRuleCount,
              circuitStatus,
              latencyStats,
              status,
              reconciledToolCalls,
              lastRefreshedAt,
              syncMode,
              onLaunchChat: launchAgentChat,
              onFilterRecorder: (agentName) => {
                setEventSearch(String(agentName || ""));
                setTab("overview");
              },
              onSelectTab: setTab,
            }),

            // TIER 1: 3-Panel Visual Fleet Ops Cockpit (Lane Capacity + Latency SLO Bullet + Session Workload)
            h(FleetTelemetryCockpit, {
              palette,
              sessionHealth,
              sessions,
              reconciledSessions,
              reconciledMessages,
              reconciledToolCalls,
              latencyStats,
              status,
              circuitStatus,
              hasRuntimeDegradation,
              onFilterAgent: (agentName) => {
                setEventSearch(String(agentName || ""));
                setTab("overview");
              },
            }),

            // TIER 2A: Observatory Specialist Agents (linked to live sessions, failures, crons & receipts)
            h(
              "div",
              { className: "grid gap-4 md:grid-cols-2" },
              h(
                "div",
                { className: "border border-border bg-card rounded-xl p-4 shadow-none flex flex-col justify-between gap-3" },
                h(
                  "div",
                  { className: "space-y-2" },
                  h(
                    "div",
                    { className: "flex flex-wrap items-center justify-between gap-2" },
                    h("span", { className: "font-semibold text-sm text-text-strong inline-flex items-center gap-1.5" }, h(Radar, { size: 15, className: "text-accent shrink-0" }), "guardian-investigator"),
                    h(Pill, { tone: "accent", palette }, "read_only · @ml-memory"),
                  ),
                  h("p", { className: "text-[12px] text-muted m-0" }, "Symptom-only bug localizer and SEL failure auditor backed by / ml find_bug_candidates."),
                ),
                h(
                  "div",
                  { className: "flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border" },
                  h(
                    "div",
                    { className: "flex flex-wrap items-center gap-1.5 text-[11px] font-mono text-muted" },
                    h("span", { className: "inline-flex items-center gap-1" }, h(MessageSquareIcon, { size: 11 }), `${invSessions.length} sess · ${invMsgs} msgs`),
                    openFailures.length > 0
                      ? h(Pill, { tone: "warn", palette }, `${openFailures.length} open failure`)
                      : h(Pill, { tone: "ok", palette }, "0 open failures"),
                  ),
                  h(
                    "button",
                    {
                      type: "button",
                      onClick: () => launchAgentChat("guardian-investigator", "Recall active standing guardrails from / ml Cloud Memory and audit recent Kiro Crew SEL failures."),
                      className: "px-3 py-1.5 rounded-md bg-accent text-white text-[12px] font-medium border-0 cursor-pointer inline-flex items-center gap-1.5 shrink-0",
                    },
                    h(Zap, { size: 12 }),
                    "Launch Investigator Chat",
                  ),
                ),
              ),
              h(
                "div",
                { className: "border border-border bg-card rounded-xl p-4 shadow-none flex flex-col justify-between gap-3" },
                h(
                  "div",
                  { className: "space-y-2" },
                  h(
                    "div",
                    { className: "flex flex-wrap items-center justify-between gap-2" },
                    h("span", { className: "font-semibold text-sm text-text-strong inline-flex items-center gap-1.5" }, h(ScaleIcon, { size: 15, className: "text-accent shrink-0" }), "guardian-compliance"),
                    h(Pill, { tone: "ok", palette }, "read_write · DPO"),
                  ),
                  h("p", { className: "text-[12px] text-muted m-0" }, "DPO agent managing secret/PHI redaction, policy superseding, undo_token recovery, and GDPR Art. 17 erasure."),
                ),
                h(
                  "div",
                  { className: "flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border" },
                  h(
                    "div",
                    { className: "flex flex-wrap items-center gap-1.5 text-[11px] font-mono text-muted" },
                    h("span", { className: "inline-flex items-center gap-1" }, h(Clock, { size: 11 }), `${compCrons.length} scheduled cron`),
                    h(Pill, { tone: "muted", palette }, `${gdprReceipts.length} GDPR receipt${gdprReceipts.length === 1 ? "" : "s"}`),
                  ),
                  h(
                    "button",
                    {
                      type: "button",
                      onClick: () => launchAgentChat("guardian-compliance", "Audit active enterprise policies in / ml Cloud Memory for stale conflicts and summarize GDPR readiness."),
                      className: "px-3 py-1.5 rounded-md bg-accent text-white text-[12px] font-medium border-0 cursor-pointer inline-flex items-center gap-1.5 shrink-0",
                    },
                    h(ShieldCheck, { size: 12 }),
                    "Launch Compliance DPO Chat",
                  ),
                ),
              ),
            ),

            // TIER 2B: Runtime Workspaces + Active Sessions (with workload bars) + Scheduled Audits & Hooks
            h(
              "div",
              { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "14px" } },

              // Col 1: Runtime Agent Workspaces
              h(
                "div",
                { className: "border border-border bg-card rounded-xl p-4 shadow-none flex flex-col justify-between gap-3 min-w-0" },
                h(
                  "div",
                  { className: "space-y-2.5" },
                  h(
                    "div",
                    { className: "flex items-center justify-between gap-2" },
                    h("h3", { className: "text-[13px] font-semibold text-text-strong m-0 flex items-center gap-1.5" }, h(Bot, { size: 14, className: "text-accent shrink-0" }), "Runtime Agent Workspaces"),
                    h(Pill, { tone: "muted", palette }, `${crewAgents.length} loaded`),
                  ),
                  h("div", { className: "text-[11px] text-muted" }, "Persistent host workspaces & local SQLite memory stores."),
                  ...crewAgents.slice(0, 10).map((a, idx) => {
                    const matchSess = sessions.filter((s) => s.agent === a.name || s.agent === a.kiro_agent);
                    const dotColor = a.avatar?.bg || (a.running ? palette.okStroke : palette.accentStroke);
                    return h(
                      "div",
                      { key: a.name || idx, className: "p-2.5 rounded-lg bg-bg-elevated border border-border space-y-1.5 text-[12px]" },
                      h(
                        "div",
                        { className: "flex items-center justify-between gap-2" },
                        h(
                          "div",
                          { className: "flex items-center gap-2 min-w-0" },
                          h("span", { className: "w-2.5 h-2.5 rounded-full shrink-0", style: { background: dotColor } }),
                          h("span", { className: "font-semibold text-text-strong truncate" }, a.display_name || a.name),
                        ),
                        h(
                          "div",
                          { className: "flex items-center gap-1.5 shrink-0" },
                          h(Pill, { tone: a.running ? "ok" : "muted", palette }, a.running ? "Running" : "Ready"),
                          h(
                            "button",
                            {
                              type: "button",
                              onClick: () => launchAgentChat(a.name, ""),
                              title: `Open chat with ${a.display_name || a.name}`,
                              className: "px-2 py-0.5 rounded border border-border bg-card text-text hover:border-accent text-[10.5px] cursor-pointer inline-flex items-center gap-1",
                            },
                            h(MessageSquareIcon, { size: 10 }),
                            "Chat",
                          ),
                        ),
                      ),
                      h(
                        "div",
                        { className: "flex items-center justify-between gap-2 text-[10.5px] font-mono text-muted" },
                        h("span", { className: "truncate", title: `source: ${a.source || "host"} · workspace: ${a.workspace || "default"} · store: ${a.memory_store || "default"}` }, `${a.source ? `${a.source} · ` : ""}ws: ${a.workspace || "default"} · ${shortenStoreId(a.memory_store)}`),
                        h("span", { className: "shrink-0" }, `${matchSess.length} sess`),
                      ),
                    );
                  }),
                ),
              ),

              // Col 2: Active Sessions (with relative volume bars + explicit click-to-filter hint)
              h(
                "div",
                { className: "border border-border bg-card rounded-xl p-4 shadow-none flex flex-col justify-between gap-3 min-w-0" },
                h(
                  "div",
                  { className: "space-y-2.5" },
                  h(
                    "div",
                    { className: "flex items-center justify-between gap-2" },
                    h("h3", { className: "text-[13px] font-semibold text-text-strong m-0 flex items-center gap-1.5" }, h(MessageSquareIcon, { size: 14, className: "text-accent shrink-0" }), "Active Sessions"),
                    h(Pill, { tone: "accent", palette }, `${sessions.length} total`),
                  ),
                  h("div", { className: "text-[11px] text-muted" }, "Click any session to filter the Flight Recorder by agent."),
                  sessions.length === 0
                    ? h("div", { className: "text-[12px] text-muted py-2" }, "No chat sessions yet.")
                    : sessions.slice(0, 8).map((s) => {
                        const msgs = Number(s.messages ?? 0);
                        const barW = Math.max(6, Math.round((msgs / maxSessionMsgs) * 100));
                        const displayTitle = formatSessionTitle(s);
                        return h(
                          "button",
                          {
                            key: s.key,
                            type: "button",
                            onClick: () => {
                              setEventSearch(String(s.agent || s.title || ""));
                              setTab("overview");
                            },
                            title: `Key: ${s.key} | click to filter Flight Recorder`,
                            className: "w-full text-left p-2.5 rounded-lg bg-bg-elevated border border-border hover:border-accent space-y-1.5 text-[12px] cursor-pointer transition-colors",
                          },
                          h(
                            "div",
                            { className: "flex items-center justify-between gap-2" },
                            h("div", { className: "font-medium text-text-strong truncate min-w-0 flex-1" }, displayTitle),
                            h("div", { className: "flex items-center gap-1 shrink-0" }, h(Pill, { tone: "muted", palette }, `${msgs} msgs`), h(ChevronRightIcon, { size: 12, className: "text-muted" })),
                          ),
                          h(
                            "div",
                            { className: "w-full h-1.5 rounded-full overflow-hidden", style: { background: palette.trackBg } },
                            h("div", { className: "h-full rounded-full", style: { width: `${barW}%`, background: palette.accentStroke } }),
                          ),
                          h(
                            "div",
                            { className: "flex items-center justify-between gap-2 text-[10px] font-mono text-muted" },
                            h("span", { className: "truncate" }, `${s.agent || "default"}${s.memory_mode ? ` · ${s.memory_mode}` : ""}`),
                            h("span", { className: "shrink-0" }, fmtShortTime(s.modified || s.created)),
                          ),
                        );
                      }),
                ),
              ),

              // Col 3: Scheduled Audits & Hooks (non-truncated cron name, live countdown, failure budget, prompt preview)
              h(
                "div",
                { className: "border border-border bg-card rounded-xl p-4 shadow-none flex flex-col justify-between gap-3 min-w-0" },
                h(
                  "div",
                  { className: "space-y-2.5" },
                  h(
                    "div",
                    { className: "flex items-center justify-between gap-2" },
                    h("h3", { className: "text-[13px] font-semibold text-text-strong m-0 flex items-center gap-1.5" }, h(Clock, { size: 14, className: "text-accent shrink-0" }), "Scheduled Audits & Hooks"),
                    h(Pill, { tone: crons.length > 0 ? "ok" : "muted", palette }, `${crons.length} cron${crons.length === 1 ? "" : "s"}`),
                  ),
                  crons.length === 0
                    ? h("div", { className: "text-[12px] text-muted" }, "No scheduled crons.")
                    : crons.map((job) => {
                        const rawName = String(job.name || job.id || "cron");
                        const slashIdx = rawName.indexOf("/");
                        const appPrefix = slashIdx > 0 ? rawName.slice(0, slashIdx) : job.app || "";
                        const shortName = slashIdx > 0 ? rawName.slice(slashIdx + 1) : rawName;
                        const countdown = fmtCountdown(job.next_run_ts);
                        const fails = Number(job.consecutive_failures ?? 0);
                        const maxFails = Number(job.auto_pause_after_failures ?? 5);
                        const isExp = expandedCronId === (job.id || rawName);
                        return h(
                          "div",
                          { key: job.id || rawName, className: "p-3 rounded-lg bg-bg-elevated border border-border space-y-2 text-[12px]" },
                          h(
                            "div",
                            { className: "flex items-start justify-between gap-2" },
                            h(
                              "div",
                              { className: "min-w-0 space-y-0.5" },
                              h("div", { className: "font-semibold text-text-strong leading-snug break-words" }, shortName),
                              appPrefix ? h("div", { className: "text-[10px] font-mono text-muted" }, appPrefix) : null,
                            ),
                            h(Pill, { tone: job.enabled ? "ok" : "muted", palette }, job.enabled ? "Enabled" : "Paused"),
                          ),
                          h(
                            "div",
                            { className: "space-y-1 text-[11px] font-mono text-muted" },
                            h("div", { className: "inline-flex items-center gap-1.5 text-text" }, h(Clock, { size: 11, className: "text-accent shrink-0" }), job.schedule || job.cron_expr || "-"),
                            h(
                              "div",
                              { className: "flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px]" },
                              countdown ? h("span", { style: { color: palette.accentText } }, `Next: ${countdown}`) : null,
                              h("span", null, `Agent: ${job.agent || "default"}`),
                              h("span", { style: { color: fails > 0 ? palette.warnText : palette.okText } }, `Fails: ${fails}/${maxFails}`),
                              job.timeout_secs ? h("span", null, `Timeout: ${Math.round(job.timeout_secs / 60)}m`) : null,
                            ),
                          ),
                          job.message
                            ? h(
                                "div",
                                { className: "pt-1.5 border-t border-border/70" },
                                h(
                                  "button",
                                  {
                                    type: "button",
                                    "aria-expanded": isExp,
                                    onClick: () => setExpandedCronId(isExp ? "" : job.id || rawName),
                                    className: "text-[10.5px] text-accent bg-transparent border-0 p-0 cursor-pointer inline-flex items-center gap-1 font-medium",
                                  },
                                  h(isExp ? ChevronDownIcon : ChevronRightIcon, { size: 11 }),
                                  isExp ? "Hide audit prompt" : "View audit prompt",
                                ),
                                isExp
                                  ? h("div", { className: "mt-1.5 p-2 rounded bg-card border border-border text-[11px] text-text leading-snug break-words" }, job.message)
                                  : null,
                              )
                            : null,
                        );
                      }),
                ),
                h(
                  "div",
                  { className: "pt-2 border-t border-border flex items-center justify-between gap-2 text-[10.5px] font-mono text-muted" },
                  h("span", { className: "inline-flex items-center gap-1" }, h(WebhookIcon, { size: 11 }), `${hooks.length} runtime webhook${hooks.length === 1 ? "" : "s"}`),
                  h("span", { className: "inline-flex items-center gap-1", style: { color: palette.okText } }, h(CheckCircle2, { size: 11 }), "PreToolUse via .kiro/hooks"),
                ),
              ),
            ),

            // TIER 3: / ml Connection Settings (non-clipped full-width URL) + Verified 6/6 Backend Security Posture
            h(
              "div",
              { className: "grid gap-4 lg:grid-cols-2" },
              h(
                "form",
                { onSubmit: handleSaveConfig, className: "border border-border bg-card rounded-xl p-5 shadow-none flex flex-col justify-between gap-3.5" },
                h(
                  "div",
                  { className: "space-y-3" },
                  h(
                    "div",
                    { className: "flex flex-wrap items-center justify-between gap-2" },
                    h("div", { className: "text-[14px] font-semibold text-text-strong flex items-center gap-1.5" }, h(Key, { size: 15, className: "text-accent shrink-0" }), "/ ml Cloud Memory Connection"),
                    h(
                      Pill,
                      { tone: status?.apiReachable ? "ok" : "warn", palette },
                      status?.apiReachable ? `Connected · ${latencyStats.p50Ms ?? status.apiLatencyMs ?? "-"} ms` : "Setup needed",
                    ),
                  ),
                  h(
                    "div",
                    { className: "text-[12px] text-muted" },
                    status?.hasApiKey
                      ? `Active key: ${status.keyPreview} (source: ${status.keySource}). Stored owner-only (0600); baseUrl is strictly HTTPS allowlisted against SSRF.`
                      : "Paste your / ml API key from app.slashml.ai to connect governed cloud memory and PreToolUse enforcement.",
                  ),
                  h(
                    "div",
                    { style: { display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "10px" } },
                    h(
                      "div",
                      { className: "space-y-1 min-w-0" },
                      h("label", { htmlFor: "obs-api-key", className: "flex items-center gap-1 text-[11px] font-medium text-text" }, h(KeyRoundIcon, { size: 11, className: "text-muted shrink-0" }), "SLASHML_API_KEY"),
                      h("input", {
                        id: "obs-api-key",
                        type: "password",
                        value: cfgApiKey,
                        onChange: (e) => setCfgApiKey(e.target.value),
                        placeholder: status?.hasApiKey ? "Keep existing key" : "sml_live_...",
                        className: "w-full px-2.5 py-1.5 rounded-md border border-border bg-bg-elevated text-text text-[12px] font-mono",
                      }),
                    ),
                    h(
                      "div",
                      { className: "space-y-1 min-w-0" },
                      h("label", { htmlFor: "obs-namespace", className: "flex items-center gap-1 text-[11px] font-medium text-text" }, h(BoxesIcon, { size: 11, className: "text-muted shrink-0" }), "Default Namespace"),
                      h("input", {
                        id: "obs-namespace",
                        type: "text",
                        value: cfgNamespace,
                        onChange: (e) => setCfgNamespace(e.target.value),
                        className: "w-full px-2.5 py-1.5 rounded-md border border-border bg-bg-elevated text-text text-[12px] font-mono",
                      }),
                    ),
                  ),
                  h(
                    "div",
                    { className: "space-y-1" },
                    h("label", { htmlFor: "obs-base-url", className: "flex items-center gap-1 text-[11px] font-medium text-text" }, h(GlobeIcon, { size: 11, className: "text-muted shrink-0" }), "API Base URL (HTTPS allowlisted)"),
                    h("input", {
                      id: "obs-base-url",
                      type: "text",
                      value: cfgBaseUrl,
                      onChange: (e) => setCfgBaseUrl(e.target.value),
                      className: "w-full px-2.5 py-1.5 rounded-md border border-border bg-bg-elevated text-text text-[12px] font-mono",
                    }),
                  ),
                ),
                h(
                  "div",
                  { className: "flex flex-wrap items-center gap-2 pt-1" },
                  h(
                    "button",
                    { type: "submit", disabled: savingCfg, className: "px-4 py-1.5 rounded-md bg-accent text-white text-[12px] font-medium border-0 cursor-pointer inline-flex items-center gap-1.5" },
                    h(SaveIcon, { size: 12 }),
                    savingCfg ? "Saving..." : "Save Connection",
                  ),
                  h(
                    "button",
                    {
                      type: "button",
                      disabled: testingConn,
                      onClick: handleTestConnection,
                      className: "px-3 py-1.5 rounded-md border border-border bg-bg-elevated text-text hover:border-accent text-[12px] cursor-pointer inline-flex items-center gap-1.5",
                    },
                    h(RefreshCw, { size: 12, className: testingConn ? "animate-spin motion-reduce:animate-none" : "" }),
                    testingConn ? "Saving & Testing..." : "Save & Test Connection",
                  ),
                ),
              ),

              h(
                "div",
                { className: "border border-border bg-card rounded-xl p-5 shadow-none flex flex-col justify-between gap-3" },
                h(
                  "div",
                  { className: "space-y-3" },
                  h(
                    "div",
                    { className: "flex flex-wrap items-center justify-between gap-2" },
                    h("div", { className: "text-[14px] font-semibold text-text-strong flex items-center gap-1.5" }, h(Lock, { size: 15, className: "text-accent shrink-0" }), "Observatory Backend Security Posture"),
                    h(
                      "div",
                      { className: "flex items-center gap-1.5" },
                      h(Pill, { tone: postureLiveOk ? "ok" : "warn", palette }, postureLiveOk ? `Audit verified · ${postureConfigured} configured` : `Audit unavailable · ${postureConfigured} configured`),
                      h(Pill, { tone: "muted", palette }, `v${status?.version || "1.0.0"}`),
                    ),
                  ),
                  h(
                    "div",
                    { className: "space-y-2 text-[12px]" },
                    ...postureRows.map(({ Icon: RowIcon, k, v, ok }) =>
                      h(
                        "div",
                        { key: k, className: "flex items-center justify-between gap-3 py-1.5 border-b border-border/60 last:border-0" },
                        h("span", { className: "text-muted shrink-0 inline-flex items-center gap-1.5" }, h(RowIcon, { size: 12, className: "shrink-0" }), k),
                        h(
                          "span",
                          { className: "inline-flex items-center gap-1.5 min-w-0 justify-end" },
                          h("span", { className: "font-mono text-[11px] text-text-strong text-right" }, v),
                          h(ok ? CheckCircle2 : AlertOctagonIcon, {
                            size: 13,
                            className: "shrink-0",
                            style: { color: ok ? palette.okStroke : palette.dangerStroke },
                          }),
                        ),
                      ),
                    ),
                  ),
                ),
              ),
            ),
          );
        })()
      : null,
  );
}

export default KiroObservatoryApp;
