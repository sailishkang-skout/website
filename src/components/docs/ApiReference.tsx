"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import "@scalar/api-reference-react/style.css";
import "./docs.css";
import { API_BASE_PATH } from "@/lib/api-docs";
import { guardFetch, scrubStoredKeys, tryItFetch } from "@/lib/api-docs-try-it";

/**
 * The Skout API reference, rendered by Scalar from the spec embedded at build time (PAPI-102, D9).
 * Nothing is loaded from third parties: no CDN fonts, no telemetry, no Scalar proxy.
 *
 * "Try it" (PAPI-103, D10) works with test keys only and only against this site's /api/public/v1:
 * a fetch guard refuses anything else before it is sent, Scalar shows why, and no key
 * is ever kept in localStorage or sessionStorage.
 */
const ApiReferenceReact = dynamic(
  () => import("@scalar/api-reference-react").then((m) => m.ApiReferenceReact),
  {
    ssr: false,
    loading: () => <p className="text-sm text-muted-foreground">Loading the API reference…</p>,
  },
);

const scrub = () => scrubStoredKeys([window.localStorage, window.sessionStorage]);

/**
 * Keeps Scalar's theme class on <body> equal to the site's theme (a `dark` class on <html>). Scalar reads
 * its own dark mode setting only once, so it would stay in the old theme when the visitor switches.
 */
function useSiteTheme() {
  useEffect(() => {
    const { documentElement: html, body } = document;
    const sync = () => {
      const dark = html.classList.contains("dark");
      // Only when they differ: this observer also sees its own change.
      if (body.classList.contains("dark-mode") !== dark) body.classList.toggle("dark-mode", dark);
      if (body.classList.contains("light-mode") === dark)
        body.classList.toggle("light-mode", !dark);
    };
    sync();
    const observer = new MutationObserver(sync);
    for (const el of [html, body]) {
      observer.observe(el, { attributes: true, attributeFilter: ["class"] });
    }
    return () => {
      observer.disconnect();
      body.classList.remove("dark-mode", "light-mode");
    };
  }, []);
}

export function ApiReference({ spec }: { spec: Record<string, unknown> }) {
  useSiteTheme();
  const [origin, setOrigin] = useState<string | null>(null);

  useEffect(() => {
    const here = window.location.origin;
    setOrigin(here);
    const restoreFetch = guardFetch(window, here);
    scrub();
    window.addEventListener("pagehide", scrub);
    return () => {
      window.removeEventListener("pagehide", scrub);
      scrub();
      restoreFetch();
    };
  }, []);

  // Memoised, so a re-render doesn't hand Scalar a new configuration and reset the form.
  const configuration = useMemo(
    () => ({
      content: {
        ...spec,
        servers: [{ url: `${origin}${API_BASE_PATH}`, description: "This site (test keys only)" }],
      },
      // Scalar's AI agent and MCP links are third-party services; the docs use neither.
      agent: { disabled: true },
      mcp: { disabled: true },
      telemetry: false,
      withDefaultFonts: false,
      persistAuth: false,
      hideClientButton: true,
      hideTestRequestButton: false,
      hideDownloadButton: false,
      showDeveloperTools: "never" as const,
      hideDarkModeToggle: true,
      authentication: { preferredSecurityScheme: "apiKey" },
      // Not onBeforeRequest: Scalar leaves an error thrown there uncaught. It shows a rejected fetch's
      // reason in the response panel.
      customFetch: tryItFetch(origin ?? "", scrub),
    }),
    [spec, origin],
  );

  if (!origin) return <p className="text-sm text-muted-foreground">Loading the API reference…</p>;

  return (
    <div data-testid="api-reference" className="docs-api-reference">
      <p className="mb-4 rounded-lg border border-border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
        &ldquo;Try it&rdquo; works with <strong>test keys</strong> (
        <code className="font-mono">sk_test_…</code>) only. They return sample data and never spend
        credits. Your key stays in this tab and is never saved.
      </p>
      <ApiReferenceReact configuration={configuration} />
    </div>
  );
}
