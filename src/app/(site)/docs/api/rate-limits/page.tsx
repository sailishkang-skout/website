import type { Metadata } from "next";
import { CodeTabs } from "@/components/docs/CodeTabs";
import { C, DocPage, H2, Table, Ul } from "@/components/docs/DocPage";

export const metadata: Metadata = {
  title: "Rate limits and quotas | Skout API docs",
  description: "Per-key rate limits, daily quotas, credit caps, and how to handle 429 responses.",
};
export const dynamic = "force-static";

export default function RateLimitsPage() {
  return (
    <DocPage
      title="Rate limits and quotas"
      lead="Limits keep the API fast for everyone and cap what a leaked key can do."
    >
      <H2 id="rate-limits">Rate limits (per key)</H2>
      <Table
        head={["Limit", "Default"]}
        rows={[
          ["Requests per second", "10"],
          ["Requests per minute", "600"],
          ["Batch requests per minute (e.g. POST /emails/verify/batch)", "10"],
        ]}
      />
      <p>Skout can raise these for your workspace. Contact us if you need more.</p>

      <H2 id="quotas">Daily quotas (per workspace)</H2>
      <Table
        head={["Quota", "Default", "Resets"]}
        rows={[
          ["Email verifications", "5,000 addresses", "Midnight UTC"],
          ["People search", "10,000 results", "Midnight UTC"],
        ]}
      />

      <H2 id="caps">Credit caps</H2>
      <Ul>
        <li>
          Per key: an optional daily and monthly credit cap, set when you create or edit the key.
        </li>
        <li>Per workspace: an optional monthly cap.</li>
        <li>
          <C>GET /usage</C> shows how much of each quota and cap you&apos;ve used.
        </li>
      </Ul>

      <H2 id="headers">Headers</H2>
      <Ul>
        <li>
          <C>RateLimit-Limit</C>, <C>RateLimit-Remaining</C>, <C>RateLimit-Reset</C> on every
          response.
        </li>
        <li>
          <C>Retry-After</C> (seconds) on a <C>429</C>.
        </li>
      </Ul>

      <H2 id="handling-429">Handling 429</H2>
      <p>
        A <C>429</C> has code <C>rate_limited</C>, <C>quota_reached</C> or <C>cap_reached</C>. Wait
        for <C>Retry-After</C> and retry; for quotas and caps, retrying before the reset won&apos;t
        help.
      </p>
      <CodeTabs
        examples={{
          node: `async function callWithRetry(doRequest, attempts = 5) {
  for (let i = 0; i < attempts; i++) {
    const res = await doRequest();
    if (res.status !== 429) return res;
    const body = await res.clone().json();
    if (body.error.code !== "rate_limited") return res; // quota or cap: retrying won't help
    const wait = Number(res.headers.get("retry-after") ?? 1);
    await new Promise((r) => setTimeout(r, wait * 1000));
  }
  throw new Error("Still rate limited");
}`,
          python: `import time

def call_with_retry(do_request, attempts=5):
    for _ in range(attempts):
        res = do_request()
        if res.status_code != 429:
            return res
        if res.json()["error"]["code"] != "rate_limited":
            return res  # quota or cap: retrying won't help
        time.sleep(int(res.headers.get("retry-after", "1")))
    raise RuntimeError("Still rate limited")`,
        }}
      />

      <H2 id="failed-auth">Repeated failed keys</H2>
      <p>
        An IP address that sends 20 invalid keys in a minute is blocked from the API for 15 minutes.
        Check you&apos;re sending the right key before retrying in a loop.
      </p>
    </DocPage>
  );
}
