#!/usr/bin/env node
/**
 * Real Kiro V3+ PreToolUse shell hook backed by / ml (https://api.slashml.ai/v1/memory/intervene).
 *
 * Protocol (Kiro CLI / Kiro IDE v1 hooks):
 *   - Reads JSON event payload from STDIN ({ tool_name, tool_input, session_id, ... }).
 *   - Calls / ml PreToolUse intervention when SLASHML_API_KEY is configured.
 *   - Exits with code 2 (blocks tool execution in Kiro) if / ml returns action="BLOCK".
 *   - Exits with code 0 (allow) otherwise, writing optional WHISPER context to stdout.
 */
import process from "node:process";

const apiKey = (process.env.SLASHML_API_KEY || "").trim();
const baseUrl = (process.env.SLASHML_BASE_URL || "https://api.slashml.ai").replace(/\/+$/, "");
const namespace = (process.env.SLASHML_NAMESPACE || "kirocrew-guardian").trim();
const agentId = (process.env.SLASHML_AGENT_ID || "kiro-ide-agent").trim();

async function readStdin() {
  const chunks = [];
  for await (const chunk of process.stdin) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks).toString("utf-8").trim();
}

async function main() {
  const raw = await readStdin();
  if (!raw || !apiKey) {
    process.exit(0);
  }

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    process.exit(0);
  }

  const toolName = String(payload.tool_name || payload.toolName || payload.tool || "Edit");
  const toolInput = payload.tool_input || payload.toolInput || payload.input || {};
  const sessionId = String(payload.session_id || payload.sessionId || `kiro_${Date.now()}`);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);

  try {
    const resp = await fetch(`${baseUrl}/v1/memory/intervene`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
        "X-SlashML-Agent-Id": agentId,
      },
      body: JSON.stringify({
        hook_event_name: "PreToolUse",
        tool_name: toolName,
        tool_input: toolInput,
        user_id: namespace,
        session_id: sessionId,
        commit_writes: false,
      }),
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!resp.ok) {
      process.exit(0);
    }

    const data = await resp.json();
    const action = String(data.action || "SILENT").toUpperCase();
    const message = String(
      data.intervention_message || data.violated_memory_text || "Blocked by / ml standing policy.",
    );

    if (action === "BLOCK") {
      process.stderr.write(`[/ ml PreToolUse BLOCK] ${message}\n`);
      process.exit(2);
    }

    if (action === "WHISPER" && message) {
      process.stdout.write(`[/ ml PreToolUse WHISPER] ${message}\n`);
    }
    process.exit(0);
  } catch {
    clearTimeout(timer);
    // Fail open on transient network timeouts so local IDE edits are never wedged
    process.exit(0);
  }
}

main();
