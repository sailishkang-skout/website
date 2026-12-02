import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import spec from "@/content/api/openapi-v1.json";
import { API_DOCS_BASE, API_DOCS_NAV } from "@/lib/api-docs";
import { ERROR_DOCS } from "@/lib/api-error-docs";

/** PAPI-104 (DOC-3): the docs guide pages. */
const DOCS_DIR = join(process.cwd(), "src/app/(site)/docs/api");

describe("API docs pages", () => {
  it("has a page for every sidebar entry", () => {
    for (const item of API_DOCS_NAV.flatMap((s) => s.items)) {
      const rel = item.href === API_DOCS_BASE ? "" : item.href.slice(API_DOCS_BASE.length + 1);
      expect(existsSync(join(DOCS_DIR, rel, "page.tsx"))).toBe(true);
    }
  });

  it("covers every DOC-3 guide", () => {
    const titles = API_DOCS_NAV.flatMap((s) => s.items.map((i) => i.title));
    for (const t of [
      "Overview",
      "Quickstart",
      "Enabling the API add-on",
      "Authentication and key security",
      "Credits and pricing",
      "Rate limits and quotas",
      "Errors",
      "Idempotency",
      "Pagination",
      "Webhooks",
      "Versioning",
      "Changelog",
      "API reference",
    ]) {
      expect(titles).toContain(t);
    }
  });

  it("explains every error code the API can return, so each doc_url anchor exists", () => {
    const codes = Object.keys(
      (spec as unknown as { "x-error-codes": Record<string, unknown> })["x-error-codes"],
    );
    expect(codes.length).toBeGreaterThan(10);
    expect(codes.filter((c) => !ERROR_DOCS[c])).toEqual([]);
    expect(Object.keys(ERROR_DOCS).filter((c) => !codes.includes(c))).toEqual([]);
  });

  it("gives curl, Node and Python examples on the pages with calls", () => {
    for (const page of ["quickstart", "idempotency", "webhooks"]) {
      const src = readFileSync(join(DOCS_DIR, page, "page.tsx"), "utf8");
      expect(src).toMatch(/curl:/);
      expect(src).toMatch(/node:/);
      expect(src).toMatch(/python:/);
    }
  });
});
