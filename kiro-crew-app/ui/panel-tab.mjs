// / ml Kiro Observatory v1.0.1 - Native Kiro Crew Chat Side-Panel Tab (Durable Undo + Theme-Aware)
// Loaded dynamically via import('/apps/slashml-bones-guardian/ui/panel-tab.mjs').

const React = window.__kirocrew_modules.react;
const { useAppApi, useTheme } = window.__kirocrew_modules["@kirocrew/app-sdk"];
const icons = window.__kirocrew_modules["lucide-react"];
const { Database, Search, RefreshCw, RotateCcw } = icons;
const ClockIcon = icons.Clock || RefreshCw;
const UndoIcon = icons.Undo2 || RotateCcw;
const ForgetIcon = icons.EyeOff || icons.Trash2 || Database;

const { useState, useEffect, useCallback, createElement: h } = React;
const API_BASE = "/apps/slashml-bones-guardian/api";

function detectIsDark(theme) {
  const modeStr = String(theme?.mode || (typeof document !== "undefined" ? document.documentElement?.dataset?.theme : "") || "").toLowerCase();
  if (modeStr.includes("light")) return false;
  if (modeStr.includes("dark") || modeStr.includes("oled") || modeStr.includes("midnight")) return true;
  return false;
}

export default function BonesVaultPanelTab() {
  const api = useAppApi ? useAppApi() : null;
  const theme = useTheme ? useTheme() : { mode: "light" };
  const isDark = detectIsDark(theme);
  // Inherit Kiro Crew's native host accent tokens (OVERRIDE: brand: Kiro Crew host CSS tokens)
  const accentText = isDark ? "var(--accent-light, #b794f4)" : "var(--accent, #5b3cc4)";
  const accentBg = isDark ? "rgba(155,114,242,0.12)" : "rgba(91,60,196,0.08)";
  const accentBorder = isDark ? "rgba(155,114,242,0.28)" : "rgba(91,60,196,0.22)";
  const accentStroke = isDark ? "var(--accent, #9b72f2)" : "var(--accent, #5b3cc4)";
  const trackBg = isDark ? "rgba(255,255,255,0.10)" : "rgba(15,23,42,0.10)";

  const [namespace, setNamespace] = useState("kirocrew-guardian");
  const [query, setQuery] = useState("");
  const [items, setItems] = useState([]);
  const [undoQueue, setUndoQueue] = useState([]);
  const [latencyMs, setLatencyMs] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadLedger = useCallback(async () => {
    if (!api) return;
    try {
      const l = await api.get(`${API_BASE}/ledger`);
      if (l?.ok && Array.isArray(l.undoQueue)) {
        setUndoQueue(l.undoQueue);
      }
    } catch {
      // ignore
    }
  }, [api]);

  const loadMemories = useCallback(async () => {
    if (!api) return;
    setLoading(true);
    setError("");
    try {
      const st = await api.get(`${API_BASE}/status`);
      const ns = st.namespace || "kirocrew-guardian";
      setNamespace(ns);
      if (!st.hasApiKey) {
        setItems([]);
        setError("Configure SLASHML_API_KEY in the / ml Kiro Observatory page.");
        return;
      }
      const res = await api.get(`${API_BASE}/vault/memories?namespace=${encodeURIComponent(ns)}&limit=30`);
      setItems(Array.isArray(res.memories) ? res.memories : []);
      setLatencyMs(res.latencyMs ?? null);
      await loadLedger();
    } catch (err) {
      setError(err?.message || String(err));
    } finally {
      setLoading(false);
    }
  }, [api, loadLedger]);

  useEffect(() => {
    loadMemories();
  }, [loadMemories]);

  const handleSearch = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!api) return;
    if (!query.trim()) {
      await loadMemories();
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await api.post(`${API_BASE}/vault/search`, {
        namespace,
        query: query.trim(),
        topK: 8,
      });
      setItems(Array.isArray(res.results) ? res.results : []);
      setLatencyMs(res.latencyMs ?? null);
    } catch (err) {
      setError(err?.message || String(err));
    } finally {
      setLoading(false);
    }
  };

  const handleForget = async (mem) => {
    if (!api || !mem?.id) return;
    try {
      await api.post(`${API_BASE}/vault/forget`, {
        namespace,
        memoryId: mem.id,
        textPreview: mem.text,
        reason: "Soft-forgotten from Kiro Crew side panel",
      });
      await loadMemories();
    } catch (err) {
      setError(err?.message || String(err));
    }
  };

  const handleUndo = async (rec) => {
    if (!api || !rec?.undoToken) return;
    try {
      await api.post(`${API_BASE}/vault/undo`, { undoToken: rec.undoToken });
      await loadMemories();
    } catch (err) {
      setError(err?.message || String(err));
    }
  };

  const activeUndoQueue = undoQueue.filter((rec) => !rec.namespace || rec.namespace === namespace);

  return h(
    "div",
    { className: "p-3 h-full flex flex-col gap-2.5 overflow-hidden tabular-nums" },
    h(
      "div",
      { className: "flex items-center justify-between gap-2" },
      h(
        "div",
        { className: "text-[12px] font-semibold text-text-strong flex items-center gap-1.5 truncate" },
        h(Database, { size: 13, className: "text-accent shrink-0" }),
        `/ ml Vault (${namespace})`,
      ),
      h(
        "button",
        {
          type: "button",
          onClick: loadMemories,
          className: "p-1 rounded border border-border bg-transparent text-muted hover:text-text cursor-pointer shrink-0",
          title: "Refresh vault",
          "aria-label": "Refresh vault",
        },
        h(RefreshCw, { size: 12, className: loading ? "animate-spin motion-reduce:animate-none" : "" }),
      ),
    ),
    h(
      "form",
      { onSubmit: handleSearch, className: "flex gap-1.5" },
      h("input", {
        type: "text",
        "aria-label": "Search standing rules and cloud memory",
        value: query,
        onChange: (e) => setQuery(e.target.value),
        placeholder: "Search standing rules & cloud memory...",
        className: "flex-1 px-2.5 py-1 rounded border border-border bg-bg-elevated text-text text-[12px]",
      }),
      h(
        "button",
        {
          type: "submit",
          disabled: loading,
          className: "px-2.5 py-1 rounded bg-accent text-white text-[11px] font-medium border-0 cursor-pointer inline-flex items-center gap-1",
        },
        h(Search, { size: 11 }),
        "Recall",
      ),
    ),
    latencyMs != null
      ? h("div", { className: "text-[10px] text-muted font-mono inline-flex items-center gap-1" }, h(ClockIcon, { size: 10 }), `${items.length} record(s) · ${latencyMs} ms`)
      : null,
    activeUndoQueue.length > 0
      ? h(
          "div",
          {
            style: { background: accentBg, borderColor: accentBorder },
            className: "px-2.5 py-2 rounded border space-y-1.5 text-[11px]",
          },
          h("div", { className: "font-semibold inline-flex items-center gap-1", style: { color: accentText } }, h(UndoIcon, { size: 11 }), `Durable Undo Queue (${activeUndoQueue.length})`),
          ...activeUndoQueue.slice(0, 3).map((rec) =>
            h(
              "div",
              { key: rec.undoToken, className: "flex items-center justify-between gap-2" },
              h("span", { className: "text-text truncate flex-1 min-w-0" }, rec.text),
              h(
                "button",
                {
                  type: "button",
                  onClick: () => handleUndo(rec),
                  className: "px-2 py-0.5 rounded bg-accent text-white text-[10px] font-medium border-0 cursor-pointer inline-flex items-center gap-1 shrink-0",
                },
                h(RotateCcw, { size: 10 }),
                "Undo",
              ),
            ),
          ),
        )
      : null,
    error ? h("div", { className: "text-[11px] text-danger" }, error) : null,
    h(
      "div",
      { className: "flex-1 overflow-y-auto space-y-1.5 pr-0.5" },
      items.length === 0 && !loading
        ? h("div", { className: "text-[12px] text-muted py-4 text-center" }, "No active memories in this namespace.")
        : items.map((mem, idx) => {
            const pct = mem.score != null ? Math.round(Math.max(0, Math.min(1, mem.score)) * 100) : null;
            const activeUndoQueue = undoQueue.filter((rec) => !rec.namespace || rec.namespace === namespace);

  return h(
              "div",
              {
                key: mem.id || idx,
                className: "p-2.5 rounded-md bg-bg-elevated border border-border space-y-1.5",
              },
              h("div", { className: "text-[12px] text-text leading-snug break-words" }, mem.text),
              h(
                "div",
                { className: "flex items-center justify-between gap-2 text-[10px] text-muted font-mono" },
                pct !== null
                  ? h(
                      "div",
                      { className: "inline-flex items-center gap-1.5" },
                      h(
                        "div",
                        { className: "w-12 h-1.5 rounded-full overflow-hidden", style: { background: trackBg } },
                        h("div", { className: "h-full rounded-full", style: { width: `${pct}%`, background: accentStroke } }),
                      ),
                      h("span", { style: { color: accentText } }, `${pct}%`),
                    )
                  : h("span", null, mem.status),
                mem.id
                  ? h(
                      "button",
                      {
                        type: "button",
                        onClick: () => handleForget(mem),
                        className: "px-1.5 py-0.5 rounded border border-border bg-card text-muted hover:text-text cursor-pointer text-[10px] inline-flex items-center gap-1",
                      },
                      h(ForgetIcon, { size: 9 }),
                      "Forget",
                    )
                  : null,
              ),
            );
          }),
    ),
  );
}
