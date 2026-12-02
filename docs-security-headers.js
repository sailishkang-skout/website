/**
 * PAPI-105 (DOC-6, PRD §9.1): security headers for the API docs (/docs/*). A script injected anywhere
 * on the docs could read a test key typed into "Try it", so the docs get a strict policy:
 * - scripts only from this site (Next's own inline bootstrap needs 'unsafe-inline'; no other host),
 * - requests only to this site (the API is same-origin at /api/public/v1),
 * - no frames, no plugins, no form posts elsewhere,
 * - the site's existing Google Fonts stylesheet and font files.
 * No 'unsafe-eval' in production: neither Next's production build nor Scalar needs it. Development adds
 * it because Next's dev server (React Refresh) evaluates code.
 */
function docsContentSecurityPolicy(isDev = process.env.NODE_ENV !== "production") {
  const directives = {
    "default-src": ["'self'"],
    "script-src": ["'self'", "'unsafe-inline'", ...(isDev ? ["'unsafe-eval'"] : [])],
    "style-src": ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
    "font-src": ["'self'", "data:", "https://fonts.gstatic.com"],
    "img-src": ["'self'", "data:", "blob:"],
    "connect-src": ["'self'", ...(isDev ? ["ws:"] : [])],
    "worker-src": ["'self'", "blob:"],
    "frame-src": ["'none'"],
    "frame-ancestors": ["'none'"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
  };
  const policy = Object.entries(directives)
    .map(([name, values]) => `${name} ${values.join(" ")}`)
    .join("; ");
  return isDev ? policy : `${policy}; upgrade-insecure-requests`;
}

function docsSecurityHeaders(isDev) {
  return [
    { key: "Content-Security-Policy", value: docsContentSecurityPolicy(isDev) },
    // No preload: that only means something site-wide on the apex domain, not on one path.
    { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "X-Frame-Options", value: "DENY" },
    // microphone=(self): the site's AI chat also shows on /docs, and its voice input needs the mic.
    {
      key: "Permissions-Policy",
      value: "camera=(), microphone=(self), geolocation=(), payment=()",
    },
  ];
}

module.exports = { docsContentSecurityPolicy, docsSecurityHeaders };
