import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { PLACEHOLDER_TEST_KEY } from "@/lib/api-docs";
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { docsContentSecurityPolicy } = require("../../../docs-security-headers") as {
  docsContentSecurityPolicy: (isDev?: boolean) => string;
};
// eslint-disable-next-line @typescript-eslint/no-require-imports
const nextConfig = require("../../../next.config") as {
  headers: () => Promise<{ source: string; headers: { key: string; value: string }[] }[]>;
};

/** PAPI-105 (DOC-6, DOC-7): docs security headers and placeholder keys. */

/** The API's key format (Skout-AI-Backend KEY_RE): 12 hex chars, then a 43-char secret. */
const API_KEY_FORMAT = /^sk_(live|test)_([0-9a-f]{12})_([A-Za-z0-9_-]{43})$/;

const directive = (policy: string, name: string) =>
  policy
    .split(";")
    .map((d) => d.trim())
    .find((d) => d.startsWith(`${name} `))
    ?.split(/\s+/)
    .slice(1) ?? [];

describe("docs Content-Security-Policy", () => {
  it("is sent on /docs/* with HSTS and nosniff", async () => {
    const rules = await nextConfig.headers();
    const docs = rules.find((r) => r.source === "/docs/:path*");
    expect(docs).toBeTruthy();
    const names = docs!.headers.map((h) => h.key);
    expect(names).toEqual(
      expect.arrayContaining([
        "Content-Security-Policy",
        "Strict-Transport-Security",
        "X-Content-Type-Options",
      ]),
    );
  });

  it("leaves the microphone to the site's chat and doesn't ask for HSTS preload", async () => {
    const rules = await nextConfig.headers();
    const docs = rules.find((r) => r.source === "/docs/:path*")!;
    const value = (key: string) => docs.headers.find((h) => h.key === key)?.value ?? "";
    expect(value("Permissions-Policy")).toContain("microphone=(self)");
    expect(value("Permissions-Policy")).toContain("camera=()");
    expect(value("Strict-Transport-Security")).not.toContain("preload");
  });

  it("allows scripts and requests only from this site in production", () => {
    const policy = docsContentSecurityPolicy(false);
    const scripts = directive(policy, "script-src");
    expect(scripts.filter((s) => /^https?:|\*/.test(s))).toEqual([]); // no third-party script host
    expect(scripts).not.toContain("'unsafe-eval'");
    expect(directive(policy, "connect-src")).toEqual(["'self'"]); // Try it can only reach this site
    expect(directive(policy, "frame-ancestors")).toEqual(["'none'"]);
    expect(directive(policy, "object-src")).toEqual(["'none'"]);
    expect(policy).toContain("upgrade-insecure-requests");
  });
});

describe("example keys in the docs (DOC-7)", () => {
  const files: string[] = [];
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const p = join(dir, name);
      if (statSync(p).isDirectory()) walk(p);
      else if (/\.(tsx?|json)$/.test(name)) files.push(p);
    }
  };
  walk(join(process.cwd(), "src/app/(site)/docs"));
  walk(join(process.cwd(), "src/components/docs"));
  files.push(join(process.cwd(), "src/content/api/openapi-v1.json"));

  it("the placeholder never matches the API's key format, so a copied example is rejected", () => {
    expect(API_KEY_FORMAT.test(PLACEHOLDER_TEST_KEY)).toBe(false);
    expect(API_KEY_FORMAT.test(PLACEHOLDER_TEST_KEY.replace("sk_test_", "sk_live_"))).toBe(false);
  });

  it("every key in the docs is the placeholder, never a real-looking key", () => {
    const found = files.flatMap((f) =>
      [...readFileSync(f, "utf8").matchAll(/sk_(?:live|test|cops)_[A-Za-z0-9_-]{6,}/g)].map(
        (m) => m[0],
      ),
    );
    expect(found.filter((k) => k !== PLACEHOLDER_TEST_KEY && API_KEY_FORMAT.test(k))).toEqual([]);
  });
});
