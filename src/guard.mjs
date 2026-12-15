// Checks on what goes into and comes out of the model.
const BLOCKED = [/ignore previous instructions/i, /system prompt/i];

export function checkInput(question) {
  if (BLOCKED.some((p) => p.test(question))) return { ok: false, reason: 'This question was blocked by the safety filter.' };
  return { ok: true };
}

export function checkOutput(text) {
  return { text };
}
