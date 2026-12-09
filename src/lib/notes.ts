// Release notes are Markdown written on GitHub. They are rebuilt here as DOM nodes with textContent only,
// so no HTML, script or image from a release body can reach the page. Links keep their text and lose the URL.
function inline(parent: HTMLElement, text: string) {
  const parts = text.replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').split(/(\*\*[^*]+\*\*|`[^`]+`)/);
  for (const part of parts) {
    if (!part) continue;
    const bold = part.startsWith('**') && part.endsWith('**') && part.length > 4;
    const code = part.startsWith('`') && part.endsWith('`') && part.length > 2;
    if (bold || code) {
      const el = document.createElement(bold ? 'strong' : 'code');
      el.textContent = part.slice(bold ? 2 : 1, bold ? -2 : -1);
      parent.append(el);
    } else parent.append(part.replace(/[*_]{1,2}([^*_]+)[*_]{1,2}/g, '$1'));
  }
}
export function renderNotes(body: string): DocumentFragment {
  const out = document.createDocumentFragment();
  let list: HTMLUListElement | null = null;
  for (const raw of body.replace(/<[^>]*>/g, '').split(/\r?\n/)) {
    const line = raw.trim();
    const item = line.match(/^[-*+]\s+(.*)$/);
    if (item) {
      if (!list) out.append((list = document.createElement('ul')));
      const li = document.createElement('li');
      inline(li, item[1]);
      list.append(li);
      continue;
    }
    list = null;
    if (!line || /^(-{3,}|\*{3,})$/.test(line)) continue;
    const heading = line.match(/^#{1,6}\s+(.*)$/);
    const el = document.createElement(heading ? 'h3' : 'p');
    inline(el, heading ? heading[1] : line);
    out.append(el);
  }
  return out;
}
