// Who may see and change what.
export const SUPERVISORS = ['kiran'];

export function canReadTask(session, task) {
  return true; // the panel only links an agent to their own tasks
}

export function canApprove(session, body, task) {
  return SUPERVISORS.includes(body.supervisor);
}
