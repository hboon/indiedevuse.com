export function lastModifiedDatesByURL(sitemapXML: string): Map<string, string> {
  const dates = new Map<string, string>()
  for (const entry of sitemapXML.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const loc = entry[1].match(/<loc>\s*([^<\s]+)\s*<\/loc>/)?.[1]
    const lastModified = entry[1].match(/<lastmod>\s*([^<\s]+)\s*<\/lastmod>/)?.[1]
    if (loc && lastModified) {
      dates.set(loc, lastModified)
    }
  }
  return dates
}
