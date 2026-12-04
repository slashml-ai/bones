// / ml Kiro Observatory v1.0.1 - Native Kiro Crew Chat Composer Governance Chip
// Loaded dynamically via import('/apps/slashml-bones-guardian/ui/session-control.mjs').

const React = window.__kirocrew_modules.react;
const { useAppApi, useTheme } = window.__kirocrew_modules["@kirocrew/app-sdk"];
const icons = window.__kirocrew_modules["lucide-react"];
const { ShieldCheck, Search, ExternalLink, CheckCircle2, AlertTriangle } = icons;
const MessageSquareIcon = icons.MessageSquare || ShieldCheck;
const LayersIcon = icons.Layers || ShieldCheck;
const CloseIcon = icons.X || AlertTriangle;

const { useState, useEffect, createElement: h } = React;
const API_BASE = "/apps/slashml-bones-guardian/api";

function detectIsDark(theme) {
  const modeStr = String(theme?.mode || (typeof document !== "undefined" ? document.documentElement?.dataset?.theme : "") || "").toLowerCase();
  if (modeStr.includes("light")) return false;
  if (modeStr.includes("dark") || modeStr.includes("oled") || modeStr.includes("midnight")) return true;
  return false;
}

export default function ObservatorySessionControl({ session, onClose }) {
  const api = useAppApi ? useAppApi() : null;
  const theme = useTheme ? useTheme() : { mode: "light" };
  const isDark = detectIsDark(theme);
  const okStyle = isDark
    ? { color: "#6ee7b7", background: "rgba(16,185,129,0.16)", borderColor: "rgba(52,211,153,0.38)" }
    : { color: "#065f46", background: "rgba(16,185,129,0.13)", borderColor: "rgba(5,150,105,0.35)" };
  const warnStyle = isDark
    ? { color: "#fcd34d", background: "rgba(245,158,11,0.16)", borderColor: "rgba(251,191,36,0.40)" }
    : { color: "#92400e", background: "rgba(245,158,11,0.15)", borderColor: "rgba(217,119,6,0.38)" };

  const s = session || {};
  const [status, setStatus] = useState(null);
  const [statusLoading, setStatusLoading] = useState(true);
  const [selVerify, setSelVerify] = useState(null);
  const [openFailureCount, setOpenFailureCount] = useState(0);
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [latencyMs, setLatencyMs] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!api) {
      setStatusLoading(false);
      return;
    }
    setStatusLoading(true);
    api
      .get(`${API_BASE}/status`)
      .then((res) => setStatus(res))
      .catch((err) => setError(err?.message || String(err)))
      .finally(() => setStatusLoading(false));
    api.get("/api/sel/verify").then(setSelVerify).catch(() => {});
    Promise.all([
      api.get("/api/sel/recurring-failures").catch(() => null),
      api.get(`${API_BASE}/ledger`).catch(() => null),
    ]).then(([failData, ledgerData]) => {
      const fails = Array.isArray(failData?.failures) ? failData.failures : [];
      const triage = ledgerData?.triageState || {};
      const open = fails.filter((f) => {
        const sig = String(f.signature || f.error || "");
        const st = triage[sig]?.status;
        return !st || st === "open";
      });
      setOpenFailureCount(open.length);
    });
  }, [api]);

  const runRecall = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!api || !query.trim()) return;
    setBusy(true);
    setError("");
    try {
      const res = await api.post(`${API_BASE}/vault/search`, {
        namespace: status?.namespace || "kirocrew-guardian",
        query: query.trim(),
        topK: 4,
      });
      setHits(Array.isArray(res.results) ? res.results : []);
      setHasSearched(true);
      setLatencyMs(res.latencyMs ?? null);
    } catch (err) {
      setError(err?.message || String(err));
    } finally {
      setBusy(false);
    }
  };

  const circuitStatus = status?.circuit?.status || "CLOSED";
  const selTampered = Number(selVerify?.tampered ?? 0);
  const selHealthy = Boolean(selVerify && selVerify.integrity === "ok" && selTampered === 0);
  const dangerStyle = isDark
    ? { color: "#fca5a5" }
    : { color: "#b91c1c" };

  return h(
    "div",
    { className: "p-3 min-w-[320px] max-w-[380px] space-y-2.5" },
    h(
      "div",
      { className: "flex items-center justify-between gap-2 pb-1.5 border-b border-border" },
      h(
        "div",
        { className: "flex items-center gap-1.5 text-[12px] font-semibold text-text-strong" },
        h(ShieldCheck, { size: 14, className: "text-accent" }),
        "/ ml Kiro Observatory",
      ),
      h(
        "span",
        {
          style: status?.apiReachable ? okStyle : undefined,
          className: `text-[10px] px-2 py-0.5 rounded-full font-medium border ${
            status?.apiReachable ? "" : "bg-bg-elevated text-muted border-border"
          }`,
        },
        status?.apiReachable
          ? `Live · ${status.apiLatencyMs} ms`
          : statusLoading
            ? "Checking..."
            : "Setup needed",
      ),
    ),
    h(
      "div",
      { className: "text-[11px] text-muted space-y-1 font-mono" },
      h(
        "div",
        { className: "flex items-center justify-between gap-2 min-h-[16px]" },
        h(
          "span",
          { className: "inline-flex items-center gap-1.5 truncate" },
          h(
            selVerify && !selHealthy ? AlertTriangle : CheckCircle2,
            { size: 11, style: { color: selHealthy ? okStyle.color : selVerify ? dangerStyle.color : undefined } },
          ),
          selVerify
            ? selHealthy
              ? `SEL SHA-256: ${selVerify.valid}/${selVerify.total}`
              : `SEL alert: ${selTampered} tampered (${selVerify.valid}/${selVerify.total})`
            : "SEL SHA-256: verifying...",
        ),
        h(
          "span",
          {
            style: circuitStatus === "CLOSED" ? okStyle : warnStyle,
            className: "text-[10px] px-1.5 py-0.5 rounded border font-medium shrink-0",
          },
          circuitStatus === "CLOSED" ? "Cloud Link: Healthy" : circuitStatus === "HALF_OPEN" ? "Cloud Link: Recovering" : "Cloud Link: Outage",
        ),
      ),
      openFailureCount > 0
        ? h(
            "div",
            {
              style: warnStyle,
              className: "flex items-center justify-between gap-2 px-2 py-1 rounded border text-[10px] font-sans",
            },
            h(
              "span",
              { className: "inline-flex items-center gap-1 font-medium" },
              h(AlertTriangle, { size: 11 }),
              `${openFailureCount} untriaged failure(s) ready to backtest`,
            ),
            h(
              "a",
              { href: "/apps/slashml-bones-guardian", className: "underline font-semibold", style: { color: warnStyle.color } },
              "Review",
            ),
          )
        : null,
      h("div", { className: "truncate inline-flex items-center gap-1" }, h(MessageSquareIcon, { size: 10, className: "shrink-0" }), `session: ${s.sessionKey || "active"}`),
      h("div", { className: "truncate inline-flex items-center gap-1" }, h(LayersIcon, { size: 10, className: "shrink-0" }), `ns: ${status?.namespace || "kirocrew-guardian"} (${status?.activeCount ?? 0} rules)`),
    ),
    h(
      "form",
      { onSubmit: runRecall, className: "flex gap-1.5" },
      h("input", {
        type: "text",
        "aria-label": "Quick recall from / ml vault",
        value: query,
        onChange: (e) => setQuery(e.target.value),
        placeholder: "Quick recall standing rules...",
        className: "flex-1 px-2 py-1 rounded border border-border bg-bg-elevated text-text text-[11px]",
      }),
      h(
        "button",
        {
          type: "submit",
          disabled: busy || !query.trim(),
          className: "px-2 py-1 rounded bg-accent text-white text-[11px] font-medium border-0 cursor-pointer inline-flex items-center gap-1",
        },
        h(Search, { size: 11 }),
        busy ? "..." : "Go",
      ),
    ),
    error ? h("div", { className: "text-[11px] text-danger" }, error) : null,
    hits.length > 0
      ? h(
          "div",
          { className: "space-y-1 max-h-[160px] overflow-y-auto" },
          latencyMs != null
            ? h("div", { className: "text-[10px] text-muted font-mono" }, `${hits.length} hit(s) in ${latencyMs} ms`)
            : null,
          ...hits.map((m, idx) =>
            h(
              "div",
              { key: m.id || idx, className: "p-1.5 rounded bg-bg-elevated border border-border text-[11px] text-text leading-snug" },
              m.text,
            ),
          ),
        )
      : hasSearched && !busy && !error
        ? h("div", { className: "text-[11px] text-muted" }, `No matching rules in "${status?.namespace || "kirocrew-guardian"}".`)
        : null,
    h(
      "div",
      { className: "flex items-center justify-between pt-1 border-t border-border" },
      h(
        "a",
        {
          href: "/apps/slashml-bones-guardian",
          className: "text-[11px] text-accent inline-flex items-center gap-1 no-underline font-medium",
        },
        h(ExternalLink, { size: 11 }),
        "Open Full Observatory",
      ),
      h(
        "button",
        {
          type: "button",
          onClick: () => onClose && onClose(),
          className: "text-[11px] text-muted hover:text-text px-2 py-0.5 rounded border border-border bg-transparent cursor-pointer inline-flex items-center gap-1",
        },
        h(CloseIcon, { size: 11 }),
        "Close",
      ),
    ),
  );
}
