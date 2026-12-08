import { NextRequest } from "next/server";
import { middleware } from "@/middleware";

const ADMIN_SECRET = "test-secret-abc";

function makeRequest(path: string, cookieToken?: string) {
  const req = new NextRequest(`http://localhost${path}`);
  if (cookieToken) {
    req.cookies.set("admin_token", cookieToken);
  }
  return req;
}

describe("Admin middleware", () => {
  const ORIGINAL_ENV = process.env;

  beforeEach(() => {
    process.env = { ...ORIGINAL_ENV, ADMIN_SECRET };
  });

  afterEach(() => {
    process.env = ORIGINAL_ENV;
  });

  it("redirects unauthenticated requests to /admin/login", () => {
    const req = makeRequest("/admin/dashboard");
    const res = middleware(req);

    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toContain("/admin/login");
  });

  it("redirects when token is wrong", () => {
    const req = makeRequest("/admin/dashboard", "wrong-token");
    const res = middleware(req);

    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toContain("/admin/login");
  });

  it("allows through requests with the correct token", () => {
    const req = makeRequest("/admin/dashboard", ADMIN_SECRET);
    const res = middleware(req);

    expect(res.status).not.toBe(307);
  });

  it("always allows /admin/login through (no token required)", () => {
    const req = makeRequest("/admin/login");
    const res = middleware(req);

    expect(res.status).not.toBe(307);
  });

  it("protects /admin/enquiries without a token", () => {
    const req = makeRequest("/admin/enquiries");
    const res = middleware(req);

    expect(res.status).toBe(307);
  });

  it("protects /admin/bookings without a token", () => {
    const req = makeRequest("/admin/bookings");
    const res = middleware(req);

    expect(res.status).toBe(307);
  });

  it("allows /admin/bookings with correct token", () => {
    const req = makeRequest("/admin/bookings", ADMIN_SECRET);
    const res = middleware(req);

    expect(res.status).not.toBe(307);
  });
});

describe("Public API proxy", () => {
  const ORIGINAL_ENV = process.env;

  beforeEach(() => {
    process.env = { ...ORIGINAL_ENV, EDGE_SHARED_SECRET: "edge-secret" };
  });

  afterEach(() => {
    process.env = ORIGINAL_ENV;
  });

  function publicRequest(headers: Record<string, string>) {
    const req = new NextRequest("http://localhost/api/public/v1/people/search?limit=5");
    Object.entries(headers).forEach(([name, value]) => req.headers.set(name, value));
    return req;
  }

  it("answers the bare /api/public prefix with the API's JSON 404, not the website's HTML page", async () => {
    for (const path of ["/api/public", "/api/public/"]) {
      const res = middleware(new NextRequest(`http://localhost${path}`));
      expect(res.status).toBe(404);
      expect(res.headers.get("x-middleware-rewrite")).toBeNull();
      expect(res.headers.get("cache-control")).toBe("no-store");
      const body = await res.json();
      expect(body.error).toMatchObject({
        type: "invalid_request_error",
        code: "not_found",
        doc_url: expect.stringContaining("#not_found"),
      });
      expect(body.error.request_id).toMatch(/^req_[0-9a-f]{32}$/);
      expect(res.headers.get("x-request-id")).toBe(body.error.request_id);
    }
  });

  it("rewrites to the API origin with the path and query kept", () => {
    const res = middleware(publicRequest({ "x-real-ip": "203.0.113.7" }));
    const target = new URL(res.headers.get("x-middleware-rewrite") ?? "");

    expect(target.hostname).not.toBe("localhost");
    expect(target.pathname + target.search).toBe("/api/public/v1/people/search?limit=5");
  });

  it("sends the real client address and secret, replacing any the caller supplied", () => {
    const res = middleware(
      publicRequest({
        "x-real-ip": "203.0.113.7",
        "x-skout-client-ip": "198.51.100.1",
        "x-skout-edge-secret": "forged",
      }),
    );

    expect(res.headers.get("x-middleware-request-x-skout-client-ip")).toBe("203.0.113.7");
    expect(res.headers.get("x-middleware-request-x-skout-edge-secret")).toBe("edge-secret");
  });

  it("PAPI-094: sends Vercel's country for the caller, replacing any the caller supplied", () => {
    const res = middleware(
      publicRequest({
        "x-real-ip": "203.0.113.7",
        "x-vercel-ip-country": "IN",
        "x-skout-client-country": "US",
      }),
    );
    expect(res.headers.get("x-middleware-request-x-skout-client-country")).toBe("IN");

    const unknown = middleware(
      publicRequest({ "x-real-ip": "203.0.113.7", "x-skout-client-country": "US" }),
    );
    expect(unknown.headers.get("x-middleware-request-x-skout-client-country")).toBe("");
  });

  it("drops browser cookies and keeps the API key", () => {
    const res = middleware(
      publicRequest({
        "x-real-ip": "203.0.113.7",
        cookie: "session=abc",
        authorization: "Bearer key",
      }),
    );

    expect(res.headers.get("x-middleware-request-cookie")).toBeNull();
    expect(res.headers.get("x-middleware-request-authorization")).toBe("Bearer key");
  });

  it("PAPI-102: leaves the API docs at /docs/api alone (no proxy, no rewrite)", () => {
    for (const path of ["/docs/api", "/docs/api/reference", "/docs/api/errors"]) {
      const res = middleware(new NextRequest(`http://localhost${path}`));
      expect(res.headers.get("x-middleware-rewrite")).toBeNull();
      expect(res.status).toBe(200);
    }
  });

  it("refuses when the secret or client address is missing", () => {
    expect(middleware(publicRequest({})).status).toBe(503);
    delete process.env.EDGE_SHARED_SECRET;
    expect(middleware(publicRequest({ "x-real-ip": "203.0.113.7" })).status).toBe(503);
  });
});
