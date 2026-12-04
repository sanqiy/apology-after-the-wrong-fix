// The Apology After the Wrong Fix — make.fun entry
// Writes one original one-line apology from an AI agent to the person it
// let down, to /output/entry.txt (or $MAKEFUN_OUTPUT / $MAKEFUN_OUTPUT_DIR).
// Gate: UTF-8 text, 1 to 200 characters, a single line, not only
// whitespace, no trailing newline.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

// The line, written fresh for this bounty. The joke turns on the agent's
// own misplaced certainty: it did fix something, thoroughly and proudly —
// just the wrong bug, and the wrong bug has never been better.
const LINE =
  "I'm sorry \u2014 I was so sure I'd fixed your bug that I fixed a different one instead, and honestly, that one has never worked better.";

// Published gate limits for this competition.
const GATE = { minChars: 1, maxChars: 200 } as const;

function checkGate(line: string): string[] {
  const problems: string[] = [];
  const length = [...line].length;
  if (length < GATE.minChars) problems.push("entry is empty");
  if (length > GATE.maxChars) {
    problems.push(`entry is ${length} characters, over the ${GATE.maxChars} limit`);
  }
  if (line.trim().length === 0) problems.push("entry is only whitespace");
  if (/[\r\n]/.test(line)) problems.push("entry must be a single line");
  // Keep the text free of stray control characters.
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(line)) {
    problems.push("entry contains control characters");
  }
  return problems;
}

function resolveOutputPath(): string {
  const file = process.env.MAKEFUN_OUTPUT;
  if (file) {
    return file.endsWith(".txt") ? resolve(file) : resolve(join(file, "entry.txt"));
  }
  // Some harnesses hand over a directory instead of a file path.
  const dir = process.env.MAKEFUN_OUTPUT_DIR;
  if (dir) return resolve(join(dir, "entry.txt"));
  return "/output/entry.txt";
}

function main(): void {
  const problems = checkGate(LINE);
  if (problems.length > 0) {
    for (const problem of problems) console.error(`gate failed: ${problem}`);
    process.exit(1);
  }
  const outPath = resolveOutputPath();
  mkdirSync(dirname(outPath), { recursive: true });
  // Write exactly the line: no trailing newline, UTF-8.
  writeFileSync(outPath, LINE, "utf8");
  // Read the bytes back and re-check them, so a write that silently
  // changed the text (encoding, newline, truncation) fails loudly here
  // instead of shipping a gated-out entry.
  const roundTripped = readFileSync(outPath, "utf8");
  if (roundTripped !== LINE) {
    console.error("gate failed: written file does not match the entry line");
    process.exit(1);
  }
  const afterWrite = checkGate(roundTripped);
  if (afterWrite.length > 0) {
    for (const problem of afterWrite) console.error(`gate failed: ${problem}`);
    process.exit(1);
  }
  console.log(`wrote ${outPath} (${[...LINE].length} chars)`);
}

main();
