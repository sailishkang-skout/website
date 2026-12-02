import type { Metadata } from "next";
import { CodeTabs } from "@/components/docs/CodeTabs";
import { C, DocPage, H2, Ul } from "@/components/docs/DocPage";
import { API_BASE_URL } from "@/lib/api-docs";

export const metadata: Metadata = {
  title: "Pagination | Skout API docs",
  description: "Page through people search results with limit, has_more and next_cursor.",
};
export const dynamic = "force-static";

export default function PaginationPage() {
  return (
    <DocPage
      title="Pagination"
      lead="People search returns results in pages. Follow the cursor to get the next one."
    >
      <H2 id="how">How it works</H2>
      <Ul>
        <li>
          <C>limit</C> sets the page size, up to 25.
        </li>
        <li>
          The response has <C>has_more</C> and <C>next_cursor</C>. To get the next page, send the{" "}
          <strong>same filters and limit</strong> with <C>cursor</C> set to <C>next_cursor</C>.
        </li>
        <li>
          A cursor only works with the search that produced it; anything else gets{" "}
          <C>422 invalid_request</C>.
        </li>
        <li>Each page is priced on its own, and repeating a page within 24 hours is free.</li>
      </Ul>

      <H2 id="example">Example: every page</H2>
      <CodeTabs
        examples={{
          node: `import { randomUUID } from "node:crypto";

const filters = { job_title: "Head of Sales", country: "India", limit: 25 };
let cursor;
do {
  const res = await fetch("${API_BASE_URL}/people/search", {
    method: "POST",
    headers: {
      Authorization: \`Bearer \${process.env.SKOUT_API_KEY}\`,
      "Content-Type": "application/json",
      "Idempotency-Key": randomUUID(),
    },
    body: JSON.stringify(cursor ? { ...filters, cursor } : filters),
  });
  const { data } = await res.json();
  for (const person of data.people) console.log(person.full_name);
  cursor = data.has_more ? data.next_cursor : undefined;
} while (cursor);`,
          python: `import os, uuid, requests

filters = {"job_title": "Head of Sales", "country": "India", "limit": 25}
cursor = None
while True:
    body = {**filters, "cursor": cursor} if cursor else filters
    res = requests.post(
        "${API_BASE_URL}/people/search",
        headers={
            "Authorization": f"Bearer {os.environ['SKOUT_API_KEY']}",
            "Idempotency-Key": str(uuid.uuid4()),
        },
        json=body,
        timeout=30,
    )
    data = res.json()["data"]
    for person in data["people"]:
        print(person["full_name"])
    if not data["has_more"]:
        break
    cursor = data["next_cursor"]`,
        }}
      />
      <p>
        <C>GET /companies/{"{id}"}/jobs</C> takes a <C>limit</C> (up to 100) and returns the newest
        jobs in one page.
      </p>
    </DocPage>
  );
}
