import type { Metadata } from "next";
import Link from "next/link";
import { DocPage, H2, Ul } from "@/components/docs/DocPage";
import { API_CHANGELOG, apiStatusUrl } from "@/lib/api-changelog";
import { API_DOCS_BASE } from "@/lib/api-docs";

export const metadata: Metadata = {
  title: "Changelog | Skout API docs",
  description: "Every change to the Skout API, newest first.",
};
export const dynamic = "force-static";

const LABEL = { added: "Added", changed: "Changed", deprecated: "Deprecated", fixed: "Fixed" };

export default function ChangelogPage() {
  const status = apiStatusUrl();
  return (
    <DocPage title="Changelog" lead="Every change to the Skout API, newest first.">
      <p>
        See{" "}
        <Link href={`${API_DOCS_BASE}/versioning`} className="text-accent hover:underline">
          Versioning
        </Link>{" "}
        for what counts as a breaking change.
        {status && (
          <>
            {" "}
            For outages, see the{" "}
            <a
              href={status}
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent hover:underline"
            >
              status page
            </a>
            .
          </>
        )}
      </p>
      {API_CHANGELOG.map((entry) => (
        <section key={entry.version} className="space-y-3">
          <H2 id={`v${entry.version}`}>
            {entry.version}: {entry.title}
          </H2>
          {entry.date && <time dateTime={entry.date}>{entry.date}</time>}
          <Ul>
            {entry.changes.map((c) => (
              <li key={c.text}>
                <strong>{LABEL[c.type]}:</strong> {c.text}
              </li>
            ))}
          </Ul>
        </section>
      ))}
    </DocPage>
  );
}
