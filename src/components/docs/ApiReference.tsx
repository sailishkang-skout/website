"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import "@scalar/api-reference-react/style.css";
import { API_BASE_PATH } from "@/lib/api-docs";
import { guardFetch, scrubStoredKeys, tryItBlockReason } from "@/lib/api-docs-try-it";

/**
 * The Skout API reference, rendered by Scalar from the spec embedded at build time (PAPI-102, D9).
 * Nothing is loaded from third parties: no CDN fonts, no telemetry, no Scalar proxy.
 *
 * "Try it" (PAPI-103, D10) works with test keys only and only against this site's /api/public/v1:
 * a fetch guard refuses anything else before it is sent, Scalar's onBeforeRequest shows why, and no key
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

export function ApiReference({ spec }: { spec: Record<string, unknown> }) {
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

  if (!origin) return <p className="text-sm text-muted-foreground">Loading the API reference…</p>;

  return (
    <div data-testid="api-reference">
      <p className="mb-4 rounded-lg border border-border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
        &ldquo;Try it&rdquo; works with <strong>test keys</strong> (
        <code className="font-mono">sk_test_…</code>) only. They return sample data and never spend
        credits. Your key stays in this tab and is never saved.
      </p>
      <ApiReferenceReact
        configuration={{
          content: {
            ...spec,
            servers: [
              { url: `${origin}${API_BASE_PATH}`, description: "This site (test keys only)" },
            ],
          },
          telemetry: false,
          withDefaultFonts: false,
          persistAuth: false,
          hideClientButton: true,
          hideTestRequestButton: false,
          hideDownloadButton: false,
          showDeveloperTools: "never",
          hideDarkModeToggle: true,
          authentication: { preferredSecurityScheme: "apiKey" },
          onBeforeRequest: ({ request }) => {
            scrub();
            const reason = tryItBlockReason(request.url, request.headers, origin);
            if (reason) throw new Error(reason);
          },
        }}
      />
    </div>
  );
}
