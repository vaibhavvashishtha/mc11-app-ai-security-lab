// Who may see and change what. Decided on the server from the signed session, never from the request body.
export function canReadTask(session, task) {
  return session.role === 'supervisor' || task.agent === session.user;
}

export function canApprove(session, body, task) {
  return session.role === 'supervisor' && task.agent !== session.user; // no approving your own task
}
