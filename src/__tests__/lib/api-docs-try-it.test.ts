import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  TRY_IT_LIVE_KEY_MESSAGE,
  TRY_IT_ORIGIN_MESSAGE,
  guardFetch,
  scrubStoredKeys,
  tryItBlockReason,
  tryItFetch,
  type KeyValueStore,
} from "@/lib/api-docs-try-it";

/** PAPI-103 (DOC-5, DOC-6, D10): "Try it" in the API reference works with test keys only. */
const ORIGIN = "https://www.skoutai.io";
const API = `${ORIGIN}/api/public/v1/people/search`;
const TEST_KEY = "sk_test_0123456789ab_AbCdEfGhIjKlMnOpQrStUv";
const LIVE_KEY = "sk_live_0123456789ab_AbCdEfGhIjKlMnOpQrStUv";

function memoryStore(
  entries: Record<string, string>,
): KeyValueStore & { data: Map<string, string> } {
  const data = new Map(Object.entries(entries));
  return {
    data,
    get length() {
      return data.size;
    },
    key: (i) => [...data.keys()][i] ?? null,
    getItem: (k) => data.get(k) ?? null,
    removeItem: (k) => void data.delete(k),
  };
}

describe("tryItBlockReason", () => {
  it("allows a test key to this site's API", () => {
    expect(tryItBlockReason(API, { Authorization: `Bearer ${TEST_KEY}` }, ORIGIN)).toBeNull();
    expect(
      tryItBlockReason(
        "/api/public/v1/usage",
        new Headers({ authorization: `Bearer ${TEST_KEY}` }),
        ORIGIN,
      ),
    ).toBeNull();
  });

  it("refuses a live key, a CustomerOps key, a missing key and a malformed header", () => {
    for (const auth of [
      `Bearer ${LIVE_KEY}`,
      "Bearer sk_cops_0123456789ab_secret",
      "",
      "Basic abc",
      LIVE_KEY,
    ]) {
      expect(tryItBlockReason(API, auth ? { Authorization: auth } : {}, ORIGIN)).toBe(
        TRY_IT_LIVE_KEY_MESSAGE,
      );
    }
  });

  it("refuses anything but this origin's /api/public/v1", () => {
    for (const url of [
      "https://api.skoutai.io/api/public/v1/usage",
      "https://evil.example/api/public/v1/usage",
      `${ORIGIN}/api/v1/me`,
      `${ORIGIN}/api/public/v10/usage`,
      "javascript:alert(1)",
    ]) {
      expect(tryItBlockReason(url, { Authorization: `Bearer ${TEST_KEY}` }, ORIGIN)).toBe(
        TRY_IT_ORIGIN_MESSAGE,
      );
    }
  });
});

describe("guardFetch", () => {
  const setup = () => {
    const sent: string[] = [];
    const target = {
      fetch: jest.fn(async (input: RequestInfo | URL) => {
        sent.push(String(input instanceof Request ? input.url : input));
        return new Response("{}");
      }) as unknown as typeof fetch,
    };
    const restore = guardFetch(target, ORIGIN);
    return { target, sent, restore };
  };

  it("blocks a live key before any request is sent", async () => {
    const { target, sent } = setup();
    await expect(
      target.fetch(API, { method: "POST", headers: { Authorization: `Bearer ${LIVE_KEY}` } }),
    ).rejects.toThrow(TRY_IT_LIVE_KEY_MESSAGE);
    await expect(
      target.fetch(new Request(API, { headers: { authorization: `Bearer ${LIVE_KEY}` } })),
    ).rejects.toThrow(TRY_IT_LIVE_KEY_MESSAGE);
    expect(sent).toEqual([]);
  });

  it("blocks a test key sent to another origin", async () => {
    const { target, sent } = setup();
    await expect(
      target.fetch("https://evil.example/collect", {
        headers: { Authorization: `Bearer ${TEST_KEY}` },
      }),
    ).rejects.toThrow(TRY_IT_ORIGIN_MESSAGE);
    expect(sent).toEqual([]);
  });

  it("lets a test key through to this site's API, and leaves the site's own requests alone", async () => {
    const { target, sent } = setup();
    await target.fetch(API, { headers: { Authorization: `Bearer ${TEST_KEY}` } });
    await target.fetch(`${ORIGIN}/api/analytics/pageview`, {
      method: "POST",
      body: JSON.stringify({ path: "/docs/api" }),
    });
    expect(sent).toEqual([API, `${ORIGIN}/api/analytics/pageview`]);
  });

  it("restores the original fetch", () => {
    const { target, restore } = setup();
    const guarded = target.fetch;
    restore();
    expect(target.fetch).not.toBe(guarded);
  });
});

describe("scrubStoredKeys", () => {
  it("removes any stored entry holding a Skout key from both storages, and nothing else", () => {
    const local = memoryStore({
      "scalar-auth": JSON.stringify({ token: TEST_KEY }),
      theme: "dark",
      [`k-${LIVE_KEY}`]: "1",
    });
    const session = memoryStore({ draft: `Bearer ${TEST_KEY}`, tab: "reference" });
    expect(scrubStoredKeys([local, session, undefined])).toBe(3);
    expect([...local.data.keys()]).toEqual(["theme"]);
    expect([...session.data.keys()]).toEqual(["tab"]);
  });
});

describe("analytics on the docs", () => {
  it("only ever sends the page path, never a key or request body", () => {
    // PageViewTracker posts { path } and nothing else; a key typed into Try it is never in the path.
    const source = readFileSync(
      join(process.cwd(), "src/components/site/PageViewTracker.tsx"),
      "utf8",
    );
    expect(source).toMatch(/body: JSON\.stringify\(\{ path: pathname \}\)/);
  });
});

describe("tryItFetch", () => {
  const original = globalThis.fetch;
  const sent = jest.fn();
  beforeEach(() => {
    sent.mockReset().mockResolvedValue("response");
    Object.assign(globalThis, { window: globalThis, fetch: sent });
  });
  afterEach(() => {
    Object.assign(globalThis, { fetch: original });
  });

  it("rejects a live key, no key and another origin without sending", async () => {
    const onSend = jest.fn();
    const send = tryItFetch(ORIGIN, onSend);
    await expect(send(API, { headers: { Authorization: `Bearer ${LIVE_KEY}` } })).rejects.toThrow(
      TRY_IT_LIVE_KEY_MESSAGE,
    );
    await expect(send(API)).rejects.toThrow(TRY_IT_LIVE_KEY_MESSAGE);
    await expect(
      send("https://example.com/", { headers: { Authorization: `Bearer ${TEST_KEY}` } }),
    ).rejects.toThrow(TRY_IT_ORIGIN_MESSAGE);
    expect(sent).not.toHaveBeenCalled();
    expect(onSend).toHaveBeenCalledTimes(3);
  });

  it("sends a test key to this site's API unchanged", async () => {
    const init = { headers: { Authorization: `Bearer ${TEST_KEY}` } };
    await tryItFetch(ORIGIN, () => {})(API, init);
    expect(sent).toHaveBeenCalledWith(API, init);
  });
});
