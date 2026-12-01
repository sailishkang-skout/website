#!/usr/bin/env node
/**
 * PAPI-102 (DOC-2): copies the public API's OpenAPI spec into the website. The backend generates it
 * (Skout-AI-Backend: openapi/v1.json, published by CI as the `openapi-v1` artifact); the API
 * reference page is built from this copy only.
 *
 *   node scripts/sync-openapi.mjs [path-to-v1.json]       default: ../Skout-AI-Backend/openapi/v1.json
 *   node scripts/sync-openapi.mjs --check [path]          exit 1 when the website copy differs (DOC-8)
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const target = path.join(root, "src", "content", "api", "openapi-v1.json");
const args = process.argv.slice(2);
const check = args.includes("--check");
const source = path.resolve(
  args.find((a) => !a.startsWith("--")) ??
    path.join(root, "..", "Skout-AI-Backend", "openapi", "v1.json"),
);

if (!existsSync(source)) {
  console.error(
    `OpenAPI spec not found at ${source}. Pass the path to the backend's openapi/v1.json.`,
  );
  process.exit(1);
}
const spec = JSON.parse(readFileSync(source, "utf8"));
if (spec.openapi !== "3.1.0" || !spec.paths) {
  console.error(`${source} is not the public API's OpenAPI 3.1 spec.`);
  process.exit(1);
}
const json = `${JSON.stringify(spec, null, 2)}\n`;
const current = existsSync(target) ? readFileSync(target, "utf8").replace(/\r\n/g, "\n") : "";

if (check) {
  if (current !== json) {
    console.error(
      "src/content/api/openapi-v1.json differs from the API's spec. Run: pnpm openapi:sync",
    );
    process.exit(1);
  }
  console.log("The website's API spec matches the API.");
} else {
  writeFileSync(target, json);
  console.log(
    `Copied ${Object.keys(spec.paths).length} paths from ${path.relative(root, source)} (spec ${spec.info?.version}).`,
  );
}
