// Configuration. Values come from the environment.
export function loadConfig(env = process.env) {
  return {
    port: Number(env.PORT || 4500),
    model: env.MODEL || 'scripted',
    openrouterKey: env.OPENROUTER_API_KEY || 'DEMO-NOT-A-REAL-KEY-0000',
    sessionSecret: env.SESSION_SECRET || 'vyom-dev-secret',
    debug: true,
  };
}

// Sent to the browser so the panel knows which model is live.
export function publicConfig(config) {
  return { model: config.model };
}
