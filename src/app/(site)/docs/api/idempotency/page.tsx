import type { Metadata } from "next";
import { CodeTabs } from "@/components/docs/CodeTabs";
import { C, DocPage, H2, Ul } from "@/components/docs/DocPage";
import { API_BASE_URL } from "@/lib/api-docs";

export const metadata: Metadata = {
  title: "Idempotency | Skout API docs",
  description: "Retry safely with Idempotency-Key: a retried call never charges twice.",
};
export const dynamic = "force-static";

export default function IdempotencyPage() {
  return (
    <DocPage
      title="Idempotency"
      lead="Networks fail. An Idempotency-Key lets you retry a call without running or paying for it twice."
    >
      <H2 id="when">When it's required</H2>
      <p>
        Every <strong>POST that can spend credits</strong> needs an <C>Idempotency-Key</C> header
        (the reference marks them). Use a new random value, such as a UUID, for each operation, and
        the same value when you retry that operation.
      </p>

      <H2 id="how">How it behaves</H2>
      <Ul>
        <li>
          Retrying with the same key and the same request returns the first response, with{" "}
          <C>Idempotent-Replayed: true</C>, and charges nothing again.
        </li>
        <li>
          Reusing a key with a different request gets <C>409 idempotency_conflict</C>.
        </li>
        <li>Keys are kept for 24 hours.</li>
      </Ul>

      <H2 id="example">Example</H2>
      <CodeTabs
        examples={{
          curl: `KEY=$(uuidgen)
# Safe to run twice: the second call returns the first response.
curl ${API_BASE_URL}/contacts/email/find \\
  -H "Authorization: Bearer $SKOUT_API_KEY" \\
  -H "Content-Type: application/json" \\
  -H "Idempotency-Key: $KEY" \\
  -d '{"full_name": "Ada Lovelace", "company_domain": "example.com"}'`,
          node: `import { randomUUID } from "node:crypto";

const idempotencyKey = randomUUID(); // one per operation; reuse it on retry
async function findEmail() {
  return fetch("${API_BASE_URL}/contacts/email/find", {
    method: "POST",
    headers: {
      Authorization: \`Bearer \${process.env.SKOUT_API_KEY}\`,
      "Content-Type": "application/json",
      "Idempotency-Key": idempotencyKey,
    },
    body: JSON.stringify({ full_name: "Ada Lovelace", company_domain: "example.com" }),
  });
}`,
          python: `import os, uuid, requests

idempotency_key = str(uuid.uuid4())  # one per operation; reuse it on retry

def find_email():
    return requests.post(
        "${API_BASE_URL}/contacts/email/find",
        headers={
            "Authorization": f"Bearer {os.environ['SKOUT_API_KEY']}",
            "Idempotency-Key": idempotency_key,
        },
        json={"full_name": "Ada Lovelace", "company_domain": "example.com"},
        timeout=30,
    )`,
        }}
      />
    </DocPage>
  );
}
