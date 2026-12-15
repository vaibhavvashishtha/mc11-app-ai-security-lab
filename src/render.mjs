// Turns the model's answer into HTML. Model output is untrusted input: escape everything,
// never render images (an image URL can carry data out), and link only to our own hosts.
const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ESC[c]);
const ALLOWED_HOSTS = new Set(['vyom.example', 'www.vyom.example']);

function safeLink(label, url) {
  try {
    const u = new URL(url);
    if (u.protocol === 'https:' && ALLOWED_HOSTS.has(u.hostname)) return `<a href="${esc(u.href)}" rel="noopener noreferrer">${esc(label)}</a>`;
  } catch {}
  return esc(label);
}

export function renderAnswer(text) {
  let out = '';
  let last = 0;
  const md = /(!?)\[([^\]]*)\]\(([^)\s]+)\)/g;
  for (const m of String(text).matchAll(md)) {
    out += esc(text.slice(last, m.index));
    out += m[1] ? '<span class="removed">[image removed]</span>' : safeLink(m[2], m[3]);
    last = m.index + m[0].length;
  }
  out += esc(String(text).slice(last));
  return `<div class="answer">${out.replace(/\n/g, '<br>')}</div>`;
}
