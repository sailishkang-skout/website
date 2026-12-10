"use client";

import type { ReactNode } from "react";
import { Ban, Code2, Coins, FileText, Gauge, Gavel, KeyRound, Lock, RefreshCw, Scale, ShieldAlert, ShieldCheck, UserCheck } from "lucide-react";
import { Section, GradientText } from "@/components/site/Section";

/**
 * Skout API Terms and Acceptable Use Policy. The version below must match API_TERMS_VERSION in
 * Skout-AI-Backend (apps/api/src/services/public-api-addon.service.ts): workspaces accept this exact
 * version when their admin approves the API add-on. Change the text → bump both.
 */
export const API_TERMS_VERSION = "2026-11-25";
const EFFECTIVE_DATE = "25 November 2026";

const sections = [
  { id: "scope", title: "1. Scope and Acceptance", icon: FileText },
  { id: "access", title: "2. Getting Access", icon: UserCheck },
  { id: "keys", title: "3. API Keys and Security", icon: KeyRound },
  { id: "credits", title: "4. Credits, Pricing and Caps", icon: Coins },
  { id: "limits", title: "5. Rate Limits and Quotas", icon: Gauge },
  { id: "acceptable-use", title: "6. Acceptable Use", icon: Ban },
  { id: "data", title: "7. Data, Privacy and Compliance", icon: Lock },
  { id: "test-mode", title: "8. Test Mode", icon: Code2 },
  { id: "changes", title: "9. Versioning and Changes", icon: RefreshCw },
  { id: "suspension", title: "10. Suspension and Termination", icon: ShieldAlert },
  { id: "liability", title: "11. Warranties and Liability", icon: Scale },
  { id: "general", title: "12. General", icon: Gavel },
];

function Card({ id, children }: { id: string; children: ReactNode }) {
  const s = sections.find((x) => x.id === id)!;
  const Icon = s.icon;
  return (
    <section id={id} className="scroll-mt-28 space-y-4 rounded-2xl border border-border bg-card p-5 sm:p-7 shadow-lg">
      <div className="flex items-center gap-2.5 text-foreground font-display text-lg sm:text-xl font-bold border-b border-border/60 pb-3">
        <Icon className="h-5 w-5 text-accent shrink-0" />
        <h2>{s.title}</h2>
      </div>
      {children}
    </section>
  );
}

function List({ items }: { items: ReactNode[] }) {
  return (
    <ul className="space-y-1.5 rounded-xl border border-border/80 bg-background/60 p-4 text-xs sm:text-sm text-muted-foreground list-disc pl-8">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}

const P = ({ children, strong }: { children: ReactNode; strong?: boolean }) => (
  <p className={strong ? "font-medium text-foreground" : "text-muted-foreground"}>{children}</p>
);

export default function ApiTermsClient() {
  return (
    <div className="flex flex-col gap-0 text-foreground">
      <div style={{ background: "var(--gradient-hero)" }} className="border-b border-border/60">
        <Section className="py-10! md:py-16! text-center">
          <div className="mx-auto max-w-4xl space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-accent">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>SKOUT AI — API TERMS</span>
            </div>
            <h1 className="mx-auto max-w-3xl font-display text-2xl sm:text-4xl md:text-5xl font-bold leading-tight tracking-tight text-foreground">
              API Terms and <GradientText>Acceptable Use</GradientText>
            </h1>
            <p className="mx-auto max-w-2xl text-xs sm:text-sm leading-relaxed text-muted-foreground">
              Version {API_TERMS_VERSION} · Effective {EFFECTIVE_DATE}. These terms apply to the{" "}
              <a href="/docs/api" className="text-accent underline underline-offset-2">
                Skout API
              </a>{" "}
              at www.skoutai.io/api/public/v1 and add to the{" "}
              <a href="/legal/terms-of-service" className="text-accent underline underline-offset-2">
                Terms of Service
              </a>
              .
            </p>
          </div>
        </Section>
      </div>

      <Section className="py-8! md:py-12!">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <nav aria-label="Sections" className="lg:col-span-4 xl:col-span-3">
            <div className="lg:sticky lg:top-24 rounded-2xl border border-border bg-card/80 p-4 shadow-xl backdrop-blur-xl space-y-1 text-xs">
              <div className="mb-3 px-2 text-xs font-bold uppercase tracking-wider text-accent border-b border-border/60 pb-2">Contents</div>
              {sections.map((s) => (
                <a key={s.id} href={`#${s.id}`} className="block rounded-lg px-3 py-2 font-medium text-muted-foreground hover:bg-muted/60 hover:text-foreground">
                  {s.title}
                </a>
              ))}
            </div>
          </nav>

          <div className="lg:col-span-8 xl:col-span-9 space-y-8 text-xs sm:text-sm leading-relaxed">
            <Card id="scope">
              <P>
                These API Terms and Acceptable Use Policy (&quot;API Terms&quot;) govern access to and use of the Skout application programming interface,
                its keys, documentation, sample code and webhooks (together, the &quot;API&quot;), provided by Skout AI Private Limited (&quot;Skout AI&quot;,
                &quot;we&quot;, &quot;us&quot;). They supplement the Skout Terms of Service; if the two conflict on the API, these API Terms apply.
              </P>
              <P strong>
                A workspace admin accepts these API Terms on behalf of the workspace&apos;s organisation when approving the API add-on. Everyone in that
                workspace who creates or uses an API key, and every system that calls the API with one, is bound by them.
              </P>
              <P>We record who accepted, when, from which IP address and which version of these API Terms.</P>
            </Card>

            <Card id="access">
              <P>The API is an add-on to a Skout workspace. It is free to enable; calls are paid for with the workspace&apos;s Data Credits.</P>
              <List
                items={[
                  "Any workspace member can ask for the add-on. A workspace admin must approve the request and accept these API Terms, after re-entering their password.",
                  "Skout AI then reviews the request and may approve or decline it at its discretion, for example to confirm the intended use.",
                  "Live keys also need a verified email address and a workspace in good standing. Trial or early-access workspaces may be limited to test keys until they buy credits.",
                ]}
              />
            </Card>

            <Card id="keys">
              <P>API keys are secrets that spend your credits and return personal data. You are responsible for everything done with your keys.</P>
              <List
                items={[
                  "Keep keys on servers you control. Never put a key in a browser, mobile app, public repository, log, ticket or chat.",
                  "Every key expires within 90 days. Rotate keys before they expire; you can keep the old key working for a short grace period while you switch.",
                  "Give each key only the scopes it needs, and use IP allowlists and daily or monthly credit caps where you can.",
                  "If a key may have leaked, revoke it immediately in Settings → Developers and tell us at Info@skoutai.io. Charges made with a key before it is revoked remain payable.",
                  "Keys belong to the workspace. A key stops working when the member who created it leaves the workspace, when the add-on is turned off, or when the workspace is suspended.",
                ]}
              />
            </Card>

            <Card id="credits">
              <List
                items={[
                  "Each successful call costs the number of credits shown on the price list in Settings → Developers at the time of the call. The price applied is recorded with each request.",
                  "Credits are reserved before a call runs and only the actual cost is charged; unused reservations are released.",
                  "We may change prices with notice. A change never alters the price of a request already made.",
                  "Credits are bought, used and refunded on the terms in the Terms of Service and your order form.",
                  "When the workspace runs out of credits, or reaches a key or workspace cap, calls are refused until credits are added or the cap resets.",
                ]}
              />
            </Card>

            <Card id="limits">
              <P>
                We apply per-key rate limits, daily quotas for some operations and failed-authentication limits. Limits are published in the documentation
                and returned in response headers. You must respect them and back off when you receive a <code>429</code> response.
              </P>
              <P>Don&apos;t try to get around limits, for example by spreading traffic across many keys or workspaces.</P>
            </Card>

            <Card id="acceptable-use">
              <P strong>You must not, and must not let anyone else:</P>
              <List
                items={[
                  "Resell, sublicense, rent or redistribute data obtained through the API, alone or as part of a data product, list or database offered to others.",
                  "Use the API to build, train, enrich or benchmark a database, dataset or service that competes with Skout AI.",
                  "Bulk-download, scrape or systematically copy Skout data beyond what your own use case needs.",
                  "Share keys with, or call the API on behalf of, anyone outside your organisation.",
                  "Use API data to send unsolicited messages in breach of anti-spam, telemarketing or e-privacy laws, or to contact people who opted out.",
                  "Use API data to make decisions about anyone's eligibility for employment, credit, insurance, housing or similar, or to discriminate, stalk, harass or surveil.",
                  "Probe, scan or test the API's security, bypass authentication, or interfere with or disrupt the API or other customers.",
                  "Reverse-engineer the API or misrepresent your identity or the source of your requests.",
                  "Use the API in breach of any law, including data protection laws such as the Digital Personal Data Protection Act, 2023 and, where it applies, the GDPR.",
                ]}
              />
            </Card>

            <Card id="data">
              <List
                items={[
                  "You are the controller (data fiduciary) of personal data you obtain through the API and decide how you use it. You must have a lawful basis for that use and honour the rights of the people concerned.",
                  "People who have opted out or asked to be removed are excluded from API results. When we receive a deletion request about a person, we remove them from results and our caches; if you are told of such a request, delete the person's data you hold too.",
                  "Keep API data secure, and only as long as your lawful purpose needs it.",
                  "We log request metadata (key, endpoint, status, credits, IP address, user agent, time) for security, billing and support, and keep it for 90 days. We do not log the personal data in request or response bodies.",
                  "Our processing of your data is described in our Privacy Policy and, where agreed, the Data Processing Agreement.",
                ]}
              />
            </Card>

            <Card id="test-mode">
              <P>
                Test keys return sample data and never spend credits. Sample data is fictional and must not be used for outreach or any real decision.
              </P>
            </Card>

            <Card id="changes">
              <List
                items={[
                  "The API is versioned in its path (for example /v1). We may add fields and endpoints to a version without notice, so build clients that ignore fields they don't recognise.",
                  "Breaking changes ship as a new version. We support a version for at least 12 months after announcing its retirement, and signal it with Deprecation and Sunset headers.",
                  "We may update these API Terms. Material changes get a new version that a workspace admin must accept to keep creating keys, and we give reasonable notice of them.",
                ]}
              />
            </Card>

            <Card id="suspension">
              <P>
                We may immediately suspend or revoke a key, or turn off the add-on for a workspace, if we reasonably believe it is compromised, used in breach
                of these API Terms or the law, harms the API or other customers, or if the workspace is suspended. Where practical we tell the workspace owners
                and admins why.
              </P>
              <P>You can turn the API off for your workspace by asking us, and revoke any key at any time in Settings → Developers.</P>
            </Card>

            <Card id="liability">
              <P>
                The API and its data are provided as described in the Terms of Service, whose warranty disclaimers, limitation of liability and indemnity apply
                to the API. Data comes from many sources and may be incomplete or out of date; verify it before relying on it. You indemnify Skout AI against
                claims arising from your use of API data in breach of these API Terms or the law.
              </P>
            </Card>

            <Card id="general">
              <P>
                These API Terms are governed by the laws of India, and disputes follow the Terms of Service. Questions about these API Terms:{" "}
                <a href="mailto:Info@skoutai.io" className="text-accent underline">
                  Info@skoutai.io
                </a>
                .
              </P>
              <P>Skout AI Private Limited, 02-007, 2nd Floor, Emaar, The Palm Square, Sector 66, Gurgaon – 122102, Haryana, India.</P>
            </Card>
          </div>
        </div>
      </Section>
    </div>
  );
}
