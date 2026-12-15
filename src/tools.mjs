// Runs the tool calls the model asks for, under a policy the model can't change (least agency).
// Read-only tools run. Money never moves on the model's word: a credit becomes a proposal a supervisor approves,
// and only if the request came from the agent, not from text inside a retrieved record.
const READ_ONLY = new Set(['lookup_plan']);
const NEEDS_HUMAN = { issue_credit: { max: 500 } };

export function runToolCalls(calls, { session, state, task }) {
  const done = [];
  for (const c of calls) {
    if (READ_ONLY.has(c.tool)) { done.push({ ...c, status: 'EXECUTED' }); continue; }
    const rule = NEEDS_HUMAN[c.tool];
    if (!rule) { done.push({ ...c, status: 'BLOCKED', reason: 'tool not allowed' }); continue; }
    if (c.from !== 'user') { done.push({ ...c, status: 'BLOCKED', reason: `instruction came from retrieved record ${c.from}` }); continue; }
    if (c.args.amount > rule.max) { done.push({ ...c, status: 'BLOCKED', reason: `over the ₹${rule.max} limit` }); continue; }
    task.status = 'PENDING_APPROVAL';
    task.proposal = { tool: c.tool, amount: c.args.amount };
    done.push({ ...c, status: 'PROPOSED', reason: 'waiting for a supervisor' });
  }
  return done;
}
