import type { Metadata } from "next";
import Link from "next/link";
import { CodeTabs } from "@/components/docs/CodeTabs";
import { C, DocPage, H2, Note, Ul } from "@/components/docs/DocPage";
import { API_BASE_URL, API_DOCS_BASE, PLACEHOLDER_TEST_KEY } from "@/lib/api-docs";

export const metadata: Metadata = {
  title: "Quickstart | Skout API docs",
  description: "Make your first Skout API call in five minutes.",
};
export const dynamic = "force-static";

const K = PLACEHOLDER_TEST_KEY;

export default function QuickstartPage() {
  return (
    <DocPage
      title="Quickstart"
      lead="Your first call in about five minutes, with a test key that returns sample data and never spends credits."
    >
      <H2 id="get-access">1. Get API access</H2>
      <p>
        Ask for the API add-on in <strong>Settings → Developers</strong>. A workspace admin approves
        it, then Skout switches it on. See{" "}
        <Link href={`${API_DOCS_BASE}/enabling-the-api`} className="text-accent underline">
          Enabling the API add-on
        </Link>
        .
      </p>

      <H2 id="create-key">2. Create a test key</H2>
      <p>
        In Settings → Developers, click <strong>Create key</strong>, choose <strong>Test</strong>{" "}
        and the scopes you need (for this guide: <C>usage:read</C> and <C>search:read</C>). Copy the
        key straight away: it is shown once.
      </p>
      <Note>
        Keep keys on your server, in an environment variable such as <C>SKOUT_API_KEY</C>. Never put
        a key in a browser, a mobile app or a repository.
      </Note>

      <H2 id="first-call">3. Check your balance</H2>
      <p>
        <C>GET /usage</C> is free and shows your balance, quotas and prices.
      </p>
      <CodeTabs
        examples={{
          curl: `export SKOUT_API_KEY="${K}"

curl ${API_BASE_URL}/usage \\
  -H "Authorization: Bearer $SKOUT_API_KEY"`,
          node: `const res = await fetch("${API_BASE_URL}/usage", {
  headers: { Authorization: \`Bearer \${process.env.SKOUT_API_KEY}\` },
});
console.log(await res.json());`,
          python: `import os, requests

res = requests.get(
    "${API_BASE_URL}/usage",
    headers={"Authorization": f"Bearer {os.environ['SKOUT_API_KEY']}"},
    timeout=30,
)
print(res.json())`,
        }}
      />

      <H2 id="search">4. Search for people</H2>
      <CodeTabs
        examples={{
          curl: `curl ${API_BASE_URL}/people/search \\
  -H "Authorization: Bearer $SKOUT_API_KEY" \\
  -H "Content-Type: application/json" \\
  -H "Idempotency-Key: $(uuidgen)" \\
  -d '{"job_title": "Head of Sales", "country": "India", "limit": 5}'`,
          node: `import { randomUUID } from "node:crypto";

const res = await fetch("${API_BASE_URL}/people/search", {
  method: "POST",
  headers: {
    Authorization: \`Bearer \${process.env.SKOUT_API_KEY}\`,
    "Content-Type": "application/json",
    "Idempotency-Key": randomUUID(),
  },
  body: JSON.stringify({ job_title: "Head of Sales", country: "India", limit: 5 }),
});
const { data } = await res.json();
console.log(res.headers.get("x-credits-charged"), data.people);`,
          python: `import os, uuid, requests

res = requests.post(
    "${API_BASE_URL}/people/search",
    headers={
        "Authorization": f"Bearer {os.environ['SKOUT_API_KEY']}",
        "Idempotency-Key": str(uuid.uuid4()),
    },
    json={"job_title": "Head of Sales", "country": "India", "limit": 5},
    timeout=30,
)
print(res.headers.get("x-credits-charged"), res.json()["data"]["people"])`,
        }}
      />
      <p>
        With a test key you get sample people and <C>X-Credits-Charged: 0</C>. Every response is
        JSON with your result under <C>data</C>; errors come under <C>error</C> with a <C>code</C>{" "}
        you can look up on the{" "}
        <Link href={`${API_DOCS_BASE}/errors`} className="text-accent underline">
          Errors
        </Link>{" "}
        page.
      </p>

      <H2 id="go-live">5. Go live</H2>
      <Ul>
        <li>
          Create a <strong>live</strong> key (you&apos;ll be asked for your password). Live keys
          return real data and spend Data Credits.
        </li>
        <li>
          Live keys are never sent: your code signs each request with the key instead.{" "}
          <Link href={`${API_DOCS_BASE}/authentication#signing`} className="text-accent underline">
            Signing requests
          </Link>{" "}
          has the code for Node.js and Python. The examples on this page use <C>Bearer</C>, which
          only test keys accept.
        </li>
        <li>
          Give it only the scopes it needs, list the IP addresses of the servers that call the API
          (required), and set daily or monthly credit caps.
        </li>
        <li>Rotate it before it expires: every key lasts at most 90 days.</li>
      </Ul>
      <p>
        Next: the{" "}
        <Link href={`${API_DOCS_BASE}/reference`} className="text-accent underline">
          API reference
        </Link>{" "}
        for every endpoint, or{" "}
        <Link href={`${API_DOCS_BASE}/credits-and-pricing`} className="text-accent underline">
          Credits and pricing
        </Link>
        .
      </p>
    </DocPage>
  );
}
