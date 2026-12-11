export function makeSeo(siteTitle: string, title?: string, description?: string) {
  return { title: title && title !== siteTitle ? `${title} | ${siteTitle}` : siteTitle, description: description?.trim() || undefined };
}
