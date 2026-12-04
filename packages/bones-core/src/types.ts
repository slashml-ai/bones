import type { AccessMode, RedactPolicy, RedactScope } from "@slashml/memory";

export interface AgentRoleSpec {
  id: string;
  label: string;
  accessMode: AccessMode;
  redactPolicy: RedactPolicy;
  redactScope: RedactScope;
  description: string;
}

export interface CodeSymbolFixture {
  path: string;
  symbol: string;
  language: string;
  lines: string;
  summary: string;
  code: string;
}

export interface MemorySeedFixture {
  content: string;
  category: string;
  metadata?: Record<string, unknown>;
}

export type CrewActionType =
  | "seed"
  | "find_bug"
  | "search"
  | "add_memory"
  | "supersede_policy"
  | "redact"
  | "intervene"
  | "forget"
  | "purge";

export interface QuickScenario {
  id: string;
  label: string;
  description: string;
  action: CrewActionType;
  roleId: string;
  input: string;
  redactPolicy?: RedactPolicy;
  stackTrace?: string;
}

export interface DomainStageSpec {
  num: number;
  title: string;
  role: string;
}

export interface DomainSandboxPrompt {
  label: string;
  prompt: string;
}

export interface DomainAccountStateView {
  badge: string;
  body: string;
  cardClass?: string;
  tierOk?: boolean;
}

export interface DomainAccountCardSpec {
  key: string;
  proofKey?: string;
  name: string;
  defaultState: string;
  states: Record<string, DomainAccountStateView>;
  stageTransitions?: Record<number, string>;
}

export interface DomainPillarSpec {
  num: string;
  title: string;
  detail: string;
}

export interface DomainUiConfig {
  theme: "dark" | "light";
  deskLabel: string;
  iconKind: "terminal" | "shield";
  peerLabel?: string;
  peerStandaloneUrl?: string;
  peerGatewayPath?: string;
  problemHeadline: string;
  problemPillars: DomainPillarSpec[];
  baselinePaneTitleSuffix: string;
  baselinePaneSub: string;
  governedPaneTitleSuffix: string;
  governedPaneSub: string;
  fairNoteDetail: string;
  hasRepoBrowser?: boolean;
  defaultRepoFileHint?: string;
  hasSandboxCi?: boolean;
  sandboxSuiteTitles?: Record<string, string>;
  hasRedactionProof?: boolean;
  stages: DomainStageSpec[];
  starterChips: DomainSandboxPrompt[];
  missionLabel: string;
  missionHint: string;
  missionPrompt: string;
  sandboxHint: string;
  accountCards?: DomainAccountCardSpec[];
}

export interface LiveRaceResult {
  namespace: string;
  scenarioId: string;
  baseline: AgentRunResult;
  slashml: AgentRunResult;
  extraProof?: Record<string, unknown>;
}

export type DomainMissionRunner = (ctx: any) => Promise<LiveRaceResult>;

export interface DomainManifest {
  appId: string;
  name: string;
  tagline: string;
  badge: string;
  accentHex: string;
  defaultPort: number;
  defaultNamespacePrefix: string;
  repoRoot?: string;
  ui?: DomainUiConfig;
  missionRunner?: DomainMissionRunner;
  roles: AgentRoleSpec[];
  codeFixtures?: CodeSymbolFixture[];
  memoryFixtures?: MemorySeedFixture[];
  scenarios: QuickScenario[];
}

export interface AgentToolTrace {
  turn: number;
  tool: string;
  argsPreview: string;
  resultPreview: string;
  latencyMs: number;
  status: "ok" | "blocked" | "warn";
  stageNum?: number;
  stageTitle?: string;
  agentLabel?: string;
}

export interface SandboxTestCaseResult {
  name: string;
  pass: boolean;
  durationMs: number;
  detail: string;
}

export interface SandboxFileDiff {
  path: string;
  addedLines: number;
  removedLines: number;
  diff: string;
}

export interface SandboxTestReport {
  suite: string;
  compiled: boolean;
  compileError?: string;
  passed: number;
  total: number;
  cases: SandboxTestCaseResult[];
  diffs: SandboxFileDiff[];
}

export interface AgentRunResult {
  side: "baseline" | "slashml";
  label: string;
  model: string;
  finalOutput: string;
  codePatch?: string;
  toolCalls: number;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  wallMs: number;
  traces: AgentToolTrace[];
  checks?: Array<{ label: string; pass: boolean; detail: string }>;
  sandboxReports?: SandboxTestReport[];
  error?: string;
}

export interface LiveRaceRequest {
  scenarioId: string;
  customPrompt?: string;
  namespace?: string;
}

export interface TelemetryEvent {
  id: string;
  timestamp: string;
  operation: string;
  roleId: string;
  accessMode: AccessMode | "system";
  namespace: string;
  latencyMs: number;
  ok: boolean;
  statusCode?: number;
  redactedSpans: number;
  retrievedTokens: number;
  rawBaselineTokens: number;
  detail: string;
}

export interface TelemetrySummary {
  totalCalls: number;
  avgLatencyMs: number;
  totalRedactedSpans: number;
  totalRetrievedTokens: number;
  totalRawBaselineTokens: number;
  events: TelemetryEvent[];
}

export interface CrewActionRequest {
  action: CrewActionType;
  roleId: string;
  input?: string;
  namespace?: string;
  redactPolicy?: RedactPolicy;
  stackTrace?: string;
  topK?: number;
}

export interface NaiveMatch {
  path: string;
  symbol: string;
  matchedTerms: string[];
}

export interface SqliteComparison {
  engine: string;
  status: string;
  latencyMs: number;
  summary: string;
  details?: Record<string, unknown>;
}

export interface CrewActionResponse {
  ok: boolean;
  action: CrewActionType;
  roleId: string;
  accessMode: AccessMode;
  namespace: string;
  latencyMs: number;
  data?: unknown;
  naiveBaseline?: NaiveMatch[];
  sqliteComparison?: SqliteComparison;
  error?: string;
  statusCode?: number;
  telemetry: TelemetrySummary;
}
