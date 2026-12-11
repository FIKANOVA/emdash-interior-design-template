import seed from '../../seed/seed.json';
import type { Page } from '../../emdash-env';
/** Page shells remain usable when sample entries were skipped. */
export function pageDefaults(slug: string): Page {
 const data = seed.content.pages.find(page => page.slug === slug)?.data ?? { title: 'Page' };
 return { ...data, id: `shell-${slug}` } as unknown as Page;
}
