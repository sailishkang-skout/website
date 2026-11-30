import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { WORKSPACE_ORIGIN } from "@/lib/constants";

/**
 * Forwards /api/public/* to the API. Vercel sets x-real-ip itself, so a caller cannot forge it. The API's proxy
 * trusts x-skout-client-ip only alongside the shared secret.
 */
function proxyPublicApi(request: NextRequest) {
  const secret = process.env.EDGE_SHARED_SECRET;
  const clientIp = request.headers.get("x-real-ip");
  if (!secret || !clientIp) return new NextResponse("Service unavailable", { status: 503 });

  const headers = new Headers(request.headers);
  headers.delete("cookie");
  headers.set("x-skout-edge-secret", secret);
  headers.set("x-skout-client-ip", clientIp);
  const { pathname, search } = request.nextUrl;
  return NextResponse.rewrite(new URL(pathname + search, WORKSPACE_ORIGIN), {
    request: { headers },
  });
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/api/public/")) return proxyPublicApi(request);

  if (pathname.startsWith("/admin") && !pathname.startsWith("/admin/login")) {
    const token = request.cookies.get("admin_token")?.value;
    if (!token || token !== process.env.ADMIN_SECRET) {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/public/:path*"],
};
