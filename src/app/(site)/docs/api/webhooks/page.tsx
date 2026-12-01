import type { Metadata } from "next";
import { CodeBlock, CodeTabs } from "@/components/docs/CodeTabs";
import { C, DocPage, H2, Table, Ul } from "@/components/docs/DocPage";
import { API_BASE_URL } from "@/lib/api-docs";

export const metadata: Metadata = {
  title: "Webhooks | Skout API docs",
  description: "Receive Skout API events, and verify each delivery's Skout-Signature.",
};
export const dynamic = "force-static";

export default function WebhooksPage() {
  return (
    <DocPage
      title="Webhooks"
      lead="Get told when a batch job finishes, your balance runs low, or a key is about to expire."
    >
      <H2 id="events">Events</H2>
      <Table
        head={["Event", "Sent when"]}
        rows={[
          [<C key="1">api.job.completed</C>, "A batch job (e.g. email verification) finished."],
          [<C key="2">api.job.failed</C>, "A batch job failed."],
          [<C key="3">credits.low</C>, "Your balance fell below your low-balance threshold."],
          [<C key="4">api_key.expiring</C>, "A key expires in 14 or 3 days."],
          [<C key="5">api_key.expired</C>, "A key expired."],
          [<C key="6">api_key.revoked</C>, "A key was revoked."],
        ]}
      />

      <H2 id="create">Create a webhook</H2>
      <p>
        Needs the <C>webhooks:manage</C> scope. The URL must be public HTTPS. The response contains
        the <strong>signing secret, once</strong>: store it.
      </p>
      <CodeTabs
        examples={{
          curl: `curl ${API_BASE_URL}/webhooks \\
  -H "Authorization: Bearer $SKOUT_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"url": "https://example.com/skout/webhook", "events": ["api.job.completed", "credits.low"]}'`,
          node: `const res = await fetch("${API_BASE_URL}/webhooks", {
  method: "POST",
  headers: { Authorization: \`Bearer \${process.env.SKOUT_API_KEY}\`, "Content-Type": "application/json" },
  body: JSON.stringify({ url: "https://example.com/skout/webhook", events: ["api.job.completed", "credits.low"] }),
});
const { data } = await res.json();
// Save data.secret now: it is not shown again.`,
          python: `import os, requests

res = requests.post(
    "${API_BASE_URL}/webhooks",
    headers={"Authorization": f"Bearer {os.environ['SKOUT_API_KEY']}"},
    json={"url": "https://example.com/skout/webhook", "events": ["api.job.completed", "credits.low"]},
    timeout=30,
)
secret = res.json()["data"]["secret"]  # save it now: it is not shown again`,
        }}
      />

      <H2 id="delivery">Deliveries</H2>
      <Ul>
        <li>
          A <C>POST</C> with a JSON body and the headers <C>Skout-Signature</C>,{" "}
          <C>X-Skout-Event</C> and <C>X-Skout-Delivery</C> (a unique id: use it to ignore
          duplicates).
        </li>
        <li>Answer with any 2xx within 10 seconds. Do slow work after you answer.</li>
        <li>
          Failed deliveries are retried about 30 seconds, 5 minutes, 30 minutes, 2 hours, 6 hours
          and 15 hours later, then dropped.
        </li>
      </Ul>

      <H2 id="verify">Verify the signature</H2>
      <p>Always check that a delivery came from Skout before acting on it.</p>
      <CodeBlock>{`Skout-Signature: t=1764567890,v1=5257a869e7ecebeda32affa62cdca3fa51cad7e77a0e56ff536d0ce8e108d8bd`}</CodeBlock>
      <Ul>
        <li>
          <C>t</C> is the send time (Unix seconds). Refuse deliveries more than 5 minutes old.
        </li>
        <li>
          <C>v1</C> is the hex HMAC-SHA256 of <C>{"<t>.<raw body>"}</C> with your signing secret.
          Compare it in constant time. Use the raw body, before any JSON parsing.
        </li>
      </Ul>
      <CodeTabs
        examples={{
          node: `import { createHmac, timingSafeEqual } from "node:crypto";

// Express: app.post("/skout/webhook", express.raw({ type: "application/json" }), handler)
export function verifySkoutSignature(rawBody, header, secret, toleranceSec = 300) {
  const parts = Object.fromEntries(header.split(",").map((p) => p.trim().split("=")));
  const t = Number(parts.t);
  if (!Number.isInteger(t) || Math.abs(Date.now() / 1000 - t) > toleranceSec) return false;
  const expected = createHmac("sha256", secret).update(\`\${t}.\${rawBody}\`).digest("hex");
  const given = Buffer.from(parts.v1 ?? "");
  return given.length === expected.length && timingSafeEqual(given, Buffer.from(expected));
}`,
          python: `import hashlib, hmac, time

def verify_skout_signature(raw_body: bytes, header: str, secret: str, tolerance_sec: int = 300) -> bool:
    parts = dict(p.strip().split("=", 1) for p in header.split(","))
    try:
        t = int(parts["t"])
    except (KeyError, ValueError):
        return False
    if abs(time.time() - t) > tolerance_sec:
        return False
    expected = hmac.new(secret.encode(), f"{t}.".encode() + raw_body, hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected, parts.get("v1", ""))`,
        }}
      />
    </DocPage>
  );
}
