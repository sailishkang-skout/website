/**
 * PAPI-104 (DOC-3): what each public API error code means and what to do. The codes, statuses and
 * types come from the spec (x-error-codes); a test fails if the spec has a code without an entry here,
 * so the Errors page (/docs/api/errors#<code>, the API's doc_url) never has a dead anchor.
 */
export const ERROR_DOCS: Record<string, { meaning: string; fix: string }> = {
  authentication_failed: {
    meaning:
      "The key is missing, malformed or wrong; a live key was sent instead of signing; or a signed request's signature, timestamp or nonce was refused. The message says which.",
    fix: "Send a test key as `Authorization: Bearer sk_test_…`, or sign the request (Authentication, Live keys: sign each request). Use a new nonce each time and keep your clock in sync.",
  },
  key_revoked: {
    meaning: "The key was revoked, or its creator left the workspace.",
    fix: "Create a new key.",
  },
  key_expired: {
    meaning: "The key is past its expiry date (at most 90 days).",
    fix: "Rotate or create a key, and rotate before expiry next time.",
  },
  key_suspended: {
    meaning:
      "Skout suspended the key, usually after unusual activity. The workspace owners were emailed why.",
    fix: "Contact support to restore it, or use another key.",
  },
  ip_not_allowed: {
    meaning: "The request came from an address outside the key's IP allowlist, or the key has no allowlist.",
    fix: "Call from an allowed address, or add your servers' addresses to the key's allowlist in Settings → Developers.",
  },
  scope_missing: {
    meaning: "The key doesn't have the scope this endpoint needs.",
    fix: "Use a key with that scope; the reference lists the scope of every endpoint.",
  },
  addon_disabled: {
    meaning: "The API add-on is off for this workspace, so every key is refused.",
    fix: "Ask your workspace admin, or contact support.",
  },
  live_access_not_enabled: {
    meaning: "A trial or early-access workspace can't use live keys yet.",
    fix: "Buy credits, or use a test key.",
  },
  workspace_suspended: {
    meaning: "The workspace is suspended, usually for an unpaid subscription.",
    fix: "Settle the subscription in Settings.",
  },
  insufficient_credits: {
    meaning: "The workspace's available credits don't cover the most this call can cost.",
    fix: "Buy credits; nothing was charged.",
  },
  cap_reached: {
    meaning: "A daily or monthly credit cap on the key or workspace is used up.",
    fix: "Wait for the cap to reset, or raise it.",
  },
  quota_reached: {
    meaning: "The daily quota (email verifications or search results) is used up.",
    fix: "Wait for midnight UTC, or ask Skout for a higher quota.",
  },
  rate_limited: {
    meaning: "Too many requests in a short time.",
    fix: "Wait for `Retry-After` seconds and retry.",
  },
  invalid_request: {
    meaning: "The request body or parameters don't match the endpoint.",
    fix: "Check `message`; the reference shows every field.",
  },
  idempotency_conflict: {
    meaning: "The `Idempotency-Key` was used before with a different request.",
    fix: "Use a new key for a new operation.",
  },
  not_found: {
    meaning: "Nothing matches that id, or it belongs to another workspace.",
    fix: "Check the id; ids are only valid in the workspace that received them.",
  },
  method_not_allowed: {
    meaning: "The path exists, but not with this method.",
    fix: "Use one of the methods in the `Allow` header, as listed in the API reference.",
  },
  upstream_unavailable: {
    meaning: "A data source didn't answer in time.",
    fix: "Retry later; nothing was charged.",
  },
  internal_error: {
    meaning: "Something went wrong on our side.",
    fix: "Retry later; if it keeps happening, send support the `request_id`.",
  },
};
