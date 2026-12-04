import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import ts from "typescript";
import type { SandboxFileDiff } from "./types.js";

function copyDirRecursive(srcDir: string, dstDir: string): void {
  fs.mkdirSync(dstDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    if (entry.name.startsWith(".") || entry.name === "node_modules" || entry.name === "dist") {
      continue;
    }
    const srcPath = path.join(srcDir, entry.name);
    const dstPath = path.join(dstDir, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, dstPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, dstPath);
    }
  }
}

export function computeLineDiff(relPath: string, before: string, after: string): SandboxFileDiff {
  const oldLines = before.split("\n");
  const newLines = after.split("\n");
  const out: string[] = [`--- a/${relPath}`, `+++ b/${relPath}`];
  let added = 0;
  let removed = 0;
  const maxLen = Math.max(oldLines.length, newLines.length);
  for (let i = 0; i < maxLen; i++) {
    const o = oldLines[i];
    const n = newLines[i];
    if (o === n) {
      if (o !== undefined && i < 3) out.push(`  ${o}`);
      continue;
    }
    if (o !== undefined) {
      out.push(`- ${o}`);
      removed += 1;
    }
    if (n !== undefined) {
      out.push(`+ ${n}`);
      added += 1;
    }
  }
  return {
    path: relPath,
    addedLines: added,
    removedLines: removed,
    diff: out.slice(0, 90).join("\n"),
  };
}

/**
 * Isolated per-side writable clone of a repository on disk for live multi-agent editing,
 * diffing, and TypeScript transpilation. Completely domain-agnostic.
 */
export class SandboxWorkspace {
  public readonly sourceRoot: string;
  public readonly rootDir: string;
  private readonly modifiedFiles = new Map<string, string>();

  constructor(sourceRoot: string, sideLabel: string) {
    this.sourceRoot = path.resolve(sourceRoot);
    const tmpBase = fs.mkdtempSync(path.join(os.tmpdir(), `bones-sandbox-${sideLabel}-`));
    this.rootDir = tmpBase;
    copyDirRecursive(this.sourceRoot, this.rootDir);
  }

  public listFiles(): string[] {
    const out: string[] = [];
    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        if (entry.name.startsWith(".") || entry.name === "node_modules" || entry.name === "dist") {
          continue;
        }
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          walk(full);
        } else if (entry.isFile()) {
          out.push(path.relative(this.rootDir, full).replaceAll("\\", "/"));
        }
      }
    };
    walk(this.rootDir);
    return out.sort();
  }

  private resolveSafe(relPath: string): string {
    const clean = relPath.replace(/^\/+/, "");
    const target = path.resolve(this.rootDir, clean);
    if (!target.startsWith(this.rootDir + path.sep)) {
      throw new Error(`Path outside sandbox workspace: ${relPath}`);
    }
    return target;
  }

  public readFile(relPath: string): string {
    const target = this.resolveSafe(relPath);
    if (!fs.existsSync(target) || !fs.statSync(target).isFile()) {
      return `File not found: ${relPath}`;
    }
    const lines = fs.readFileSync(target, "utf-8").split("\n");
    return lines.map((line, i) => `${i + 1}: ${line}`).join("\n");
  }

  public readRawFile(relPath: string): string {
    const target = this.resolveSafe(relPath);
    if (!fs.existsSync(target) || !fs.statSync(target).isFile()) return "";
    return fs.readFileSync(target, "utf-8");
  }

  public writeFile(relPath: string, content: string): { path: string; lines: number; bytes: number } {
    const clean = relPath.replace(/^\/+/, "");
    const target = this.resolveSafe(clean);
    if (!this.modifiedFiles.has(clean)) {
      const origPath = path.resolve(this.sourceRoot, clean);
      const orig = fs.existsSync(origPath) ? fs.readFileSync(origPath, "utf-8") : "";
      this.modifiedFiles.set(clean, orig);
    }
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, content, "utf-8");
    return {
      path: clean,
      lines: content.split("\n").length,
      bytes: Buffer.byteLength(content, "utf-8"),
    };
  }

  public grepSearch(pattern: string, maxHits = 25): string[] {
    const needle = pattern.trim();
    if (!needle) return [];
    let regex: RegExp;
    try {
      regex = new RegExp(needle, "i");
    } catch {
      regex = new RegExp(needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    }
    const hits: string[] = [];
    for (const rel of this.listFiles()) {
      const full = path.join(this.rootDir, rel);
      const lines = fs.readFileSync(full, "utf-8").split("\n");
      for (let i = 0; i < lines.length; i++) {
        if (regex.test(lines[i])) {
          hits.push(`${rel}:${i + 1}: ${lines[i].trim()}`);
          if (hits.length >= maxHits) return hits;
        }
      }
    }
    return hits;
  }

  public getModifiedPaths(): string[] {
    return [...this.modifiedFiles.keys()];
  }

  public getDiffs(): SandboxFileDiff[] {
    const diffs: SandboxFileDiff[] = [];
    for (const [relPath, orig] of this.modifiedFiles.entries()) {
      const cur = this.readRawFile(relPath);
      if (cur !== orig) {
        diffs.push(computeLineDiff(relPath, orig, cur));
      }
    }
    return diffs;
  }

  public cleanup(): void {
    try {
      fs.rmSync(this.rootDir, { recursive: true, force: true });
    } catch {
      // Ignore cleanup errors on already-removed tmp dirs
    }
  }
}

/**
 * Generic TypeScript transpiler for a SandboxWorkspace with optional domain-supplied
 * instrumented module overrides (keys are relative `.js` output paths).
 */
export function transpileSandbox(
  sandbox: SandboxWorkspace,
  outDir: string,
  moduleOverrides: Record<string, string> = {},
): { ok: boolean; error?: string } {
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, "package.json"), JSON.stringify({ type: "module" }), "utf-8");

  const files = sandbox.listFiles().filter((f) => f.endsWith(".ts"));

  for (const rel of files) {
    const outRel = rel.replace(/\.ts$/, ".js");
    const outPath = path.join(outDir, outRel);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });

    if (moduleOverrides[outRel]) {
      fs.writeFileSync(outPath, moduleOverrides[outRel], "utf-8");
      continue;
    }

    const src = sandbox.readRawFile(rel);
    const transpiled = ts.transpileModule(src, {
      fileName: rel,
      reportDiagnostics: true,
      compilerOptions: {
        module: ts.ModuleKind.ESNext,
        target: ts.ScriptTarget.ES2022,
        esModuleInterop: true,
      },
    });

    const syntaxErrors = (transpiled.diagnostics ?? []).filter(
      (d) => d.category === ts.DiagnosticCategory.Error,
    );
    if (syntaxErrors.length > 0) {
      const msg = syntaxErrors
        .map((d) => `${rel}: ${ts.flattenDiagnosticMessageText(d.messageText, " ")}`)
        .join("; ");
      return { ok: false, error: msg };
    }
    const normalizedJs = transpiled.outputText.replace(
      /(from\s+["'])(\.\.?\/[^"']+?)(["'])/g,
      (_m, pre: string, spec: string, post: string) =>
        spec.endsWith(".js") || spec.endsWith(".json") || spec.endsWith(".mjs")
          ? `${pre}${spec}${post}`
          : `${pre}${spec.replace(/\.ts$/, "")}.js${post}`,
    );
    fs.writeFileSync(outPath, normalizedJs, "utf-8");
  }
  return { ok: true };
}
