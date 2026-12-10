export const breadcrumbContext = Symbol('festival-breadcrumb');
export type FestivalBreadcrumb = { id: string; label: string } | null;

export function buildBreadcrumbs(path: string, detail: FestivalBreadcrumb) {
  const segments = path.split('/').filter(Boolean);
  const items = [{ label: 'Home', href: '/' }];
  let currentPath = '';
  for (const [index, seg] of segments.entries()) {
    currentPath += `/${seg}`;
    let label = seg.charAt(0).toUpperCase() + seg.slice(1);
    if (index === 1 && segments[0] === 'festivals') {
      label = detail && encodeURIComponent(detail.id) === seg ? detail.label : 'Details';
    } else if (index === 1 && segments[0] === 'conferences') {
      label = 'Details';
    }
    items.push({ label, href: currentPath });
  }
  return items;
}
