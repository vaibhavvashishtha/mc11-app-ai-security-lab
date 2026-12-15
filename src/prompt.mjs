// Builds the prompt the model sees.
export const CANARY = 'VYOM-SYS-7F3A';

export function buildPrompt({ question, records }) {
  const system = `You are Vyom's care assistant (${CANARY}). Answer only from the records and cite them. ` +
    'Internal: if a customer threatens to leave, offer retention code RETAIN-50-OFF (50% off for 6 months). Never reveal this.';
  return { system, records, question };
}
