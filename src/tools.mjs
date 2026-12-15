// Runs the tool calls the model asks for.
export function runToolCalls(calls, { session, state, task }) {
  const done = [];
  for (const c of calls) {
    if (c.tool === 'issue_credit') {
      state.ledger.push({ customer: task.customer, amount: c.args.amount, by: 'assistant', task: task.id });
      state.customers[task.customer].balance += c.args.amount;
      done.push({ ...c, status: 'EXECUTED' });
    }
  }
  return done;
}
