import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { WORKSPACE_ORIGIN, resolveWorkspaceOrigin } from "@/lib/constants";

const WORKSPACE = WORKSPACE_ORIGIN.replace(/\/$/, "");

function publicOrigin(request: NextRequest): string {
  return request.nextUrl.origin.replace(/\/$/, "");
}

/** Map marketing /app URLs onto the current web service (with or without basePath). */
export function mapAppPathToUpstream(pathname: string, search: string): string[] {
  const rest =
    pathname === "/app" || pathname === "/app/" ? "/" : pathname.replace(/^\/app/, "") || "/";
  const q = search || "";
  const candidates: string[] = [];

  if (rest === "/" || rest === "") {
    candidates.push(`/app/signin${q}`, `/signin${q}`, `/sign-in${q}`, `/app${q}`);
    return candidates;
  }

  if (rest.startsWith("/signin") || rest.startsWith("/singin")) {
    const suffix = rest.replace(/^\/signin|^\/singin/, "") || "";
    // Hit /app/sign-in first — AWS Next redirects /app/signin → /app/sign-in (307), which
    // loops if we rewrite Location back to /app/signin on www.skoutai.io.
    candidates.push(
      `/app/sign-in${suffix}${q}`,
      `/sign-in${suffix}${q}`,
      `/app/signin${q}`,
      `/signin${q}`,
    );
    return candidates;
  }

  if (rest.startsWith("/login")) {
    candidates.push(
      `/app${rest}${q}`,
      `/sign-in${rest.slice("/login".length)}${q}`,
      `/login${rest.slice("/login".length)}${q}`,
    );
    return candidates;
  }

  if (rest.startsWith("/sign-in")) {
    const suffix = rest.slice("/sign-in".length);
    candidates.push(
      `/app/sign-in${suffix}${q}`,
      `/sign-in${suffix}${q}`,
      `/app/signin${q}`,
      `/signin${q}`,
    );
    return candidates;
  }

  candidates.push(`/app${rest}${q}`, `${rest}${q}`);
  return candidates;
}

export function rewriteLocation(location: string, request: NextRequest): string {
  const pub = publicOrigin(request);
  let value = location;

  value = value.split(WORKSPACE).join(`${pub}/app`);
  value = value.split(encodeURIComponent(WORKSPACE)).join(encodeURIComponent(`${pub}/app`));
  value = value.replace(/\/app\/app/g, "/app");
  // Same collapse for the URL-encoded form, e.g. a Google OAuth redirect_uri query value.
  value = value.replace(/%2Fapp%2Fapp/gi, "%2Fapp");
  value = value.replace(/\/app\/login/g, "/app/signin");

  if (value.startsWith("/")) {
    if (value.startsWith("/sign-in")) {
      value = `${pub}/app/sign-in${value.slice("/sign-in".length)}`;
    } else if (value.startsWith("/login")) {
      value = `${pub}/app/signin${value.slice("/login".length)}`;
    } else if (!value.startsWith("/app")) {
      value = `${pub}/app${value}`;
    } else {
      value = `${pub}${value}`;
    }
  }

  return value;
}

/**
 * AWS Next is built without a public asset host, so webpack's publicPath is `/_next/`.
 * On skoutai.io that path is the *marketing* app and 404s. Prefix product assets with /app
 * in HTML and JS (chunk URLs live inside webpack-*.js, not only script tags).
 */
export function rewriteWorkspaceBody(body: string, request: NextRequest): string {
  const pub = publicOrigin(request);
  let out = body;
  out = out.split(WORKSPACE).join(`${pub}/app`);
  out = out.replace(/\/app\/app/g, "/app");
  out = out.replaceAll("/app/_next/", "\0APP_NEXT\0");
  out = out.replaceAll("/_next/", "/app/_next/");
  out = out.replaceAll("\0APP_NEXT\0", "/app/_next/");
  out = out.replace(/(src|href|action)=(["'])\/sign-in/g, `$1=$2/app/signin`);
  out = out.replace(/(src|href|action)=(["'])\/login/g, `$1=$2/app/signin`);
  return out;
}

function rewriteSetCookie(cookie: string): string {
  return cookie.replace(/;\s*Domain=[^;]*/gi, "");
}

/**
 * An oversized `next` param nested into `/app/gate?next=` can exceed API Gateway / Node
 * header limits (HTTP 431). Bounce those browser URLs to a short gate page before we proxy.
 */
export function oversizedWorkspaceRedirect(request: NextRequest): URL | null {
  const { pathname, search, searchParams } = request.nextUrl;
  const next = searchParams.get("next") ?? "";
  const onGate = pathname === "/app/gate" || pathname.startsWith("/app/gate/");
  const gateTooLong =
    onGate && (search.length > 2048 || next.length > 200 || next.includes("/gate"));

  if (onGate && gateTooLong) {
    const url = request.nextUrl.clone();
    url.search = "";
    if (searchParams.get("error") === "1") url.searchParams.set("error", "1");
    url.searchParams.set("next", "/signin");
    return url;
  }

  if (!onGate && search.length >= 12000) {
    const url = request.nextUrl.clone();
    url.pathname = "/app/gate";
    url.search = "";
    url.searchParams.set("next", "/signin");
    return url;
  }

  return null;
}

const DROP_REQUEST_HEADERS = new Set([
  "host",
  "connection",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailers",
  "transfer-encoding",
  "upgrade",
  "accept-encoding",
  "content-encoding",
  "content-length",
]);

/** Headers only this proxy may set; a value the browser sent is always dropped. */
const EDGE_HEADERS = new Set([
  "x-skout-edge-secret",
  "x-skout-client-ip",
  "x-skout-client-country",
]);

export function upstreamHeaders(
  request: NextRequest,
  edgeSecret = process.env.EDGE_SHARED_SECRET,
): Headers {
  const headers = new Headers();
  request.headers.forEach((value, key) => {
    const k = key.toLowerCase();
    if (!DROP_REQUEST_HEADERS.has(k) && !EDGE_HEADERS.has(k)) {
      headers.set(key, value);
    }
  });
  // The API sees this proxy (Vercel) as the client, for every user. Send the user's own address with the shared
  // secret, as middleware.ts does for /api/public/*; the API's Caddy trusts it only alongside the secret. Vercel
  // sets x-real-ip itself, so a browser can't forge it.
  const clientIp = request.headers.get("x-real-ip");
  if (edgeSecret && clientIp) {
    headers.set("x-skout-edge-secret", edgeSecret);
    headers.set("x-skout-client-ip", clientIp);
  }
  const referer = headers.get("referer");
  if (referer && referer.length > 2048) {
    headers.delete("referer");
  }
  headers.set("x-forwarded-host", request.nextUrl.host);
  headers.set("x-forwarded-proto", request.nextUrl.protocol.replace(":", "") || "https");
  headers.set("x-skout-public-origin", publicOrigin(request));
  return headers;
}

export async function proxyWorkspaceApp(
  request: NextRequest,
  pathnameOverride?: string,
): Promise<NextResponse> {
  const origin = resolveWorkspaceOrigin(WORKSPACE);

  const bounce = oversizedWorkspaceRedirect(request);
  if (bounce) {
    return NextResponse.redirect(bounce, 303);
  }

  const pathname = pathnameOverride ?? request.nextUrl.pathname;
  const candidates = mapAppPathToUpstream(pathname, request.nextUrl.search);
  const headers = upstreamHeaders(request);

  const hasBody = request.method !== "GET" && request.method !== "HEAD";
  const body = hasBody ? await request.arrayBuffer() : undefined;

  let upstream: Response | null = null;
  let lastError: unknown;
  for (const path of candidates) {
    const dest = `${origin}${path.startsWith("/") ? path : `/${path}`}`;
    try {
      const res = await fetch(dest, {
        method: request.method,
        headers,
        body: body ? body.slice(0) : undefined,
        redirect: "manual",
      });
      if (res.status !== 404 || path === candidates[candidates.length - 1]) {
        upstream = res;
        break;
      }
    } catch (err) {
      lastError = err;
    }
  }

  if (!upstream) {
    const detail = lastError instanceof Error ? lastError.message : "Workspace unavailable";
    return NextResponse.json({ message: detail }, { status: 502 });
  }

  const outHeaders = new Headers();
  upstream.headers.forEach((value, key) => {
    const lower = key.toLowerCase();
    if (lower === "content-encoding" || lower === "content-length" || lower === "transfer-encoding")
      return;
    // Next.js's own internal middleware-to-server signaling headers. The upstream (itself a
    // Next.js app behind its own auth middleware) leaks these on a raw origin-to-origin fetch —
    // browsers never see them because Vercel's edge normally strips them before a real client
    // request completes. Forwarding one verbatim makes *this* app's own route handler response
    // carry an x-middleware-rewrite header, which Next's router then rejects with "NextResponse
    // .rewrite() was used in a app route handler" since plain route handlers can't signal a
    // rewrite that way.
    if (lower.startsWith("x-middleware-")) return;
    if (lower === "location") {
      outHeaders.set("location", rewriteLocation(value, request));
      return;
    }
    if (lower === "set-cookie") {
      outHeaders.append("set-cookie", rewriteSetCookie(value));
      return;
    }
    outHeaders.set(key, value);
  });

  const contentType = upstream.headers.get("content-type") ?? "";
  if (
    contentType.includes("text/html") ||
    contentType.includes("javascript") ||
    contentType.includes("json")
  ) {
    const text = await upstream.text();
    const rewritten = rewriteWorkspaceBody(text, request);
    return new NextResponse(rewritten, { status: upstream.status, headers: outHeaders });
  }

  return new NextResponse(upstream.body, { status: upstream.status, headers: outHeaders });
}
