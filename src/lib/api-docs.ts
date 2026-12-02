/**
 * Skout API docs at /docs/api (public API PRD §7.7, DOC-1). The sidebar is built from this list;
 * the reference page renders the spec the backend generates (src/content/api/openapi-v1.json).
 */
export const API_DOCS_BASE = "/docs/api";
/** The API itself, same origin as the docs (DOC-5). */
export const API_BASE_PATH = "/api/public/v1";
export const API_BASE_URL = "https://www.skoutai.io/api/public/v1";

/**
 * DOC-7: the key used in every example. Obviously fake, and the API's key parser rejects it (the part
 * after sk_test_ must be 12 hex characters, and "x" isn't hex), so a copied example never works by
 * accident. A test checks this.
 */
export const PLACEHOLDER_TEST_KEY = "sk_test_xxxxxxxxxxxx_your_test_key";

export interface DocsNavItem {
  href: string;
  title: string;
}

const page = (slug: string, title: string): DocsNavItem => ({
  href: `${API_DOCS_BASE}/${slug}`,
  title,
});

export const API_DOCS_NAV: { section: string; items: DocsNavItem[] }[] = [
  {
    section: "Get started",
    items: [
      { href: API_DOCS_BASE, title: "Overview" },
      page("quickstart", "Quickstart"),
      page("enabling-the-api", "Enabling the API add-on"),
    ],
  },
  {
    section: "Concepts",
    items: [
      page("authentication", "Authentication and key security"),
      page("credits-and-pricing", "Credits and pricing"),
      page("rate-limits", "Rate limits and quotas"),
      page("errors", "Errors"),
      page("idempotency", "Idempotency"),
      page("pagination", "Pagination"),
      page("webhooks", "Webhooks"),
      page("versioning", "Versioning"),
      page("changelog", "Changelog"),
    ],
  },
  {
    section: "Reference",
    items: [{ href: `${API_DOCS_BASE}/reference`, title: "API reference" }],
  },
];
