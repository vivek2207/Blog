import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../src", import.meta.url));
const banned = [
  [/fetch\s*\(/, "network fetch"],
  [/XMLHttpRequest/, "XMLHttpRequest"],
  [/WebSocket/, "WebSocket"],
  [/sendBeacon/, "sendBeacon"],
  [/navigator\.mediaDevices/, "microphone or camera capture"],
  [/dangerouslySetInnerHTML/, "unsanitized HTML"],
  [/openai/i, "cloud model SDK"],
  [/posthog/i, "phone-home analytics"],
  [/sentry/i, "remote error reporting"],
];

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return walk(path);
    return [path];
  });
}

const failures = [];
for (const file of walk(root)) {
  if (!/\.(ts|tsx|css)$/.test(file) || file.endsWith(".test.ts") || file.endsWith(".test.tsx")) continue;
  const source = readFileSync(file, "utf8");
  for (const [pattern, label] of banned) {
    if (pattern.test(source)) failures.push(`${file}: ${label}`);
  }
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log("boundary lint passed");
