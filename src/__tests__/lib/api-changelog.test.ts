import { existsSync } from "node:fs";
import { join } from "node:path";
import spec from "@/content/api/openapi-v1.json";
import { API_CHANGELOG, apiStatusUrl } from "@/lib/api-changelog";
import { API_DOCS_BASE, API_DOCS_NAV } from "@/lib/api-docs";

/** PAPI-106 (DOC-9): changelog page and status link. */
describe("API changelog", () => {
  it("starts with the version in the spec", () => {
    expect(API_CHANGELOG[0]!.version).toBe(spec.info.version);
  });

  it("has unique versions, valid dates and at least one change each", () => {
    expect(new Set(API_CHANGELOG.map((e) => e.version)).size).toBe(API_CHANGELOG.length);
    for (const e of API_CHANGELOG) {
      if (e.date) expect(e.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(e.changes.length).toBeGreaterThan(0);
    }
  });

  it("is linked in the docs sidebar, and every sidebar link has a page", () => {
    const hrefs = API_DOCS_NAV.flatMap((s) => s.items.map((i) => i.href));
    expect(hrefs).toContain(`${API_DOCS_BASE}/changelog`);
    for (const href of hrefs) {
      expect(existsSync(join(process.cwd(), "src/app/(site)", href, "page.tsx"))).toBe(true);
    }
  });
});

describe("status link", () => {
  it("shows only for an https URL", () => {
    expect(apiStatusUrl("https://status.example.com")).toBe("https://status.example.com");
    for (const bad of ["", "http://status.example.com", "javascript:alert(1)"]) {
      expect(apiStatusUrl(bad)).toBeNull();
    }
  });
});
