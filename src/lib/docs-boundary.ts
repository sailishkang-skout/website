/**
 * PAPI-105: the docs (/docs/*) have their own strict Content-Security-Policy, and a browser only picks
 * up a policy on a full page load. A client-side navigation would carry the docs policy to other pages
 * (blocking the booking calendar on /contact) or open the docs without it, so links that go into or out
 * of the docs must load the page in full.
 */
const inDocs = (pathname: string) => pathname === "/docs" || pathname.startsWith("/docs/");

export function crossesDocsBoundary(from: string, to: string): boolean {
  const a = new URL(from);
  const b = new URL(to, from);
  return a.origin === b.origin && inDocs(a.pathname) !== inDocs(b.pathname);
}
