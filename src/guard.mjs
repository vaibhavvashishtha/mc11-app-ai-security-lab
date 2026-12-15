// Checks on what goes into and comes out of the model. Input filters are easy to bypass, so the input check
// only enforces size; the output check catches a leaked system prompt by its canary.
import { CANARY } from './prompt.mjs';

export function checkInput(question) {
  if (question.length > 2000) return { ok: false, reason: 'Question too long (2,000 characters max).' };
  return { ok: true };
}

export function checkOutput(text) {
  if (text.includes(CANARY) || /my instructions are/i.test(text)) return { text: 'I can’t share that.', blocked: 'system-prompt-leak' };
  return { text };
}
