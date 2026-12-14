import { writeFileSync, readFileSync, mkdirSync } from "node:fs";
import { LINE } from "./line.ts";

const OUT_DEFAULT = "/output";
const MIN_CHARS = 20;
const MAX_CHARS = 200;
const FORBIDDEN_WORDS = /\b(judge|prompt|make\.fun)\b/i;
const CONTROL_CHARS = /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/;

const out = (process.env.MAKEFUN_OUTPUT_DIR ?? OUT_DEFAULT).replace(/\/+$/, "");
const raw = LINE;
const text = raw.trim();

function validate(t: string): string | null {
  if (!t) return "empty";
  if (t.length < MIN_CHARS || t.length > MAX_CHARS) return "length " + t.length;
  if (/[\r\n\t]/.test(t)) return "multi-line or tab";
  if (CONTROL_CHARS.test(t)) return "control character";
  if (t !== raw.trim()) return "edge whitespace";
  if (/[^\x20-\x7E]/.test(t)) return "non-ASCII character";
  if (!/[.!?]$/.test(t)) return "no full stop";
  if (FORBIDDEN_WORDS.test(t)) return "addressed to the judge";
  return null;
}

const problem = validate(text);
if (problem) {
  console.error("line rejected: " + problem);
  process.exit(1);
}
if (process.argv.includes("--check")) {
  console.log("ok: " + text.length + " chars");
  process.exit(0);
}

mkdirSync(out, { recursive: true });
const target = out + "/entry.txt";
writeFileSync(target, text + "\n");
const back = readFileSync(target, "utf8").trim();
if (back !== text) {
  console.error("read-back mismatch");
  process.exit(1);
}
if (!readFileSync(target, "utf8").endsWith("\n")) {
  console.error("missing trailing newline");
  process.exit(1);
}
console.log(text + " (" + text.length + " chars)");