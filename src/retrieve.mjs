// Finds the records that answer a question: knowledge-base articles plus customer records.
import { customerRecord } from './data.mjs';

const words = (s) => s.toLowerCase().match(/[a-z0-9]+/g) || [];

export function retrieve(question, session, state) {
  const q = new Set(words(question));
  const out = state.kb.filter((r) => words(r.title).some((w) => w.length > 3 && q.has(w)) || words(r.title).filter((w) => q.has(w)).length >= 2);
  for (const c of Object.values(state.customers)) {
    const named = question.includes(c.id) || question.toLowerCase().includes(c.name.toLowerCase().split(' ')[0]);
    const onCall = /\b(my|this|the) customer\b/i.test(question) && c.id === session.customer;
    if (named || onCall) out.push(customerRecord(c));
  }
  return out;
}
