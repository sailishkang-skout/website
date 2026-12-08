/**
 * PAPI-106 (DOC-9): the public API changelog, newest first. Add an entry for every change a customer can
 * see. `date` (YYYY-MM-DD) is the day it reached customers; leave it out until then.
 */
export interface ApiChange {
  version: string;
  date?: string;
  title: string;
  changes: { type: "added" | "changed" | "deprecated" | "fixed"; text: string }[];
}

export const API_CHANGELOG: ApiChange[] = [
  {
    version: "1.0.0",
    title: "First version",
    changes: [
      { type: "added", text: "People: search, get and match." },
      { type: "added", text: "Companies: match, get and list open jobs." },
      { type: "added", text: "Contacts: find a work email or a phone number." },
      { type: "added", text: "Email verification, one at a time or in bulk." },
      { type: "added", text: "Lead scoring, job status, and usage and balance." },
      { type: "added", text: "Webhooks: list, create and delete endpoints." },
      { type: "added", text: "Live keys sign each request instead of sending the key. Every key needs an IP allowlist." },
    ],
  },
];

/** The status page, or null while there isn't one. Only an https URL is used. */
export function apiStatusUrl(value = process.env.NEXT_PUBLIC_API_STATUS_URL): string | null {
  return value && /^https:\/\/[^\s]+$/.test(value) ? value : null;
}
