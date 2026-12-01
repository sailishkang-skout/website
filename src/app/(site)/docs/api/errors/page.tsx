import type { Metadata } from "next";
import { CodeBlock } from "@/components/docs/CodeTabs";
import { C, DocPage, H2 } from "@/components/docs/DocPage";
import spec from "@/content/api/openapi-v1.json";
import { ERROR_DOCS } from "@/lib/api-error-docs";

export const metadata: Metadata = {
  title: "Errors | Skout API docs",
  description: "Every Skout API error code: what it means and what to do.",
};
export const dynamic = "force-static";

/** Each code has its own anchor; it is the error's doc_url (…/docs/api/errors#<code>). */
export default function ErrorsPage() {
  const codes = (
    spec as unknown as { "x-error-codes": Record<string, { status: number; type: string }> }
  )["x-error-codes"];
  return (
    <DocPage
      title="Errors"
      lead="Every error has the same shape and a stable code. Branch on the code, not the message: messages can change."
    >
      <CodeBlock>{`{
  "error": {
    "type": "billing_error",
    "code": "insufficient_credits",
    "message": "This call needs up to 10 credits; your workspace has 3 available.",
    "request_id": "req_0f8fad5bd9cb469fa16570867728950e",
    "doc_url": "https://www.skoutai.io/docs/api/errors#insufficient_credits"
  }
}`}</CodeBlock>
      <p>
        Quote <C>request_id</C> (also in the <C>X-Request-Id</C> header) when you contact support. A
        failed call never spends credits.
      </p>

      {Object.entries(codes).map(([code, def]) => (
        <section key={code}>
          <H2 id={code}>{code}</H2>
          <p>
            <C>{def.status}</C> · <C>{def.type}</C>
          </p>
          <p className="mt-1">{ERROR_DOCS[code]?.meaning}</p>
          <p className="mt-1">
            <strong className="text-foreground">What to do:</strong> {ERROR_DOCS[code]?.fix}
          </p>
        </section>
      ))}
    </DocPage>
  );
}
