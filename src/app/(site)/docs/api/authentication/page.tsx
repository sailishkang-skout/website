import type { Metadata } from "next";
import { CodeBlock } from "@/components/docs/CodeTabs";
import { C, DocPage, H2, Note, Table, Ul } from "@/components/docs/DocPage";
import { PLACEHOLDER_TEST_KEY } from "@/lib/api-docs";
import spec from "@/content/api/openapi-v1.json";

export const metadata: Metadata = {
  title: "Authentication and key security | Skout API docs",
  description:
    "API keys, scopes, 90-day rotation, IP allowlists, caps, and what to do if a key leaks.",
};
export const dynamic = "force-static";

const SCOPE_TEXT: Record<string, string> = {
  "search:read": "People search",
  "people:read": "Person lookup and match",
  "companies:read": "Company lookup and match",
  "contacts:reveal": "Email and phone find",
  "email:verify": "Email verification",
  "jobs:read": "Company jobs (async job status works with any key)",
  "scores:write": "Lead scoring",
  "usage:read": "Usage and balance",
  "webhooks:manage": "Webhooks",
};

export default function AuthenticationPage() {
  const scopes = (spec as unknown as { "x-scopes": string[] })["x-scopes"];
  return (
    <DocPage
      title="Authentication and key security"
      lead="Every request carries an API key. Keys unlock paid data, so treat them like passwords."
    >
      <H2 id="header">Sending your key</H2>
      <CodeBlock>{`Authorization: Bearer ${PLACEHOLDER_TEST_KEY}`}</CodeBlock>
      <Ul>
        <li>
          <C>sk_live_…</C> keys return real data and spend credits. <C>sk_test_…</C> keys return
          sample data and are free.
        </li>
        <li>
          Only HTTPS is accepted. A request over plain HTTP gets an error, not a redirect: if you
          ever sent a key over HTTP, revoke it.
        </li>
        <li>
          The API sends no CORS headers, so it can&apos;t be called from a browser. Call it from
          your server.
        </li>
      </Ul>

      <H2 id="scopes">Scopes</H2>
      <p>
        A key can only call endpoints its scopes allow; anything else gets <C>403 scope_missing</C>.
        Give each key the fewest scopes it needs.
      </p>
      <Table
        head={["Scope", "Allows"]}
        rows={scopes.map((s) => [<C key={s}>{s}</C>, SCOPE_TEXT[s] ?? s])}
      />

      <H2 id="rotation">Expiry and rotation</H2>
      <Ul>
        <li>
          Every key expires within 90 days, and there&apos;s no &ldquo;never expires&rdquo; option.
        </li>
        <li>Owners get an email 14 days and 3 days before a key expires.</li>
        <li>
          <strong>Rotate</strong> in Settings → Developers to get a new key with the same settings.
          Choose how long the old one keeps working while you switch: straight away, 24 hours or 7
          days.
        </li>
        <li>
          Creating or rotating a live key asks for your password, and every owner is emailed about
          it.
        </li>
      </Ul>

      <H2 id="limits">Limit what a key can do</H2>
      <Ul>
        <li>
          <strong>IP allowlist</strong>: only these addresses or CIDR ranges can use the key (
          <C>403 ip_not_allowed</C> otherwise).
        </li>
        <li>
          <strong>Daily and monthly credit caps</strong> per key, plus a monthly cap for the whole
          workspace (<C>429 cap_reached</C>).
        </li>
      </Ul>

      <H2 id="leaked">If a key leaks</H2>
      <Ul>
        <li>Revoke it in Settings → Developers. It stops working within seconds.</li>
        <li>
          Create a new key and tell us at Info@skoutai.io. Charges made before you revoked it remain
          payable.
        </li>
        <li>A key also stops working if the person who created it leaves the workspace.</li>
      </Ul>
      <Note>
        The keys in these docs, like <C>{PLACEHOLDER_TEST_KEY}</C>, are placeholders the API always
        rejects. Replace them with your own.
      </Note>
    </DocPage>
  );
}
