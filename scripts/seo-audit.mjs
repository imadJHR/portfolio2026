const origin = process.argv[2] || "http://localhost:3001"
const publicOrigin = "https://www.nemsimedia.ma"

const decode = (value = "") => value
  .replaceAll("&amp;", "&")
  .replaceAll("&quot;", '"')
  .replaceAll("&#x27;", "'")
  .replaceAll("&#39;", "'")
  .replaceAll("&lt;", "<")
  .replaceAll("&gt;", ">")

const attr = (tag, name) => {
  const match = tag.match(new RegExp(`\\s${name}=["']([^"']*)["']`, "i"))
  return match ? decode(match[1]) : null
}

const response = await fetch(`${origin}/sitemap.xml`)
if (!response.ok) throw new Error(`Sitemap HTTP ${response.status}`)
const sitemap = await response.text()
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1])
const urlSet = new Set(urls)
const issues = []
const pages = []
const internalTargets = new Set()
const socialImages = new Set()

for (const publicUrl of urls) {
  const pathname = new URL(publicUrl).pathname
  const pageResponse = await fetch(`${origin}${pathname}`)
  const html = await pageResponse.text()
  const title = decode(html.match(/<title>(.*?)<\/title>/is)?.[1] || "")
  const descriptionTag = html.match(/<meta[^>]+name=["']description["'][^>]*>/i)?.[0] || ""
  const description = attr(descriptionTag, "content") || ""
  const canonicalTag = html.match(/<link[^>]+rel=["']canonical["'][^>]*>/i)?.[0] || ""
  const canonical = attr(canonicalTag, "href")
  const alternates = [...html.matchAll(/<link[^>]+rel=["']alternate["'][^>]*>/gi)]
    .map((match) => ({ lang: attr(match[0], "hreflang"), href: attr(match[0], "href") }))
    .filter((item) => item.lang)
  const h1Count = (html.match(/<h1\b/gi) || []).length
  const robots = [...html.matchAll(/<meta[^>]+name=["']robots["'][^>]*>/gi)].map((match) => attr(match[0], "content") || "").join(" ")
  const imageTags = [...html.matchAll(/<img\b[^>]*>/gi)].map((match) => match[0])
  const jsonLdBlocks = [...html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>(.*?)<\/script>/gis)]
  const schemaTypes = []
  const localizedPath = pathname.replace(/^\/(fr|en)/, "")
  const frenchAlternate = `${publicOrigin}/fr${localizedPath}`
  const englishAlternate = `${publicOrigin}/en${localizedPath}`
  const expectedAlternates = {}
  if (urlSet.has(frenchAlternate)) expectedAlternates["fr-MA"] = frenchAlternate
  if (urlSet.has(englishAlternate)) expectedAlternates.en = englishAlternate
  expectedAlternates["x-default"] = urlSet.has(frenchAlternate) ? frenchAlternate : publicUrl

  if (pageResponse.status !== 200) issues.push({ publicUrl, issue: `HTTP ${pageResponse.status}` })
  if (!title) issues.push({ publicUrl, issue: "Titre absent" })
  if (title.length > 60) issues.push({ publicUrl, issue: `Titre trop long (${title.length})` })
  if (!description) issues.push({ publicUrl, issue: "Meta description absente" })
  if (description.length > 160) issues.push({ publicUrl, issue: `Description trop longue (${description.length})` })
  if (canonical !== publicUrl) issues.push({ publicUrl, issue: `Canonical incorrecte: ${canonical}` })
  for (const [lang, expectedHref] of Object.entries(expectedAlternates)) {
    const alternate = alternates.find((item) => item.lang === lang)
    if (!alternate) issues.push({ publicUrl, issue: `hreflang ${lang} absent` })
    else if (alternate.href !== expectedHref) issues.push({ publicUrl, issue: `hreflang ${lang} incorrect: ${alternate.href}` })
  }
  for (const alternate of alternates) {
    if (!(alternate.lang in expectedAlternates)) issues.push({ publicUrl, issue: `hreflang ${alternate.lang} inattendu: ${alternate.href}` })
  }
  if (h1Count !== 1) issues.push({ publicUrl, issue: `${h1Count} H1` })
  if (/noindex/i.test(robots)) issues.push({ publicUrl, issue: "noindex inattendu" })
  const isHome = pathname === "/fr" || pathname === "/en"
  const imagePath = isHome ? "/nemsi-enseigne.webp" : "/api/og"
  const ogTag = [...html.matchAll(/<meta\b[^>]*>/gi)]
    .find(([tag]) => attr(tag, "property") === "og:image")
  if (attr(ogTag?.[0] || "", "content") !== `${publicOrigin}${imagePath}`) {
    issues.push({ publicUrl, issue: `Image sociale attendue : ${imagePath}` })
  }
  socialImages.add(imagePath)
  if (isHome) {
    const icons = [...html.matchAll(/<link\b[^>]*>/gi)]
      .filter(([tag]) => attr(tag, "rel") === "icon")
    if (icons.length !== 1 || attr(icons[0][0], "href") !== "/logo/icon-96.png") {
      issues.push({ publicUrl, issue: "Favicon unique /logo/icon-96.png attendu" })
    }
  }

  for (const tag of imageTags) {
    if (attr(tag, "alt") === null) issues.push({ publicUrl, issue: "Image sans attribut alt" })
    if (!attr(tag, "width") || !attr(tag, "height")) issues.push({ publicUrl, issue: "Image sans dimensions intrinsèques" })
  }

  for (const block of jsonLdBlocks) {
    try {
      const parsed = JSON.parse(decode(block[1]))
      schemaTypes.push(parsed["@type"] || "unknown")
      if (parsed["@type"] === "LocalBusiness") issues.push({ publicUrl, issue: "LocalBusiness non vérifié" })
    } catch {
      issues.push({ publicUrl, issue: "JSON-LD invalide" })
    }
  }

  const expectedLanguage = pathname.startsWith("/en") ? "en" : "fr-MA"
  if (pageResponse.headers.get("content-language") !== expectedLanguage) {
    issues.push({ publicUrl, issue: `Content-Language incorrect (${pageResponse.headers.get("content-language")})` })
  }

  for (const match of html.matchAll(/<a\b[^>]*>/gi)) {
    const href = attr(match[0], "href")
    if (!href || href.startsWith("#") || /^(mailto:|tel:|javascript:)/i.test(href)) continue
    try {
      const target = new URL(href, publicUrl)
      if (["www.nemsimedia.ma", "nemsimedia.ma"].includes(target.hostname)) internalTargets.add(target.pathname)
    } catch {
      issues.push({ publicUrl, issue: `Lien invalide: ${href}` })
    }
  }

  pages.push({ publicUrl, title, description, schemaTypes })
}

for (const field of ["title", "description"]) {
  const values = new Map()
  for (const page of pages) {
    if (!page[field]) continue
    const matches = values.get(page[field]) || []
    matches.push(page.publicUrl)
    values.set(page[field], matches)
  }
  for (const [value, matches] of values) {
    if (matches.length > 1) issues.push({ publicUrl: matches.join(", "), issue: `${field} dupliqué: ${value}` })
  }
}

const socialImageStatuses = {}
for (const imagePath of socialImages) {
  const imageResponse = await fetch(`${origin}${imagePath}`)
  socialImageStatuses[imagePath] = imageResponse.status
  if (!imageResponse.ok || !imageResponse.headers.get("content-type")?.startsWith("image/")) {
    issues.push({ publicUrl: `${publicOrigin}${imagePath}`, issue: `Image OG invalide (${imageResponse.status})` })
  }
}

for (const pathname of internalTargets) {
  if (pathname.startsWith("/_next/") || pathname.startsWith("/api/")) continue
  const targetResponse = await fetch(`${origin}${pathname}`, { redirect: "manual" })
  if (targetResponse.status >= 400) issues.push({ publicUrl: `${publicOrigin}${pathname}`, issue: `Lien interne HTTP ${targetResponse.status}` })
}

console.log(JSON.stringify({ routes: urls.length, pages: pages.length, internalTargets: internalTargets.size, ogStatus: socialImageStatuses["/api/og"], socialImageStatuses, issues, issueCount: issues.length }, null, 2))
if (issues.length) process.exitCode = 1
