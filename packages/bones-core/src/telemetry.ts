import type { AccessMode } from "@slashml/memory";
import type { TelemetryEvent, TelemetrySummary } from "./types.js";

const MAX_EVENTS = 50;

/** Approximate token count using the standard ~4 chars/token heuristic for live HUD display. */
export function estimateTokens(value: unknown): number {
  const raw = typeof value === "string" ? value : JSON.stringify(value ?? "");
  if (!raw) return 0;
  return Math.max(1, Math.ceil(raw.length / 4));
}

export interface RecordTelemetryInput {
  operation: string;
  roleId: string;
  accessMode: AccessMode | "system";
  namespace: string;
  latencyMs: number;
  ok: boolean;
  statusCode?: number;
  redactedSpans?: number;
  retrievedTokens?: number;
  rawBaselineTokens?: number;
  detail: string;
}

/** Rolling session telemetry collector recording only live measured API calls. */
export class TelemetryTracker {
  private events: TelemetryEvent[] = [];
  private seq = 0;

  public record(input: RecordTelemetryInput): TelemetryEvent {
    const event: TelemetryEvent = {
      id: `evt_${++this.seq}`,
      timestamp: new Date().toISOString(),
      operation: input.operation,
      roleId: input.roleId,
      accessMode: input.accessMode,
      namespace: input.namespace,
      latencyMs: Number(input.latencyMs.toFixed(2)),
      ok: input.ok,
      statusCode: input.statusCode,
      redactedSpans: input.redactedSpans ?? 0,
      retrievedTokens: input.retrievedTokens ?? 0,
      rawBaselineTokens: input.rawBaselineTokens ?? 0,
      detail: input.detail,
    };
    this.events.unshift(event);
    if (this.events.length > MAX_EVENTS) {
      this.events.length = MAX_EVENTS;
    }
    return event;
  }

  public summary(): TelemetrySummary {
    const totalCalls = this.events.length;
    const totalLatency = this.events.reduce((acc, e) => acc + e.latencyMs, 0);
    return {
      totalCalls,
      avgLatencyMs: totalCalls > 0 ? Number((totalLatency / totalCalls).toFixed(2)) : 0,
      totalRedactedSpans: this.events.reduce((acc, e) => acc + e.redactedSpans, 0),
      totalRetrievedTokens: this.events.reduce((acc, e) => acc + e.retrievedTokens, 0),
      totalRawBaselineTokens: this.events.reduce((acc, e) => acc + e.rawBaselineTokens, 0),
      events: [...this.events],
    };
  }

  public clear(): void {
    this.events = [];
  }
}
