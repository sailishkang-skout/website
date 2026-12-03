import type { Metadata } from "next";
import { CodeBlock, CodeTabs } from "@/components/docs/CodeTabs";
import { C, DocPage, H2, Note, Table, Ul } from "@/components/docs/DocPage";
import { API_BASE_URL, PLACEHOLDER_TEST_KEY } from "@/lib/api-docs";
import spec from "@/content/api/openapi-v1.json";

export const metadata: Metadata = {
  title: "Authentication and key security | Skout API docs",
  description:
    "API keys, signed requests for live keys, scopes, 90-day rotation, IP allowlists, caps, and what to do if a key leaks.",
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

const BASE_PATH = new URL(API_BASE_URL).pathname;

const SIGN_NODE = `import { createHash, createHmac, randomBytes } from "node:crypto";

const key = process.env.SKOUT_API_KEY; // sk_live_<prefix>_<secret>, never sent
const keyId = key.split("_").slice(0, 3).join("_"); // sk_live_<prefix>

async function skout(method, path, body) {
  const payload = body === undefined ? "" : JSON.stringify(body);
  const ts = Math.floor(Date.now() / 1000);
  const nonce = randomBytes(16).toString("base64url");
  const bodyHash = createHash("sha256").update(payload).digest("hex");
  const toSign = ["SKOUT-HMAC-SHA256", method, "${BASE_PATH}" + path, ts, nonce, bodyHash].join("\\n");
  const sig = createHmac("sha256", key).update(toSign).digest("hex");
  const res = await fetch("${API_BASE_URL}" + path, {
    method,
    headers: {
      Authorization: \`Skout-HMAC-SHA256 key=\${keyId}, ts=\${ts}, nonce=\${nonce}, sig=\${sig}\`,
      "X-Skout-Content-SHA256": bodyHash,
      ...(payload ? { "Content-Type": "application/json" } : {}),
    },
    body: payload || undefined,
  });
  return res.json();
}

console.log(await skout("GET", "/usage"));`;

const SIGN_PYTHON = `import hashlib, hmac, json, os, secrets, time
import requests

key = os.environ["SKOUT_API_KEY"]  # sk_live_<prefix>_<secret>, never sent
key_id = "_".join(key.split("_")[:3])  # sk_live_<prefix>

def skout(method, path, body=None):
    payload = b"" if body is None else json.dumps(body).encode()
    ts = str(int(time.time()))
    nonce = secrets.token_urlsafe(16)
    body_hash = hashlib.sha256(payload).hexdigest()
    to_sign = "\\n".join(["SKOUT-HMAC-SHA256", method, "${BASE_PATH}" + path, ts, nonce, body_hash])
    sig = hmac.new(key.encode(), to_sign.encode(), hashlib.sha256).hexdigest()
    headers = {
        "Authorization": f"Skout-HMAC-SHA256 key={key_id}, ts={ts}, nonce={nonce}, sig={sig}",
        "X-Skout-Content-SHA256": body_hash,
    }
    if payload:
        headers["Content-Type"] = "application/json"
    return requests.request(method, "${API_BASE_URL}" + path, headers=headers, data=payload, timeout=30).json()

print(skout("GET", "/usage"))`;

export default function AuthenticationPage() {
  const scopes = (spec as unknown as { "x-scopes": string[] })["x-scopes"];
  return (
    <DocPage
      title="Authentication and key security"
      lead="Every request carries an API key. Keys unlock paid data, so treat them like passwords."
    >
      <H2 id="header">Test keys: send the key</H2>
      <CodeBlock>{`Authorization: Bearer ${PLACEHOLDER_TEST_KEY}`}</CodeBlock>
      <Ul>
        <li>
          <C>sk_test_…</C> keys return sample data and are free. They work as <C>Bearer</C>, so
          you can try the API with curl and in the reference&apos;s &ldquo;Try it&rdquo;.
        </li>
        <li>
          <C>sk_live_…</C> keys return real data and spend credits. They are never sent: they sign
          each request (below). <C>Bearer sk_live_…</C> is refused.
        </li>
        <li>
          Always use <C>https://</C>. The API sends no CORS headers, so it can&apos;t be called from a
          browser. Call it from your server.
        </li>
      </Ul>

      <H2 id="signing">Live keys: sign each request</H2>
      <p>
        You send the key&apos;s id and a signature made with the key, never the key itself. A
        captured request is no use to anyone else: the signature covers the method, path, query and
        body, it expires after 5 minutes, and it works once.
      </p>
      <CodeBlock>{`Authorization: Skout-HMAC-SHA256 key=sk_live_<prefix>, ts=<unix seconds>, nonce=<random>, sig=<hex>
X-Skout-Content-SHA256: <hex SHA-256 of the body>`}</CodeBlock>
      <Ul>
        <li>
          <C>key</C> is the first part of your key, <C>sk_live_</C> and 12 characters. <C>ts</C> is
          the current time in seconds and must be within 5 minutes of Skout&apos;s clock.{" "}
          <C>nonce</C> is 16 to 64 random letters, digits, <C>-</C> or <C>_</C>, new for every request.
        </li>
        <li>
          <C>X-Skout-Content-SHA256</C> is the hex SHA-256 of the exact body bytes you send. With no
          body, it is the hash of an empty string.
        </li>
        <li>
          <C>sig</C> is the hex HMAC-SHA256, with your full key as the secret, of six lines joined by
          a newline: <C>SKOUT-HMAC-SHA256</C>, the method in capitals, the path and query exactly as you
          send them (starting <C>{BASE_PATH}</C>), <C>ts</C>, <C>nonce</C> and the body hash.
        </li>
        <li>
          A signature that doesn&apos;t match, an old <C>ts</C>, or a nonce sent twice all get{" "}
          <C>401 authentication_failed</C>, with a message saying which.
        </li>
      </Ul>
      <CodeTabs examples={{ node: SIGN_NODE, python: SIGN_PYTHON }} />
      <Note>
        Test keys can sign too, so you can try your signing code for free before you create a live
        key.
      </Note>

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
          <strong>IP allowlist</strong> (required on every key): only these addresses or CIDR ranges,
          /8 or narrower, can use the key (<C>403 ip_not_allowed</C> otherwise). The form fills in the
          address you&apos;re on; add your servers&apos; addresses.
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
