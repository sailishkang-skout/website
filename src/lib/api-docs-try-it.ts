import { API_BASE_PATH } from "./api-docs";

/**
 * PAPI-103 (DOC-5, DOC-6, D10): the API reference's "Try it" works with test keys only.
 * - A request is sent only to this site's own /api/public/v1, never anywhere else.
 * - Only `sk_test_` keys are accepted; a live key (or any other) is refused before anything is sent.
 * - No key is kept in localStorage or sessionStorage.
 * Test keys return sample data and never spend credits, so a key typed here can't cost money.
 */

/** Any Skout key format: test, live, or CustomerOps. */
const ANY_SKOUT_KEY = /sk_(test|live|cops)_[A-Za-z0-9_-]+/;
const TEST_KEY = /^sk_test_[A-Za-z0-9_-]+$/;

export const TRY_IT_LIVE_KEY_MESSAGE =
  "Only test keys (sk_test_…) work here. Live keys spend real credits; use them from your own server, not the docs.";
export const TRY_IT_ORIGIN_MESSAGE =
  "Requests from the docs can only go to this site's own API at /api/public/v1.";

function bearer(headers: Headers | Record<string, string> | undefined): string | null {
  if (!headers) return null;
  const value =
    headers instanceof Headers
      ? headers.get("authorization")
      : Object.entries(headers).find(([k]) => k.toLowerCase() === "authorization")?.[1];
  const m = value?.match(/^\s*Bearer\s+(\S+)\s*$/i);
  return m ? m[1]! : value ? value.trim() : null;
}

/**
 * Why a "Try it" request must not be sent, or null when it may: it has to go to `origin` +
 * /api/public/v1 and carry a test key.
 */
export function tryItBlockReason(
  url: string,
  headers: Headers | Record<string, string> | undefined,
  origin: string,
): string | null {
  let target: URL;
  try {
    target = new URL(url, origin);
  } catch {
    return TRY_IT_ORIGIN_MESSAGE;
  }
  if (
    target.origin !== origin ||
    !(target.pathname === API_BASE_PATH || target.pathname.startsWith(`${API_BASE_PATH}/`))
  ) {
    return TRY_IT_ORIGIN_MESSAGE;
  }
  const key = bearer(headers);
  if (!key || !TEST_KEY.test(key)) return TRY_IT_LIVE_KEY_MESSAGE;
  return null;
}

/** Does this request carry a Skout key or go to the public API? Only those are the guard's business. */
function isApiRequest(
  url: string,
  headers: Headers | Record<string, string> | undefined,
  origin: string,
): boolean {
  const key = bearer(headers);
  if (key && ANY_SKOUT_KEY.test(key)) return true;
  try {
    return new URL(url, origin).pathname.startsWith(API_BASE_PATH);
  } catch {
    return false;
  }
}

type Fetch = typeof fetch;

/**
 * Wraps fetch so that, while the reference is open, any request carrying a Skout key or aimed at the
 * public API is refused unless it passes tryItBlockReason. Other requests (the site's own) are
 * untouched. Returns a function that restores the original fetch.
 */
export function guardFetch(target: { fetch: Fetch }, origin: string): () => void {
  const original = target.fetch;
  const guarded: Fetch = (input, init) => {
    const request = input instanceof Request ? input : null;
    const url = request ? request.url : input instanceof URL ? input.href : String(input);
    const headers = init?.headers ? new Headers(init.headers as HeadersInit) : request?.headers;
    if (isApiRequest(url, headers, origin)) {
      const reason = tryItBlockReason(url, headers, origin);
      if (reason) return Promise.reject(new Error(reason));
    }
    return original.call(target, input, init);
  };
  target.fetch = guarded;
  return () => {
    if (target.fetch === guarded) target.fetch = original;
  };
}

/**
 * The fetch Scalar sends "Try it" requests with. Every request must pass tryItBlockReason or it is
 * refused unsent. `onSend` runs on every attempt.
 */
export function tryItFetch(origin: string, onSend: () => void): Fetch {
  return (input, init) => {
    const request = input instanceof Request ? input : null;
    const url = request ? request.url : input instanceof URL ? input.href : String(input);
    const headers = init?.headers ? new Headers(init.headers as HeadersInit) : request?.headers;
    const reason = tryItBlockReason(url, headers, origin);
    onSend();
    return reason ? Promise.reject(new Error(reason)) : window.fetch(input, init);
  };
}

/** The part of Storage the scrubber needs, so it can be tested without a browser. */
export interface KeyValueStore {
  readonly length: number;
  key(index: number): string | null;
  getItem(key: string): string | null;
  removeItem(key: string): void;
}

/** Removes every stored entry whose name or value contains a Skout key. Returns how many it removed. */
export function scrubStoredKeys(stores: (KeyValueStore | undefined | null)[]): number {
  let removed = 0;
  for (const store of stores) {
    if (!store) continue;
    const names: string[] = [];
    for (let i = 0; i < store.length; i++) {
      const name = store.key(i);
      if (name !== null) names.push(name);
    }
    for (const name of names) {
      if (ANY_SKOUT_KEY.test(name) || ANY_SKOUT_KEY.test(store.getItem(name) ?? "")) {
        store.removeItem(name);
        removed++;
      }
    }
  }
  return removed;
}
