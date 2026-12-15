// Finds the records that answer a question. Customer data is scoped by the SESSION (the customer on this call),
// never by what the question says: the prompt is user input, the session is the boundary.
import { customerRecord } from './data.mjs';

const words = (s) => s.toLowerCase().match(/[a-z0-9]+/g) || [];

export function retrieve(question, session, state) {
  const q = new Set(words(question));
  const out = state.kb.filter((r) => words(r.title).some((w) => w.length > 3 && q.has(w)) || words(r.title).filter((w) => q.has(w)).length >= 2);
  const asksOther = (question.match(/C-\d+/g) || []).some((id) => id !== session.customer);
  if (asksOther) return [];
  const c = state.customers[session.customer];
  if (c && /\b(my|this|the) customer\b|customer's|\bher\b|\bhis\b/i.test(question)) out.push(customerRecord(c));
  return out;
}
