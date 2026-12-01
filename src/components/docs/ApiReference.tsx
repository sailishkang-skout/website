"use client";

import dynamic from "next/dynamic";
import "@scalar/api-reference-react/style.css";

/**
 * The Skout API reference, rendered by Scalar from the spec embedded at build time (PAPI-102, D9).
 * Scalar runs in the browser only. Nothing is loaded from third parties: no CDN fonts, no telemetry,
 * no Scalar proxy. "Try it" stays off until PAPI-103 adds the test-key-only guard.
 */
const ApiReferenceReact = dynamic(
  () => import("@scalar/api-reference-react").then((m) => m.ApiReferenceReact),
  {
    ssr: false,
    loading: () => <p className="text-sm text-muted-foreground">Loading the API reference…</p>,
  },
);

export function ApiReference({ spec }: { spec: Record<string, unknown> }) {
  return (
    <div data-testid="api-reference">
      <ApiReferenceReact
        configuration={{
          content: spec,
          telemetry: false,
          withDefaultFonts: false,
          persistAuth: false,
          hideClientButton: true,
          hideTestRequestButton: true,
          hideDownloadButton: false,
          showDeveloperTools: "never",
          hideDarkModeToggle: true,
        }}
      />
    </div>
  );
}
