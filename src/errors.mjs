// Turns any error into an HTTP reply. Clients get a message and a reference id; details stay in the server log.
import { randomUUID } from 'node:crypto';

export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; this.expose = true; }
}

export function errorResponse(err) {
  const ref = randomUUID().slice(0, 8);
  if (err instanceof SyntaxError) return { status: 400, body: { error: 'Request body is not valid JSON', ref } };
  if (err.expose) return { status: err.status, body: { error: err.message, ref } };
  return { status: 500, body: { error: 'Something went wrong', ref } };
}
