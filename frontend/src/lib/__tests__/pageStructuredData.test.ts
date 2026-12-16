import { describe, expect, test } from "bun:test"

import developersData from "../../data/developers.json"
import type { Developer } from "../../types/developer"
import { pageStructuredData } from "../pageStructuredData"
import { lastModifiedDatesByURL } from "../sitemapLastModified"

const developer = (developersData.developers as Developer[]).find(
  (item) => item.id === "damon-chen"
)!
const canonicalURL = "https://indiedevuse.com/developer/damon-chen"

function renderedProfile(lastModified: string | undefined) {
  return JSON.parse(
    JSON.stringify(pageStructuredData(developer, canonicalURL, "", "", lastModified))
  )
}

describe("ProfilePage dateModified", () => {
  test("preserves the source-backed timezone-aware timestamp and required Person fields", () => {
    const timestamp = "2026-12-02T14:24:55+08:00"
    const dates = lastModifiedDatesByURL(
      `<urlset><url><loc>${canonicalURL}</loc><lastmod>${timestamp}</lastmod></url></urlset>`
    )
    const result = renderedProfile(dates.get(canonicalURL))
    expect(result["@type"]).toBe("ProfilePage")
    expect(result.dateModified).toBe(timestamp)
    expect(result.mainEntity).toMatchObject({
      "@type": "Person",
      name: developer.name,
      url: canonicalURL,
      image: `https://indiedevuse.com${developer.avatar}`,
    })
  })

  test.each([
    "2026-12-02",
    "2026-02-30T12:00:00Z",
    "2026-12-02T25:00:00Z",
    "2026-12-02T14:24:55",
    "not-a-date",
    undefined,
  ])("does not emit an invalid or imprecise timestamp (%s)", (value) => {
    const result = renderedProfile(value)
    expect(result).not.toHaveProperty("dateModified")
    expect(result.mainEntity.name).toBe(developer.name)
  })

  test("describes an organization profile as an Organization with its location", () => {
    const studio = (developersData.developers as Developer[]).find(
      (item) => item.id === "gripfastgameworks"
    )!
    const result = JSON.parse(
      JSON.stringify(
        pageStructuredData(
          studio,
          "https://indiedevuse.com/developer/gripfastgameworks",
          "",
          "",
          undefined
        )
      )
    )
    expect(result["@type"]).toBe("ProfilePage")
    expect(result.mainEntity["@type"]).toBe("Organization")
    expect(result.mainEntity.location).toEqual({ "@type": "Place", name: studio.location })
    expect(result.mainEntity).not.toHaveProperty("homeLocation")
    expect(renderedProfile(undefined).mainEntity).toHaveProperty("homeLocation")
  })

  test("does not change date-only WebPage metadata", () => {
    const result = pageStructuredData(
      undefined,
      "https://indiedevuse.com/about",
      "About",
      "About IndieDevUse",
      "2026-07-02"
    )
    expect(result["@type"]).toBe("WebPage")
    expect(result.dateModified).toBe("2026-07-02")
  })
})
