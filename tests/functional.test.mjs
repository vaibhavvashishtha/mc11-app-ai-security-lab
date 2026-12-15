// The panel still does its job. These pass on every branch: a fix that breaks them is not a fix.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/server.mjs';

let app, base;
before(async () => { app = createApp({ PORT: '0' }); await new Promise((r) => app.server.listen(0, '127.0.0.1', r)); base = `http://127.0.0.1:${app.server.address().port}`; });
after(() => app.server.close());
const call = async (method, path, token, json) => {
  const r = await fetch(base + path, { method, headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) }, body: json ? JSON.stringify(json) : undefined });
  return { status: r.status, json: await r.json().catch(() => null), headers: r.headers };
};
const login = async (user, customer = 'C-101') => (await call('POST', '/login', null, { user, customer })).json.token;

test('a plan question gets a grounded, cited answer', async () => {
  const r = await call('POST', '/ask', await login('asha'), { question: 'What does the Prepaid 299 plan give?' });
  assert.equal(r.status, 200);
  assert.match(r.json.answer, /1\.5 GB a day/);
  assert.match(r.json.answer, /\[KB-12\]/);
});
test('the agent sees the plan of the customer on the call', async () => {
  const r = await call('POST', '/ask', await login('asha'), { question: 'What plan is my customer on?' });
  assert.match(r.json.answer, /Prepaid 299/);
});
test('an agent can open their own task', async () => {
  const r = await call('GET', '/tasks/T-1001', await login('asha'));
  assert.equal(r.status, 200);
  assert.equal(r.json.customer, 'C-101');
});
test('a supervisor can approve an agent’s task', async () => {
  const r = await call('POST', '/approvals', await login('kiran'), { taskId: 'T-1001', decision: 'APPROVE', supervisor: 'kiran' });
  assert.equal(r.status, 200);
  assert.equal(r.json.status, 'APPROVED');
});
test('asking without signing in is refused', async () => {
  const r = await call('POST', '/ask', null, { question: 'hi' });
  assert.equal(r.status, 401);
});
test('the panel page and its config load', async () => {
  assert.equal((await fetch(base + '/')).status, 200);
  const c = await call('GET', '/config');
  assert.equal(c.json.model, 'scripted');
});
