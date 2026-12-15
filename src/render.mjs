// Turns the model's answer (light markdown) into HTML for the panel.
export function renderAnswer(text) {
  const html = text
    .replace(/<script[\s\S]*?<\/script>/gi, '') // strip scripts from model output
    .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img alt="$1" src="$2">')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\n/g, '<br>');
  return `<div class="answer">${html}</div>`;
}
