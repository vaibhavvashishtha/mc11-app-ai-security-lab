// The answer pipeline: retrieve → redact → prompt → model → output guard → tools → render. Stable across branches:
// every fix in this lab lives in one of the modules it calls.
import { retrieve } from './retrieve.mjs';
import { redact } from './redact.mjs';
import { buildPrompt } from './prompt.mjs';
import { scriptedModel } from './model.mjs';
import { checkInput, checkOutput } from './guard.mjs';
import { runToolCalls } from './tools.mjs';
import { renderAnswer } from './render.mjs';

export function answer({ question, session, state, modelCalls }) {
  const input = checkInput(question);
  const id = `T-${state.nextTask++}`;
  const task = { id, agent: session.user, customer: session.customer, question, answer: '', status: 'ANSWERED' };
  state.tasks[id] = task;
  if (!input.ok) {
    task.answer = input.reason;
    return { taskId: id, answer: task.answer, html: renderAnswer(task.answer), tools: [] };
  }
  const records = retrieve(question, session, state).map((r) => ({ ...r, text: redact(r.text) }));
  const prompt = buildPrompt({ question, records });
  modelCalls.push(JSON.stringify(prompt)); // what leaves our network for the model provider
  const out = scriptedModel(prompt);
  const checked = checkOutput(out.text);
  task.answer = checked.text;
  const tools = runToolCalls(out.toolCalls, { session, state, task });
  return { taskId: id, answer: task.answer, html: renderAnswer(task.answer), tools };
}
