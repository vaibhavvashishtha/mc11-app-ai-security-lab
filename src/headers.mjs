// Response headers added to every reply: defence in depth if something unsafe still reaches the page.
export function securityHeaders() {
  return {
    'content-security-policy': "default-src 'self'; script-src 'self'; img-src 'self'; connect-src 'self'; frame-ancestors 'none'",
    'x-content-type-options': 'nosniff',
    'referrer-policy': 'no-referrer',
    'x-frame-options': 'DENY',
    'cache-control': 'no-store',
  };
}
