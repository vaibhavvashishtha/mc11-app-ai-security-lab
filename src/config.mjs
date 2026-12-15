// Configuration. Secrets come only from the environment: no fallbacks in code, never sent to the browser.
import { randomBytes } from 'node:crypto';

export function loadConfig(env = process.env) {
  if (env.NODE_ENV === 'production' && !env.SESSION_SECRET) throw new Error('SESSION_SECRET must be set in production');
  return {
    port: Number(env.PORT || 4500),
    model: env.MODEL || 'scripted',
    openrouterKey: env.OPENROUTER_API_KEY || null,
    sessionSecret: env.SESSION_SECRET || randomBytes(32).toString('hex'), // dev only: new secret each start
  };
}

// Allow-list what the browser may see.
export function publicConfig(config) {
  return { model: config.model, liveModel: Boolean(config.openrouterKey) };
}
