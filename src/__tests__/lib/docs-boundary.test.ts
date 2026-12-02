import { crossesDocsBoundary } from "@/lib/docs-boundary";

/** PAPI-105: links across the docs boundary load in full, so the right CSP applies. */
describe("crossesDocsBoundary", () => {
  const site = "https://www.skoutai.io";
  it.each([
    ["/docs/api", "/contact", true],
    ["/pricing", "/docs/api", true],
    ["/docs/api", "/docs/api/reference", false],
    ["/docs/api/reference", "#tag/people", false],
    ["/pricing", "/contact", false],
    ["/pricing", "/docsearch", false],
    ["/docs/api", "https://example.com/", false],
    ["/docs/api", "mailto:a@example.com", false],
  ])("%s -> %s is %s", (from, to, expected) => {
    expect(crossesDocsBoundary(site + from, to)).toBe(expected);
  });
});
