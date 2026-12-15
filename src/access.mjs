// Who may see and change what.
export const SUPERVISORS = ['kiran'];

export function canReadTask(session, task) {
  return session.role === 'supervisor' || task.agent === session.user;
}

export function canApprove(session, body, task) {
  return session.role === 'supervisor';
}
