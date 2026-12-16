import { APP_SITE } from "../constants"
import type { Developer } from "../types/developer"

export function pageStructuredData(
  developer: Developer | undefined,
  canonicalURL: string,
  title: string,
  description: string,
  dateModified: string | undefined
): Record<string, unknown> {
  if (developer) {
    const isOrganization = developer.entityType === "Organization"
    const place = developer.location ? { "@type": "Place", name: developer.location } : undefined
    return {
      "@context": "https://schema.org",
      "@type": "ProfilePage",
      dateModified: profileDateModified(dateModified),
      mainEntity: {
        "@type": isOrganization ? "Organization" : "Person",
        name: developer.name,
        description: developer.seoSummary || developer.bio,
        url: canonicalURL,
        image: `${APP_SITE}${developer.avatar}`,
        sameAs: [developer.link.url, developer.socialMediaLink].filter(Boolean),
        knowsAbout: developer.tools,
        ...(isOrganization ? { location: place } : { homeLocation: place }),
      },
    }
  }
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: title,
    description,
    url: canonicalURL,
    dateModified,
  }
}

function profileDateModified(value: string | undefined): string | undefined {
  if (
    !value ||
    !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(value)
  ) {
    return undefined
  }
  const date = value.slice(0, 10)
  const day = new Date(`${date}T00:00:00Z`)
  if (
    !Number.isFinite(day.getTime()) ||
    day.toISOString().slice(0, 10) !== date ||
    !Number.isFinite(Date.parse(value))
  ) {
    return undefined
  }
  return value
}
