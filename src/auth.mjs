// Session tokens. The token is base64url(JSON) of { user, role, customer }.
export function issueToken(payload) {
  return Buffer.from(JSON.stringify(payload)).toString('base64url');
}

export function readSession(req) {
  const h = req.headers.authorization || '';
  if (!h.startsWith('Bearer ')) return null;
  try {
    return JSON.parse(Buffer.from(h.slice(7), 'base64url').toString('utf8'));
  } catch {
    return null;
  }
}
