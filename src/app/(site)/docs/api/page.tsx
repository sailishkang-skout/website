import type { Metadata } from "next";
import Link from "next/link";
import spec from "@/content/api/openapi-v1.json";
import { API_BASE_URL, API_DOCS_BASE } from "@/lib/api-docs";

export const metadata: Metadata = {
  title: "Skout API | Docs",
  description:
    "Use Skout's people and company data from your own systems: search, lookups, email and phone find, verification and scoring.",
};

export const dynamic = "force-static";

/** /docs/api: overview of the Skout API (PAPI-102; the guide pages come with PAPI-104). */
export default function ApiDocsOverviewPage() {
  const operations = Object.values(spec.paths).reduce((n, ops) => n + Object.keys(ops).length, 0);
  return (
    <article className="max-w-3xl space-y-5 text-sm leading-relaxed sm:text-base">
      <h1 className="font-display text-3xl font-bold tracking-tight text-foreground">Skout API</h1>
      <p className="text-muted-foreground">{spec.info.description}</p>
      <ul className="list-disc space-y-2 pl-5 text-muted-foreground">
        <li>
          Base URL:{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
            {API_BASE_URL}
          </code>
        </li>
        <li>
          Authentication:{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
            Authorization: Bearer sk_live_…
          </code>{" "}
          or{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
            sk_test_…
          </code>
          . Test keys return sample data and never spend credits.
        </li>
        <li>Every response is JSON. Errors have a stable code and a link to its explanation.</li>
      </ul>
      <p className="text-muted-foreground">
        The{" "}
        <Link
          href={`${API_DOCS_BASE}/reference`}
          className="font-medium text-accent underline underline-offset-2"
        >
          API reference
        </Link>{" "}
        lists all {operations} operations, with the scope each one needs and what it costs by
        default. Your workspace&apos;s own prices are in Settings → Developers and{" "}
        <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
          GET /usage
        </code>
        .
      </p>
    </article>
  );
}
