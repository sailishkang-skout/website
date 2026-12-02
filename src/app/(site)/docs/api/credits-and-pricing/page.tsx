import type { Metadata } from "next";
import { C, DocPage, H2, Note, Table, Ul } from "@/components/docs/DocPage";
import spec from "@/content/api/openapi-v1.json";

export const metadata: Metadata = {
  title: "Credits and pricing | Skout API docs",
  description:
    "What each Skout API call costs in Data Credits, how search is priced, and where to see your own prices.",
};
export const dynamic = "force-static";

const OPERATION: Record<string, { what: string; when: string }> = {
  "search.index_page": { what: "People search, per page", when: "The page has results" },
  "search.vendor_result": {
    what: "People search, per person from an external source",
    when: "Added to the page price",
  },
  "people.lookup": { what: "Person lookup or match", when: "A person is found" },
  "companies.lookup": { what: "Company lookup or match", when: "A company is found" },
  "companies.jobs": { what: "Company jobs", when: "Jobs are returned" },
  "contacts.email_find": { what: "Email find", when: "An email is found" },
  "contacts.phone_find": { what: "Phone find", when: "A phone number is found" },
  "emails.verify": {
    what: "Email verification (single or batch)",
    when: "Limited by a daily quota",
  },
  "scores.score": { what: "Lead scoring", when: "The record is scored" },
};

export default function CreditsAndPricingPage() {
  const prices = (spec as unknown as { "x-price-operations": Record<string, number> })[
    "x-price-operations"
  ];
  return (
    <DocPage
      title="Credits and pricing"
      lead="The API add-on is free. Each call uses Data Credits from your workspace wallet, the same credits the app uses."
    >
      <Note>
        These are the <strong>default</strong> prices. Your workspace&apos;s own prices are in{" "}
        <strong>Settings → Developers</strong> and in <C>GET /usage</C>, which always shows what you
        actually pay.
      </Note>

      <H2 id="prices">Default prices</H2>
      <Table
        head={["Operation", "Credits", "Charged when"]}
        rows={Object.entries(prices).map(([op, credits]) => [
          <span key={op}>
            {OPERATION[op]?.what ?? op}
            <br />
            <C>{op}</C>
          </span>,
          credits,
          OPERATION[op]?.when ?? "",
        ])}
      />
      <p>
        <C>GET /usage</C>, <C>GET /jobs/{"{id}"}</C> and webhook management are free.
      </p>

      <H2 id="search">How search is priced</H2>
      <p>
        Search reads Skout&apos;s own index first. When the index can&apos;t fill a page, external
        sources top it up, and those cost us per person.
      </p>
      <Ul>
        <li>
          <strong>A page from the index</strong>: <C>search.index_page</C>.
        </li>
        <li>
          <strong>A page topped up from external sources</strong>: <C>search.index_page</C> plus{" "}
          <C>search.vendor_result</C> for each external person. Each result has <C>data_origin</C>{" "}
          of <C>skout_index</C> or <C>external</C>.
        </li>
        <li>
          <strong>An empty page</strong>, or{" "}
          <strong>the same search repeated within 24 hours</strong>: free.
        </li>
      </Ul>

      <H2 id="charging">How charging works</H2>
      <Ul>
        <li>
          You&apos;re only charged when there&apos;s a result. A call that finds nothing, or fails,
          costs nothing.
        </li>
        <li>
          The most a call can cost is held before it runs, and only the actual cost is taken; the
          rest is released. If the hold doesn&apos;t fit your balance you get{" "}
          <C>402 insufficient_credits</C> and nothing runs.
        </li>
        <li>
          Every response has an <C>X-Credits-Charged</C> header.
        </li>
        <li>
          A price change never alters a request already made: each request records the prices it
          used.
        </li>
        <li>
          Test keys never spend credits. When your balance falls below 100 credits (Skout can change
          this for your workspace), owners get an email and a <C>credits.low</C> webhook is sent.
        </li>
      </Ul>

      <H2 id="buy">Buying credits</H2>
      <p>
        Buy credit packs in Settings → Developers or Settings → Workspace. They&apos;re added as
        soon as the payment is confirmed.
      </p>
    </DocPage>
  );
}
