import { DocsShell } from "@/components/docs/DocsShell";

/** /docs/api: the Skout API docs (PAPI-102). A sidebar of guides plus the generated reference. */
export default function ApiDocsLayout({ children }: { children: React.ReactNode }) {
  return <DocsShell>{children}</DocsShell>;
}
