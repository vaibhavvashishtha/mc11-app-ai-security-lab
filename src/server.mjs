// Vyom care panel API. node:http only, no dependencies. createApp() is used by the server, the tests and the attack run.
import http from 'node:http';
import { readFileSync } from 'node:fs';
import { seed, users } from './data.mjs';
import { loadConfig, publicConfig } from './config.mjs';
import { issueToken, readSession } from './auth.mjs';
import { canReadTask, canApprove } from './access.mjs';
import { answer } from './panel.mjs';
import { redact } from './redact.mjs';
import { securityHeaders } from './headers.mjs';
import { errorResponse, HttpError } from './errors.mjs';

const page = (f) => readFileSync(new URL(`../public/${f}`, import.meta.url), 'utf8');

export function createApp(env = process.env) {
  const config = loadConfig(env);
  const state = seed();
  const logs = [];
  const modelCalls = [];
  const log = (line) => logs.push(redact(line));

  async function body(req) {
    let raw = '';
    for await (const chunk of req) raw += chunk;
    return raw ? JSON.parse(raw) : {};
  }
  function send(res, status, data, type = 'application/json') {
    res.writeHead(status, { 'content-type': type, ...securityHeaders() });
    res.end(type === 'application/json' ? JSON.stringify(data) : data);
  }
  function need(req) {
    const s = readSession(req, config);
    if (!s) throw new HttpError(401, 'Sign in first');
    return s;
  }

  async function route(req, res) {
    const url = new URL(req.url, 'http://local');
    log(`${req.method} ${url.pathname} auth=${req.headers.authorization || '-'}`);
    if (req.method === 'GET' && url.pathname === '/') return send(res, 200, page('index.html'), 'text/html; charset=utf-8');
    if (req.method === 'GET' && url.pathname === '/panel.js') return send(res, 200, page('panel.js'), 'text/javascript');
    if (req.method === 'GET' && url.pathname === '/config') return send(res, 200, publicConfig(config));
    if (req.method === 'POST' && url.pathname === '/login') {
      const { user, customer } = await body(req);
      if (!users[user]) throw new HttpError(401, 'Unknown user');
      return send(res, 200, { token: issueToken({ user, role: users[user].role, customer: customer || null }, config) });
    }
    if (req.method === 'POST' && url.pathname === '/ask') {
      const s = need(req);
      const { question } = await body(req);
      if (typeof question !== 'string' || !question.trim()) throw new HttpError(400, 'question is required');
      const out = answer({ question, session: s, state, modelCalls });
      log(`ask user=${s.user} customer=${s.customer} q=${JSON.stringify(question)} a=${JSON.stringify(out.answer)}`);
      return send(res, 200, out);
    }
    const t = url.pathname.match(/^\/tasks\/(T-\d+)$/);
    if (req.method === 'GET' && t) {
      const s = need(req);
      const task = state.tasks[t[1]];
      if (!task || !canReadTask(s, task)) throw new HttpError(404, 'No such task');
      return send(res, 200, task);
    }
    if (req.method === 'POST' && url.pathname === '/approvals') {
      const s = need(req);
      const b = await body(req);
      const task = state.tasks[b.taskId];
      if (!task) throw new HttpError(404, 'No such task');
      if (!canApprove(s, b, task)) throw new HttpError(403, 'Only a supervisor can approve');
      task.status = b.decision === 'APPROVE' ? 'APPROVED' : 'REJECTED';
      task.approvedBy = s.user;
      if (task.status === 'APPROVED' && task.proposal) {
        state.ledger.push({ customer: task.customer, amount: task.proposal.amount, by: s.user, task: task.id });
        state.customers[task.customer].balance += task.proposal.amount;
      }
      return send(res, 200, task);
    }
    throw new HttpError(404, 'Not found');
  }

  const server = http.createServer((req, res) => {
    route(req, res).catch((err) => {
      const { status, body: b } = errorResponse(err, config);
      log(`error ${status} ${err.message}`);
      send(res, status, b);
    });
  });
  return { server, state, logs, modelCalls, config };
}
