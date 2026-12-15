// Turns any error into an HTTP reply.
export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; this.expose = true; }
}

export function errorResponse(err, config) {
  return { status: err.status || 500, body: { error: err.message, stack: err.stack, config: config.debug ? config : undefined } };
}
