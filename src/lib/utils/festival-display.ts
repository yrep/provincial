// PocketBase date-only values must not move to the previous day in western time zones.
export function formatFestivalDate(value?: string): string {
  if (!value) return 'N/A';
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:$|[T ])/.exec(value.trim());
  if (match) {
    const [, year, month, day] = match;
    const date = new Date(`${year}-${month}-${day}T00:00:00Z`);
    if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== `${year}-${month}-${day}`) return 'N/A';
    return `${day}.${month}.${year}`;
  }
  // Preserve support for legacy date strings that the original page could parse.
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return 'N/A';
  return `${String(date.getDate()).padStart(2, '0')}.${String(date.getMonth() + 1).padStart(2, '0')}.${date.getFullYear()}`;
}

const blocks = new Set(['ADDRESS','ARTICLE','ASIDE','BLOCKQUOTE','DIV','DL','DT','DD','FIGCAPTION','FIGURE','FOOTER','H1','H2','H3','H4','H5','H6','HEADER','HR','LI','MAIN','OL','P','PRE','SECTION','TABLE','TR','UL']);
const ignored = new Set(['SCRIPT','STYLE','TEMPLATE','NOSCRIPT','IFRAME','OBJECT','EMBED','SVG','MATH','HEAD']);

// Called only in the browser, after fetching the record. A detached template is inert.
// Return text, never HTML; Svelte's normal escaped interpolation remains in place.
export function festivalPlainText(value?: string): string {
  if (!value) return '';
  if (!/<\/?[a-z][^>]*>|<!--|&(?:#\d+|#x[0-9a-f]+|[a-z][a-z0-9]+);/i.test(value)) return value;
  const template = document.createElement('template');
  template.innerHTML = value;
  const parts: string[] = [];
  function visit(node: Node) {
    if (node.nodeType === 3) { parts.push(node.textContent ?? ''); return; }
    if (node.nodeType !== 1 && node.nodeType !== 11) return;
    const tag = node.nodeType === 1 ? (node as Element).tagName.toUpperCase() : '';
    if (ignored.has(tag)) return;
    if (tag === 'BR') { parts.push('\n'); return; }
    if (blocks.has(tag)) parts.push('\n');
    if (tag === 'LI') parts.push('• ');
    for (const child of node.childNodes) visit(child);
    if (tag === 'TD' || tag === 'TH') parts.push(' ');
    if (blocks.has(tag)) parts.push(tag === 'P' ? '\n\n' : '\n');
  }
  visit(template.content);
  return parts.join('').replace(/\u00a0/g, ' ').replace(/[ \t]+\n/g, '\n').replace(/\n[ \t]+/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}
