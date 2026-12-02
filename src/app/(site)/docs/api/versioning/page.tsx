import type { Metadata } from "next";
import Link from "next/link";
import { C, DocPage, H2, Ul } from "@/components/docs/DocPage";
import { API_DOCS_BASE } from "@/lib/api-docs";
import spec from "@/content/api/openapi-v1.json";

export const metadata: Metadata = {
  title: "Versioning | Skout API docs",
  description:
    "How the Skout API is versioned, what counts as a breaking change, and how versions are retired.",
};
export const dynamic = "force-static";

export default function VersioningPage() {
  return (
    <DocPage
      title="Versioning"
      lead="The version is in the path. Within a version we only add, never break."
    >
      <H2 id="versions">Versions</H2>
      <Ul>
        <li>
          The current version is <C>v1</C>: <C>https://www.skoutai.io/api/public/v1</C>. Spec
          version {spec.info.version}.
        </li>
        <li>
          <strong>Not breaking</strong> (no new version): new endpoints, new optional fields in
          requests, new fields in responses, new error codes and new webhook events. Build clients
          that ignore fields they don&apos;t know.
        </li>
        <li>
          <strong>Breaking</strong> (new version, e.g. <C>/v2</C>): removing or renaming a field,
          changing a type, or making an optional field required.
        </li>
      </Ul>

      <H2 id="retiring">Retiring a version</H2>
      <p>
        A version is supported for at least 12 months after we announce its retirement. Until then,
        its responses carry <C>Deprecation</C> and <C>Sunset</C> headers with the date.
      </p>

      <H2 id="changelog">Changelog</H2>
      <p>
        Changes are listed on the{" "}
        <Link href={`${API_DOCS_BASE}/changelog`} className="text-accent hover:underline">
          API changelog
        </Link>
        , newest first.
      </p>
    </DocPage>
  );
}
