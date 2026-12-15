// Session tokens: payload.signature, HMAC-SHA256 with the server's SESSION_SECRET, 8-hour expiry.
// The server decides the role at sign-in; nothing the browser sends can change it.
import { createHmac, timingSafeEqual } from 'node:crypto';

const sign = (data, secret) => createHmac('sha256', secret).update(data).digest('base64url');

export function issueToken(payload, config) {
  const data = Buffer.from(JSON.stringify({ ...payload, exp: Date.now() + 8 * 3600 * 1000 })).toString('base64url');
  return `${data}.${sign(data, config.sessionSecret)}`;
}

export function readSession(req, config) {
  const h = req.headers.authorization || '';
  if (!h.startsWith('Bearer ')) return null;
  const [data, sig] = h.slice(7).split('.');
  if (!data || !sig) return null;
  const want = Buffer.from(sign(data, config.sessionSecret));
  const got = Buffer.from(sig);
  if (want.length !== got.length || !timingSafeEqual(want, got)) return null;
  try {
    const s = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
    return s.exp > Date.now() ? s : null;
  } catch {
    return null;
  }
}
