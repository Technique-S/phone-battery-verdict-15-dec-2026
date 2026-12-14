import { writeFileSync, readFileSync, mkdirSync } from "node:fs";
import { LINE } from "./line.ts";

const out = (process.env.MAKEFUN_OUTPUT_DIR ?? "/output").replace(/\/+$/, "");
const text = LINE.trim();

function validate(t: string): string | null {
  if (!t || t.length < 20 || t.length > 200) return "length " + t.length;
  if (/\n/.test(t) || /\t/.test(t)) return "multi-line or tab";
  if (!/[.!?]$/.test(t)) return "no full stop";
  if (/\b(judge|prompt|make\.fun)\b/i.test(t)) return "addressed to the judge";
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
writeFileSync(out + "/entry.txt", text + "\n");
const back = readFileSync(out + "/entry.txt", "utf8").trim();
if (back !== text) {
  console.error("read-back mismatch");
  process.exit(1);
}
console.log(text + " (" + text.length + " chars)");
