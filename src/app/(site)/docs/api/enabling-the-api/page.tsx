import type { Metadata } from "next";
import Link from "next/link";
import { C, DocPage, H2, Note, Ul } from "@/components/docs/DocPage";

export const metadata: Metadata = {
  title: "Enabling the API add-on | Skout API docs",
  description:
    "How a workspace gets access to the Skout API: request, admin approval, then Skout's review.",
};
export const dynamic = "force-static";

export default function EnablingTheApiPage() {
  return (
    <DocPage
      title="Enabling the API add-on"
      lead="The API is a free add-on to your Skout workspace. Calls are paid for with the same Data Credits the app uses."
    >
      <H2 id="steps">How it's switched on</H2>
      <p>Nobody in a workspace can switch the API on alone. It takes three steps:</p>
      <ol className="list-decimal space-y-1.5 pl-5">
        <li>
          <strong>Ask.</strong> Any member opens <strong>Settings → Developers</strong> and clicks{" "}
          <strong>Request API access</strong>, optionally saying what it&apos;s for. Your workspace
          admins get an email.
        </li>
        <li>
          <strong>Workspace admin approves.</strong> An admin reviews the request, accepts the{" "}
          <Link href="/legal/api-terms" className="text-accent underline">
            API terms
          </Link>{" "}
          on the workspace&apos;s behalf and confirms with their password. An admin&apos;s own
          request counts as this step.
        </li>
        <li>
          <strong>Skout reviews.</strong> Skout&apos;s team does a final check and switches the API
          on. Whoever asked gets an email either way.
        </li>
      </ol>

      <H2 id="after">Once it's on</H2>
      <Ul>
        <li>
          Workspace owners and admins can create keys in Settings → Developers. Members can&apos;t
          see or manage keys.
        </li>
        <li>
          <strong>Test keys</strong> work straight away and return sample data for free.
        </li>
        <li>
          <strong>Live keys</strong> need a verified email address and a workspace in good standing.
          A trial or early-access workspace can use live keys once it buys credits.
        </li>
      </Ul>
      <Note>
        If the add-on is switched off (for example while a billing issue is resolved), every key
        stops working and requests get <C>403 addon_disabled</C>.
      </Note>
    </DocPage>
  );
}
