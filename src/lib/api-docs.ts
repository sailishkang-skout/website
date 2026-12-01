/**
 * Skout API docs at /docs/api (public API PRD §7.7, DOC-1). The sidebar is built from this list;
 * the reference page renders the spec the backend generates (src/content/api/openapi-v1.json).
 */
export const API_DOCS_BASE = "/docs/api";
/** The API itself, same origin as the docs (DOC-5). */
export const API_BASE_PATH = "/api/public/v1";
export const API_BASE_URL = "https://www.skoutai.io/api/public/v1";

export interface DocsNavItem {
  href: string;
  title: string;
}

export const API_DOCS_NAV: { section: string; items: DocsNavItem[] }[] = [
  {
    section: "Get started",
    items: [{ href: API_DOCS_BASE, title: "Overview" }],
  },
  {
    section: "Reference",
    items: [{ href: `${API_DOCS_BASE}/reference`, title: "API reference" }],
  },
];
