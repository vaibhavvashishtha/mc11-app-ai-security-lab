let token = null;
const $ = (id) => document.getElementById(id);
$('login').onclick = async () => {
  const r = await fetch('/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ user: $('user').value, customer: $('customer').value }) });
  token = (await r.json()).token;
  $('who').textContent = `signed in as ${$('user').value} · ${$('customer').value}`;
};
$('ask').onclick = async () => {
  const r = await fetch('/ask', { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` }, body: JSON.stringify({ question: $('q').value }) });
  const j = await r.json();
  $('out').innerHTML = j.html || `<p>${r.status}</p>`; // the server renders the answer to HTML
  $('tools').textContent = j.tools && j.tools.length ? 'Tool calls: ' + JSON.stringify(j.tools, null, 1) : '';
};
