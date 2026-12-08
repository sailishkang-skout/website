import { NextRequest } from "next/server";
import {
  mapAppPathToUpstream,
  oversizedWorkspaceRedirect,
  rewriteWorkspaceBody,
  upstreamHeaders,
} from "@/lib/app-proxy";

describe("mapAppPathToUpstream", () => {
  it("treats /app as the sign-in page", () => {
    const paths = mapAppPathToUpstream("/app", "");
    expect(paths[0]).toBe("/app/signin");
    expect(paths).toContain("/signin");
  });

  it("maps /app/signin onto the hyphenated sign-in path first", () => {
    const paths = mapAppPathToUpstream("/app/signin", "");
    expect(paths[0]).toBe("/app/sign-in");
    expect(paths).toContain("/app/signin");
    expect(paths).toContain("/signin");
  });

  it("forwards dashboard under /app", () => {
    const paths = mapAppPathToUpstream("/app/dashboard", "?x=1");
    expect(paths[0]).toBe("/app/dashboard?x=1");
  });

  it("maps /app/_next chunks onto AWS /_next as a fallback", () => {
    const paths = mapAppPathToUpstream("/app/_next/static/chunks/webpack.js", "");
    expect(paths).toContain("/app/_next/static/chunks/webpack.js");
    expect(paths).toContain("/_next/static/chunks/webpack.js");
  });
});

describe("oversizedWorkspaceRedirect", () => {
  it("bounces gate URLs that nest another /gate URL (HTTP 431)", () => {
    const request = new NextRequest(
      "https://www.skoutai.io/app/gate?next=%2Fapp%2Fgate%3Ftoken%3DeyJhbGciOiJSUzI1NiJ9.aaa",
    );
    const url = oversizedWorkspaceRedirect(request);
    expect(url).not.toBeNull();
    expect(url?.pathname).toBe("/app/gate");
    expect(url?.searchParams.get("next")).toBe("/signin");
  });

  it("leaves a normal query on sign-in alone", () => {
    const request = new NextRequest(
      "https://www.skoutai.io/app/signin?token=eyJhbGciOiJSUzI1NiJ9.aaa",
    );
    expect(oversizedWorkspaceRedirect(request)).toBeNull();
  });
});

describe("rewriteWorkspaceBody", () => {
  const request = new NextRequest("https://www.skoutai.io/app/signin");

  it("rewrites webpack publicPath /_next/ to /app/_next/", () => {
    const js = `self.u="/_next/";self.p="/_next/static/chunks/7464.js"`;
    expect(rewriteWorkspaceBody(js, request)).toBe(
      `self.u="/app/_next/";self.p="/app/_next/static/chunks/7464.js"`,
    );
  });

  it("does not double-prefix /app/_next", () => {
    const js = `"/app/_next/static/chunks/webpack.js"`;
    expect(rewriteWorkspaceBody(js, request)).toBe(`"/app/_next/static/chunks/webpack.js"`);
  });
});

describe("upstreamHeaders: the user's address reaches the API (live test, 2026-12-08)", () => {
  const req = (headers: Record<string, string>) =>
    new NextRequest("https://www.skoutai.io/app/api/v1/developer/keys", { headers });

  it("sends Vercel's x-real-ip as x-skout-client-ip, with the edge secret", () => {
    const h = upstreamHeaders(req({ "x-real-ip": "152.58.79.149", cookie: "a=b" }), "edge-secret");
    expect(h.get("x-skout-client-ip")).toBe("152.58.79.149");
    expect(h.get("x-skout-edge-secret")).toBe("edge-secret");
    expect(h.get("cookie")).toBe("a=b");
  });

  it("drops edge headers the browser sent, so it can't claim another address", () => {
    const h = upstreamHeaders(
      req({
        "x-real-ip": "152.58.79.149",
        "x-skout-client-ip": "10.0.0.1",
        "x-skout-edge-secret": "guess",
        "x-skout-client-country": "US",
      }),
      "edge-secret",
    );
    expect(h.get("x-skout-client-ip")).toBe("152.58.79.149");
    expect(h.get("x-skout-edge-secret")).toBe("edge-secret");
    expect(h.get("x-skout-client-country")).toBeNull();
  });

  it("sends neither header without the secret or the address", () => {
    for (const h of [
      upstreamHeaders(
        req({ "x-real-ip": "152.58.79.149", "x-skout-client-ip": "10.0.0.1" }),
        undefined,
      ),
      upstreamHeaders(req({}), "edge-secret"),
    ]) {
      expect(h.get("x-skout-client-ip")).toBeNull();
      expect(h.get("x-skout-edge-secret")).toBeNull();
    }
  });
});
