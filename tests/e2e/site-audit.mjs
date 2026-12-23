#!/usr/bin/env node
/**
 * Audit E2E Playwright — Nemsi Media (build de production local)
 *
 * - Parcourt toutes les URL du sitemap en desktop (1440x900) et mobile (390x844)
 * - Vérifie HTTP, console, requêtes, images, liens, SEO on-page, JSON-LD,
 *   débordements horizontaux, textes coupés, menus, langue, FAQ, formulaires.
 * - Bloque analytics et pixel Meta pour ne pas fausser les statistiques.
 * - N'envoie rien réellement (window.open intercepté, wa.me bloqué).
 *
 * Usage : npm run build && npm run test:e2e
 * Options env : E2E_BASE_URL (défaut http://localhost:3000)
 */
import fs from "node:fs"
import path from "node:path"
import { spawn } from "node:child_process"
import { chromium, request } from "playwright"

const ROOT = process.cwd()
const BASE = (process.env.E2E_BASE_URL || "http://localhost:3000").replace(/\/$/, "")
const SITE = "https://www.nemsimedia.ma"
const OUT = path.join(ROOT, "reports", "e2e-report")
const SHOTS = path.join(OUT, "screenshots")
const VIEWPORTS = {
  desktop: { width: 1440, height: 900 },
  mobile: { width: 390, height: 844 },
}
const CONCURRENCY = Number(process.env.E2E_CONCURRENCY || 4)

const BLOCKED_PATTERNS = [
  /connect\.facebook\.net/i,
  /(^|\.)facebook\.com/i,
  /facebook\.net/i,
  /google-analytics\.com/i,
  /googletagmanager\.com/i,
  /analytics\.google\.com/i,
  /doubleclick\.net/i,
  /clarity\.ms/i,
  /wa\.me/i,
]
const isBlockedUrl = (url = "") => BLOCKED_PATTERNS.some((re) => re.test(url))

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const slug = (value) => value.replace(/^\/+/, "").replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "root"

async function pool(items, limit, fn) {
  const results = new Array(items.length)
  let cursor = 0
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (cursor < items.length) {
      const index = cursor++
      results[index] = await fn(items[index], index)
    }
  })
  await Promise.all(workers)
  return results
}

async function ensureServer() {
  try {
    const res = await fetch(`${BASE}/fr`, { signal: AbortSignal.timeout(5000) })
    if (res.ok) return null
  } catch {
    /* démarrage nécessaire */
  }
  if (!fs.existsSync(path.join(ROOT, ".next", "BUILD_ID"))) {
    throw new Error("Build de production introuvable. Lancez `npm run build` avant `npm run test:e2e`.")
  }
  const port = new URL(BASE).port || "3000"
  const child = spawn(process.execPath, [path.join(ROOT, "node_modules", "next", "dist", "bin", "next"), "start", "-p", port], {
    cwd: ROOT,
    stdio: "ignore",
    windowsHide: true,
  })
  for (let i = 0; i < 80; i++) {
    await sleep(500)
    try {
      const res = await fetch(`${BASE}/fr`, { signal: AbortSignal.timeout(3000) })
      if (res.ok) return child
    } catch {
      /* en cours */
    }
  }
  child.kill()
  throw new Error(`Serveur de production non joignable sur ${BASE}`)
}

async function createContext(browser, viewport, extraInit) {
  const ctx = await browser.newContext({ viewport, locale: "fr-FR", ignoreHTTPSErrors: true })
  await ctx.route("**/*", (route) => {
    const url = route.request().url()
    if (isBlockedUrl(url)) {
      blockedStats.add(url)
      return route.abort()
    }
    return route.continue()
  })
  if (extraInit) await ctx.addInitScript(extraInit)
  return ctx
}

const blockedStats = new Set()
let ignoredConsoleFromBlocked = 0

async function auditPage(browser, urlPath, viewportName) {
  const viewport = VIEWPORTS[viewportName]
  const ctx = await createContext(browser, viewport)
  const page = await ctx.newPage()
  const consoleErrors = []
  const pageErrors = []
  const failedRequests = []
  const badResponses = []
  const ignoreConsole = (text = "", location = "") => {
    if (isBlockedUrl(location) || isBlockedUrl(text)) { ignoredConsoleFromBlocked++; return true }
    return false
  }
  page.on("console", (msg) => {
    if (msg.type() !== "error") return
    const location = msg.location()?.url || ""
    const text = msg.text()
    if (ignoreConsole(text, location)) return
    consoleErrors.push({ text: text.slice(0, 400), location })
  })
  page.on("pageerror", (err) => pageErrors.push(String(err?.message || err).slice(0, 400)))
  page.on("requestfailed", (req) => {
    const url = req.url()
    const error = req.failure()?.errorText || "unknown"
    if (isBlockedUrl(url) || error === "net::ERR_ABORTED") return
    failedRequests.push({ url, error })
  })
  page.on("response", (res) => {
    if (res.status() >= 400) badResponses.push({ url: res.url(), status: res.status() })
  })

  let status = 0
  let finalUrl = ""
  try {
    const response = await page.goto(`${BASE}${urlPath}`, { waitUntil: "load", timeout: 45000 })
    status = response?.status() || 0
    finalUrl = page.url()
  } catch (error) {
    consoleErrors.push({ text: `Navigation échouée: ${error.message}`, location: "" })
  }

  let data = null
  if (status === 200) {
    // Neutralise content-visibility pour mesurer tout le document (test uniquement).
    await page.addStyleTag({
      content: ".nm-clients,.nm-services,.nm-solutions,.nm-capabilities,.nm-work,.nm-quotes,.nm-home-insights,.nm-faq,.nm-contact{content-visibility:visible !important}",
    }).catch(() => {})
    await page.evaluate(async () => {
      const step = Math.max(700, Math.floor(window.innerHeight * 0.8))
      const height = document.documentElement.scrollHeight
      for (let y = 0; y <= height; y += step) {
        window.scrollTo(0, y)
        await new Promise((r) => setTimeout(r, 30))
      }
      window.scrollTo(0, document.documentElement.scrollHeight)
      await new Promise((r) => setTimeout(r, 120))
      for (const img of document.images) img.loading = "eager"
      await Promise.all([...document.images].map((img) => img.complete ? null : new Promise((resolve) => {
        img.addEventListener("load", resolve, { once: true })
        img.addEventListener("error", resolve, { once: true })
        setTimeout(resolve, 3500)
      })))
      window.scrollTo(0, 0)
      await new Promise((r) => setTimeout(r, 80))
    })
    data = await page.evaluate(() => {
      const abs = (value) => new URL(value, location.href).href
      const jsonLd = [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => s.textContent || "")
      const images = [...document.images].map((img) => ({
        src: img.currentSrc || img.src,
        complete: img.complete,
        naturalWidth: img.naturalWidth,
        hasAlt: img.hasAttribute("alt"),
        alt: img.getAttribute("alt"),
      }))
      const anchors = [...document.querySelectorAll("a[href]")].map((a) => ({
        raw: a.getAttribute("href") || "",
        abs: a.href,
        target: a.getAttribute("target") || "",
        rel: a.getAttribute("rel") || "",
        text: (a.innerText || "").replace(/\s+/g, " ").trim().slice(0, 90),
      }))
      const ids = [...document.querySelectorAll("[id]")].map((el) => el.id)

      // Débordement horizontal du document
      const de = document.documentElement
      const overflow = { scrollWidth: de.scrollWidth, clientWidth: de.clientWidth, offenders: [] }
      if (de.scrollWidth > de.clientWidth + 1) {
        for (const el of document.querySelectorAll("body *")) {
          if (overflow.offenders.length >= 8) break
          const cs = getComputedStyle(el)
          if (cs.display === "none" || cs.position === "fixed") continue
          if (el.closest("[hidden]")) continue
          const r = el.getBoundingClientRect()
          if (r.width < 1 || (r.right <= window.innerWidth + 1 && r.left >= -1)) continue
          let p = el.parentElement
          let inScroller = false
          while (p && p !== document.body) {
            const pc = getComputedStyle(p)
            if (/(auto|scroll)/.test(pc.overflowX) || /(auto|scroll)/.test(pc.overflowY)) { inScroller = true; break }
            p = p.parentElement
          }
          if (inScroller) continue
          overflow.offenders.push({
            tag: el.tagName.toLowerCase(),
            cls: String(el.className || "").slice(0, 80),
            left: Math.round(r.left),
            right: Math.round(r.right),
            text: (el.innerText || "").replace(/\s+/g, " ").slice(0, 80),
          })
        }
      }

      // Textes coupés : overflow hidden/clip sur l'élément ou un ancêtre, nowrap débordant.
      const clipIssues = []
      const seen = new Set()
      const selectors = "h1,h2,h3,h4,h5,h6,p,a,span,li,button,label,legend,summary,small,strong,em,dt,dd,td,th,figcaption,blockquote"
      const isClipping = (v) => v === "hidden" || v === "clip"
      const isScroller = (v) => v === "auto" || v === "scroll"
      for (const el of document.querySelectorAll(selectors)) {
        if (clipIssues.length >= 30) break
        if (el.closest('[aria-hidden="true"], .sr-only, script, style, noscript, template, [hidden]')) continue
        const text = (el.innerText || "").replace(/\s+/g, " ").trim()
        if (!text) continue
        const cs = getComputedStyle(el)
        const r = el.getBoundingClientRect()
        if (cs.display === "none" || cs.visibility === "hidden" || Number(cs.opacity) === 0 || r.width < 2 || r.height < 2) continue
        const clampRaw = cs.webkitLineClamp || cs.lineClamp
        const lineClamp = clampRaw && clampRaw !== "none" && clampRaw !== "0"
        const push = (issue) => {
          const key = `${issue.type}|${text.slice(0, 40)}|${Math.round(r.top + window.scrollY)}`
          if (seen.has(key)) return
          seen.add(key)
          clipIssues.push({ ...issue, tag: el.tagName.toLowerCase(), cls: String(el.className || "").slice(0, 80), text: text.slice(0, 90), top: Math.round(r.top + window.scrollY) })
        }
        const inScroller = (() => {
          let p = el.parentElement
          while (p && p !== document.body) {
            const pc = getComputedStyle(p)
            if (isScroller(pc.overflowX) || isScroller(pc.overflowY)) return true
            p = p.parentElement
          }
          return false
        })()
        if (!lineClamp && !inScroller) {
          if (isClipping(cs.overflowX) && el.scrollWidth > el.clientWidth + 2) {
            push({ type: cs.textOverflow === "ellipsis" ? "ellipsis" : "own-x", scrollWidth: el.scrollWidth, clientWidth: el.clientWidth })
          }
          if (isClipping(cs.overflowY) && el.scrollHeight > el.clientHeight + 2 && cs.textOverflow !== "ellipsis") {
            push({ type: "own-y", scrollHeight: el.scrollHeight, clientHeight: el.clientHeight })
          }
        }
        // Ancêtre qui coupe
        let p = el.parentElement
        while (p && p !== document.body && p !== document.documentElement) {
          const pc = getComputedStyle(p)
          if (isScroller(pc.overflowX) || isScroller(pc.overflowY)) break
          if (isClipping(pc.overflowX) || isClipping(pc.overflowY)) {
            const pr = p.getBoundingClientRect()
            const cutX = isClipping(pc.overflowX) && (r.right > pr.right + 2 || r.left < pr.left - 2)
            const cutY = isClipping(pc.overflowY) && (r.bottom > pr.bottom + 2 || r.top < pr.top - 2)
            if (cutX || cutY) {
              const pClampRaw = pc.webkitLineClamp || pc.lineClamp
              const pClamp = pClampRaw && pClampRaw !== "none" && pClampRaw !== "0"
              push({ type: pClamp ? "line-clamp" : "ancestor-clip", ancestor: `${p.tagName.toLowerCase()}.${String(p.className || "").slice(0, 50)}` })
              break
            }
          }
          p = p.parentElement
        }
        // Texte nowrap débordant de sa carte / conteneur
        if (cs.whiteSpace === "nowrap" && cs.position !== "absolute" && cs.position !== "fixed") {
          const box = el.closest("article, li, td, th, .nm-service-card, .nm-guide__card, .nm-quote-aside li, .nm-work__item")
          if (box) {
            const br = box.getBoundingClientRect()
            if (r.right > br.right + 2 || r.left < br.left - 2) {
              push({ type: "nowrap-overflow", box: `${box.tagName.toLowerCase()}.${String(box.className || "").slice(0, 40)}` })
            }
          }
        }
      }

      const forms = {
        hasQuoteForm: Boolean(document.querySelector("form.nm-quote")),
        hasContactForm: Boolean(document.querySelector(".nm-contact form")),
      }

      return {
        title: document.title,
        metaDescription: document.querySelector('meta[name="description"]')?.getAttribute("content") || "",
        h1s: [...document.querySelectorAll("h1")].map((h) => (h.innerText || "").replace(/\s+/g, " ").trim()),
        canonical: document.querySelector('link[rel="canonical"]')?.getAttribute("href") || "",
        hreflangs: [...document.querySelectorAll('link[rel="alternate"][hreflang]')].map((l) => ({
          lang: l.getAttribute("hreflang"),
          href: l.getAttribute("href"),
        })),
        htmlLang: document.documentElement.lang,
        jsonLd,
        images,
        anchors,
        ids,
        overflow,
        clipIssues,
        forms,
        bodyTextLength: (document.body.innerText || "").length,
        expectedAbsPrefix: abs("/"),
      }
    })
  }

  const result = { urlPath, viewportName, status, finalUrl, consoleErrors, pageErrors, failedRequests, badResponses, data }
  await ctx.close()
  return result
}

function buildExpectedHreflangs(urlPaths) {
  const set = new Set(urlPaths)
  const map = new Map()
  for (const urlPath of urlPaths) {
    const localized = urlPath.replace(/^\/(fr|en)(?=\/|$)/, "")
    const frPath = `/fr${localized}`
    const enPath = `/en${localized}`
    const hasFr = set.has(frPath)
    const hasEn = set.has(enPath)
    const expected = {}
    if (hasFr) expected["fr-MA"] = `${SITE}${frPath}`
    if (hasEn) expected.en = `${SITE}${enPath}`
    expected["x-default"] = `${SITE}${hasFr ? frPath : enPath}`
    map.set(urlPath, expected)
  }
  return map
}

const bugs = []
const warnings = []
const warningKeys = new Set()
const pageResults = []

function addBug(bug) {
  bugs.push({ id: `BUG-${String(bugs.length + 1).padStart(3, "0")}`, ...bug })
}

function addWarning(warning) {
  const url = (warning.url || "").trim()
  const key = `${warning.category}|${warning.message}|${url}`
  if (warningKeys.has(key)) return
  warningKeys.add(key)
  warnings.push(warning)
}

function evaluatePageResult(result, expectedHreflangs) {
  const { urlPath, viewportName, status, finalUrl, consoleErrors, pageErrors, failedRequests, badResponses, data } = result
  const ctx = { url: urlPath, viewport: viewportName }
  const pageBug = (severity, category, message, detail = null) => addBug({ severity, category, message, detail, ...ctx })
  const add = (severity, category, message, detail = null) => pageBug(severity, category, message, detail)

  if (status !== 200) add("critique", "http", `Statut HTTP ${status} au lieu de 200`)
  if (status === 200 && finalUrl) {
    const finalPath = new URL(finalUrl).pathname
    if (finalPath !== urlPath) add("moyenne", "redirection", `URL finale inattendue : ${finalPath}`)
  }
  if (!data) {
    pageResults.push({ ...result, failures: bugs.filter((b) => b.url === urlPath && b.viewport === viewportName).length })
    return
  }

  if (!data.title.trim()) add("élevée", "seo-title", "Balise <title> absente ou vide")
  else if (data.title.length > 60) addWarning({ category: "seo-title", message: `Titre > 60 caractères (${data.title.length})`, ...ctx, detail: data.title })
  if (!data.metaDescription.trim()) add("élevée", "seo-description", "Meta description absente ou vide")
  else if (data.metaDescription.length > 160) addWarning({ category: "seo-description", message: `Meta description > 160 caractères (${data.metaDescription.length})`, ...ctx, detail: data.metaDescription })
  if (data.h1s.length !== 1) add("élevée", "h1", `${data.h1s.length} balise(s) H1 trouvée(s) : ${JSON.stringify(data.h1s).slice(0, 160)}`)

  const expectedCanonical = `${SITE}${urlPath}`
  if (!data.canonical) add("élevée", "canonical", "Balise canonical absente")
  else if (data.canonical !== expectedCanonical) add("élevée", "canonical", `Canonical incorrecte : ${data.canonical} (attendu ${expectedCanonical})`)

  const expected = expectedHreflangs.get(urlPath) || {}
  const actual = {}
  for (const alt of data.hreflangs) actual[alt.lang] = alt.href
  for (const [lang, href] of Object.entries(expected)) {
    if (!actual[lang]) add("élevée", "hreflang", `hreflang ${lang} absent (attendu ${href})`)
    else if (actual[lang] !== href) add("élevée", "hreflang", `hreflang ${lang} incorrect : ${actual[lang]} (attendu ${href})`)
  }
  for (const lang of Object.keys(actual)) {
    if (!(lang in expected)) add("élevée", "hreflang", `hreflang inattendu : ${lang} → ${actual[lang]}`)
  }

  const expectedLang = urlPath.startsWith("/en") ? "en" : "fr"
  if (data.htmlLang !== expectedLang) add("moyenne", "lang", `Attribut html lang="${data.htmlLang}" au lieu de "${expectedLang}"`)

  if (data.jsonLd.length === 0) add("élevée", "json-ld", "Aucun bloc JSON-LD trouvé")
  data.jsonLd.forEach((raw, index) => {
    try {
      const parsed = JSON.parse(raw)
      const hasType = (node) => node && typeof node === "object" && (node["@type"] || (Array.isArray(node["@graph"]) && node["@graph"].some((n) => n && n["@type"])))
      if (!parsed || typeof parsed !== "object" || !parsed["@context"] || !hasType(parsed)) {
        add("élevée", "json-ld", `JSON-LD #${index + 1} sans @context ou @type`)
      }
    } catch (error) {
      add("élevée", "json-ld", `JSON-LD #${index + 1} invalide : ${error.message}`)
    }
  })

  if (consoleErrors.length) add("élevée", "console", `${consoleErrors.length} erreur(s) console : ${consoleErrors[0].text.slice(0, 160)}`, consoleErrors.slice(0, 5))
  if (pageErrors.length) add("élevée", "pageerror", `${pageErrors.length} exception(s) JS : ${pageErrors[0].slice(0, 160)}`, pageErrors.slice(0, 5))
  if (failedRequests.length) add("élevée", "requete-echouee", `${failedRequests.length} requête(s) en échec : ${failedRequests[0].url} (${failedRequests[0].error})`, failedRequests.slice(0, 6))
  const localBad = badResponses.filter((r) => r.url.startsWith(BASE) || r.url.includes("nemsimedia.ma"))
  if (localBad.length) add("élevée", "reponse-http", `${localBad.length} ressource(s) locale(s) en erreur HTTP : ${localBad[0].status} ${localBad[0].url}`, localBad.slice(0, 6))

  const brokenImages = data.images.filter((img) => !img.complete || (img.naturalWidth === 0 && !/\.svg(\?|$)/i.test(img.src)))
  if (brokenImages.length) add("élevée", "image-cassee", `${brokenImages.length} image(s) cassée(s) : ${brokenImages[0].src}`, brokenImages.map((i) => i.src).slice(0, 6))
  const missingAlt = data.images.filter((img) => !img.hasAlt)
  if (missingAlt.length) add("moyenne", "image-alt", `${missingAlt.length} image(s) sans attribut alt`, missingAlt.map((i) => i.src).slice(0, 6))

  if (data.overflow.scrollWidth > data.overflow.clientWidth + 1) {
    add("élevée", "overflow-horizontal", `Débordement horizontal : scrollWidth ${data.overflow.scrollWidth}px > clientWidth ${data.overflow.clientWidth}px`, data.overflow.offenders)
  }

  for (const issue of data.clipIssues) {
    const severity = issue.type === "ellipsis" || issue.type === "line-clamp" ? "faible" : "élevée"
    if (severity === "faible") {
      addWarning({ category: "texte-ellipsis", message: `Texte tronqué volontairement (${issue.type}) : « ${issue.text} »`, ...ctx, detail: issue })
    } else {
      add(severity, "texte-coupe", `Texte coupé (${issue.type}) : « ${issue.text} » dans ${issue.ancestor || issue.box || issue.cls}`, issue)
    }
  }

  // Ancres internes de page (#id)
  for (const anchor of data.anchors) {
    const raw = anchor.raw.trim()
    if (!raw) { add("élevée", "lien", "Lien <a href=\"\"> vide"); continue }
    if (raw.startsWith("#")) {
      const id = raw.slice(1)
      if (id && !data.ids.includes(id)) add("élevée", "ancre-cassee", `Ancre #${id} introuvable sur la page`)
    }
    if (raw.startsWith("mailto:") && !/^[^@\s]+@[^@\s]+\.[^@\s]+/.test(raw.slice(7).split("?")[0])) {
      add("moyenne", "lien", `Lien mailto invalide : ${raw}`)
    }
    if (raw.startsWith("tel:") && !/^tel:\+?\d[\d\s.\-]{6,}$/.test(raw)) {
      add("moyenne", "lien", `Lien tel invalide : ${raw}`)
    }
  }

  const failures = bugs.filter((b) => b.url === urlPath && b.viewport === viewportName).length
  pageResults.push({
    urlPath,
    viewportName,
    status,
    title: data.title,
    titleLength: data.title.length,
    descriptionLength: data.metaDescription.length,
    h1Count: data.h1s.length,
    canonicalOk: data.canonical === expectedCanonical,
    hreflangOk: Object.keys(expected).every((k) => actual[k] === expected[k]) && Object.keys(actual).every((k) => k in expected),
    jsonLdCount: data.jsonLd.length,
    images: data.images.length,
    brokenImages: brokenImages.length,
    consoleErrors: consoleErrors.length,
    overflow: data.overflow.scrollWidth > data.overflow.clientWidth + 1,
    clipIssues: data.clipIssues.filter((i) => i.type !== "ellipsis" && i.type !== "line-clamp").length,
    anchors: data.anchors,
    ids: data.ids,
    failures,
  })
}

/* -------------------------------------------------------------------------- */
/* Vérification des liens (interne + externe)                                 */
/* -------------------------------------------------------------------------- */

async function checkLinks(allResults) {
  const internalTargets = new Map() // localPath -> { sources:Set, hashLinks:[] }
  const externalTargets = new Map() // url -> { sources:Set }
  const hashChecks = []
  const idsByPath = new Map()
  for (const r of allResults) {
    if (r.data?.ids) idsByPath.set(r.urlPath, new Set(r.data.ids))
  }
  for (const r of allResults) {
    if (!r.data) continue
    for (const anchor of r.data.anchors) {
      const raw = anchor.raw.trim()
      if (!raw || raw.startsWith("#") || /^(mailto:|tel:|javascript:|data:)/i.test(raw)) continue
      let url
      try { url = new URL(raw, `${BASE}${r.urlPath}`) } catch {
        addBug({ severity: "élevée", category: "lien-invalide", message: `URL de lien invalide : ${raw}`, url: r.urlPath, viewport: r.viewportName })
        continue
      }
      const localHost = ["www.nemsimedia.ma", "nemsimedia.ma", new URL(BASE).hostname].includes(url.hostname)
      if (localHost) {
        const localPath = url.pathname + url.search
        const entry = internalTargets.get(localPath) || { sources: new Set(), hash: url.hash ? [{ path: r.urlPath, viewport: r.viewportName, hash: url.hash }] : [] }
        entry.sources.add(`${r.viewportName}:${r.urlPath}`)
        if (url.hash) entry.hash.push({ path: r.viewportName, source: r.urlPath, hash: url.hash })
        internalTargets.set(localPath, entry)
        if (url.hash) hashChecks.push({ targetPath: url.pathname, hash: url.hash, sourceUrl: r.urlPath, viewport: r.viewportName })
      } else if (/^https?:$/.test(url.protocol)) {
        const target = url.href
        const entry = externalTargets.get(target) || { sources: new Set() }
        entry.sources.add(`${r.viewportName}:${r.urlPath}`)
        externalTargets.set(target, entry)
      }
    }
  }

  const internalBroken = []
  await pool([...internalTargets.entries()], 6, async ([target, info]) => {
    if (target.startsWith("/api/og") || target.startsWith("/api/")) return
    try {
      const res = await fetch(`${BASE}${target}`, { redirect: "follow", signal: AbortSignal.timeout(20000) })
      await res.body?.cancel().catch(() => {})
      if (res.status >= 400) {
        internalBroken.push({ target, status: res.status, sources: [...info.sources] })
      }
    } catch (error) {
      internalBroken.push({ target, status: `erreur ${error.message}`, sources: [...info.sources] })
    }
  })
  for (const broken of internalBroken) {
    addBug({
      severity: "élevée",
      category: "lien-interne-casse",
      message: `Lien interne cassé : ${broken.target} (HTTP ${broken.status})`,
      detail: { target: broken.target, status: broken.status, pages: broken.sources.slice(0, 8), occurrences: broken.sources.length },
      url: broken.sources[0]?.split(":")[1] || "-",
      viewport: broken.sources[0]?.split(":")[0] || "-",
    })
  }

  // Ancres internes inter-pages (#id)
  for (const check of hashChecks) {
    const ids = idsByPath.get(check.targetPath)
    const id = decodeURIComponent(check.hash.slice(1))
    if (ids && id && !ids.has(id)) {
      addBug({
        severity: "élevée",
        category: "ancre-cassee",
        message: `Ancre ${check.hash} introuvable sur ${check.targetPath}`,
        url: check.sourceUrl,
        viewport: check.viewport,
      })
    }
  }

  // Liens externes
  const externalResults = []
  await pool([...externalTargets.entries()], 6, async ([target, info]) => {
    const firstSource = info.sources.values().next().value || ""
    const splitAt = firstSource.indexOf(":")
    const viewport = splitAt >= 0 ? firstSource.slice(0, splitAt) : "-"
    const sourceUrl = splitAt >= 0 ? firstSource.slice(splitAt + 1) : "-"
    const sources = [...info.sources]
    if (/^https:\/\/wa\.me\//.test(target)) {
      const valid = /^https:\/\/wa\.me\/212645288216(\?|$)/.test(target) && (!target.includes("?") || Boolean(new URL(target).searchParams.get("text")))
      externalResults.push({ target, status: valid ? "format WhatsApp valide" : "format WhatsApp invalide", ok: valid, occurrences: info.sources.size })
      if (!valid) {
        addBug({ severity: "moyenne", category: "lien-externe-casse", message: `Lien WhatsApp invalide : ${target}`, detail: { target, pages: sources.slice(0, 8) }, url: sourceUrl, viewport })
      }
      return
    }
    const targetHost = new URL(target).hostname.replace(/^www\./, "")
    try {
      const res = await fetch(target, {
        redirect: "follow",
        signal: AbortSignal.timeout(15000),
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0 Safari/537.36",
          Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        },
      })
      const status = res.status
      const finalUrl = res.url || target
      await res.body?.cancel().catch(() => {})
      const finalHost = new URL(finalUrl).hostname.replace(/^www\./, "")
      const externalRedirect = finalHost !== targetHost
      const ok = status < 400 && !externalRedirect
      externalResults.push({ target, status, finalUrl, externalRedirect, ok, occurrences: info.sources.size })
      if (!ok) {
        const detail = { target, status, finalUrl, pages: sources.slice(0, 8), occurrences: info.sources.size }
        if (externalRedirect) {
          addBug({ severity: "moyenne", category: "lien-externe-casse", message: `Lien externe redirigé vers un autre domaine : ${target} → ${finalUrl}`, detail, url: sourceUrl, viewport })
        } else if ([402, 404, 410].includes(status)) {
          addBug({ severity: "moyenne", category: "lien-externe-casse", message: `Lien externe cassé : ${target} (HTTP ${status})`, detail, url: sourceUrl, viewport })
        } else {
          addWarning({ category: "lien-externe", message: `Lien externe en erreur HTTP ${status} (anti-bot possible) : ${target}`, detail })
        }
      }
    } catch (error) {
      const detail = { target, error: error.message, pages: sources.slice(0, 8), occurrences: info.sources.size }
      externalResults.push({ target, status: `injoignable (${String(error.message).slice(0, 60)})`, ok: false, occurrences: info.sources.size })
      addBug({ severity: "moyenne", category: "lien-externe-casse", message: `Lien externe injoignable : ${target} (${String(error.message).slice(0, 80)})`, detail, url: sourceUrl, viewport })
    }
  })
  return { internalCount: internalTargets.size, externalResults }
}

/* -------------------------------------------------------------------------- */
/* Interactions & formulaires                                                 */
/* -------------------------------------------------------------------------- */

const interactionResults = []

function assert(condition, message) {
  if (!condition) throw new Error(message)
}

async function runInteraction(browser, id, name, viewportName, urlPath, fn, options = {}) {
  const ctx = await browser.newContext({ viewport: VIEWPORTS[viewportName], locale: viewportName === "mobile" ? "fr-FR" : "fr-FR", ignoreHTTPSErrors: true })
  const waRequests = []
  await ctx.addInitScript(() => {
    window.__opened = []
    window.open = function (url) { window.__opened.push(String(url)); return null }
  })
  await ctx.route("**/*", (route) => {
    const url = route.request().url()
    if (/^https:\/\/wa\.me\//.test(url)) { waRequests.push(url); return route.abort() }
    if (isBlockedUrl(url)) { blockedStats.add(url); return route.abort() }
    return route.continue()
  })
  const page = await ctx.newPage()
  const errors = []
  page.on("console", (msg) => {
    if (msg.type() !== "error") return
    const loc = msg.location()?.url || ""
    if (isBlockedUrl(loc) || isBlockedUrl(msg.text())) return
    errors.push(msg.text().slice(0, 240))
  })
  page.on("pageerror", (err) => errors.push(`PAGEERROR ${String(err).slice(0, 240)}`))
  const record = (ok, detail) => interactionResults.push({ id, name, viewport: viewportName, url: urlPath, ok, detail })
  let shot = null
  try {
    await page.goto(`${BASE}${urlPath}`, { waitUntil: "load", timeout: 45000 })
    const detail = await fn(page, { waRequests, errors })
    assert(errors.length === 0, `Erreurs console : ${errors.join(" | ")}`)
    assert(waRequests.length === 0, `Requête wa.me réellement émise : ${waRequests.join(", ")}`)
    record(true, detail || "OK")
  } catch (error) {
    shot = `interaction-${slug(id)}-${viewportName}.png`
    await page.screenshot({ path: path.join(SHOTS, shot), fullPage: true }).catch(() => {})
    record(false, error.message)
    addBug({
      severity: viewportName === "desktop" && id.startsWith("nav") ? "élevée" : "élevée",
      category: "interaction",
      message: `${name} : ${error.message}`,
      detail: { testId: id },
      url: urlPath,
      viewport: viewportName,
      screenshot: `screenshots/${shot}`,
    })
  }
  await ctx.close()
}

async function runInteractions(browser) {
  await runInteraction(browser, "menu-desktop", "Menu Services desktop (ouverture, clic extérieur, Échap, navigation)", "desktop", "/fr", async (page) => {
    const trigger = page.locator(".nm-nav__trigger")
    await trigger.click()
    assert(await page.locator("#services-menu").isVisible(), "Le mega-menu ne s'ouvre pas")
    assert((await trigger.getAttribute("aria-expanded")) === "true", "aria-expanded ne passe pas à true")
    const links = await page.locator("#services-menu a").count()
    assert(links >= 15, `Mega-menu incomplet (${links} liens)`)
    await page.mouse.click(720, 500)
    await page.waitForTimeout(150)
    assert(!(await page.locator("#services-menu").isVisible()), "Le mega-menu ne se ferme pas au clic extérieur")
    await trigger.click()
    await page.keyboard.press("Escape")
    await page.waitForTimeout(150)
    assert(!(await page.locator("#services-menu").isVisible()), "Le mega-menu ne se ferme pas avec Échap")
    await trigger.click()
    await page.locator('#services-menu a[href="/fr/services/creation-site-web-maroc"]').click()
    await page.waitForURL("**/fr/services/creation-site-web-maroc", { timeout: 15000 })
    assert((await page.locator("h1").innerText()).includes("Création de site web"), "Navigation mega-menu vers le service échouée")
    assert(!(await page.locator("#services-menu").isVisible()), "Le mega-menu reste ouvert après navigation")
    return `${links} liens, fermeture clic extérieur + Échap, navigation OK`
  })

  await runInteraction(browser, "nav-current", "Lien actif aria-current sur /fr/a-propos", "desktop", "/fr/a-propos", async (page) => {
    const current = await page.locator('.nm-nav__desktop a[aria-current="page"]').innerText()
    assert(current.trim() === "Studio", `aria-current inattendu : ${current}`)
    return "Studio marqué aria-current=page"
  })

  await runInteraction(browser, "menu-mobile", "Menu mobile (ouverture, sous-menu Services, navigation, scroll)", "mobile", "/fr", async (page) => {
    await page.locator(".nm-menu-button").click()
    assert(await page.locator("#mobile-navigation").isVisible(), "Le menu mobile ne s'ouvre pas")
    assert((await page.evaluate(() => document.body.style.overflow)) === "hidden", "Scroll non verrouillé quand le menu est ouvert")
    await page.locator(".nm-mobile-group__btn").click()
    assert(await page.locator("#mobile-services").isVisible(), "Sous-menu Services mobile non visible")
    await page.locator('#mobile-navigation a[href="/fr/a-propos"]').click()
    await page.waitForURL("**/fr/a-propos", { timeout: 15000 })
    await page.waitForTimeout(400)
    assert(!(await page.locator("#mobile-navigation").isVisible()), "Le menu mobile reste visible après navigation")
    assert((await page.evaluate(() => document.body.style.overflow)) === "", "Scroll toujours verrouillé après fermeture")
    return "Ouverture, sous-menu, navigation et déverrouillage OK"
  })

  await runInteraction(browser, "langue-desktop", "Changement de langue FR/EN desktop", "desktop", "/fr/services", async (page) => {
    await page.locator('.nm-lang a[href="/en/services"]').click()
    await page.waitForURL("**/en/services", { timeout: 15000 })
    assert((await page.getAttribute("html", "lang")) === "en", "html lang n'est pas en après bascule")
    assert((await page.locator("h1").innerText()).toLowerCase().includes("digital agency"), "H1 anglais absent")
    await page.locator('.nm-lang a[href="/fr/services"]').click()
    await page.waitForURL("**/fr/services", { timeout: 15000 })
    assert((await page.getAttribute("html", "lang")) === "fr", "html lang n'est pas fr au retour")
    return "FR → EN → FR OK"
  })

  await runInteraction(browser, "langue-mobile", "Changement de langue via menu mobile", "mobile", "/fr/a-propos", async (page) => {
    await page.locator(".nm-menu-button").click()
    await page.locator('.nm-mobile-language a[href="/en/a-propos"]').click()
    await page.waitForURL("**/en/a-propos", { timeout: 15000 })
    await page.waitForTimeout(400)
    assert((await page.getAttribute("html", "lang")) === "en", "html lang n'est pas en")
    assert((await page.locator("h1").innerText()).includes("Small team"), "H1 anglais du Studio absent")
    assert(!(await page.locator("#mobile-navigation").isVisible()), "Menu mobile resté ouvert après bascule langue")
    return "Bascule EN via menu mobile OK"
  })

  await runInteraction(browser, "faq-accueil", "FAQ accueil (ouverture/fermeture, clavier)", "desktop", "/fr", async (page) => {
    const items = page.locator(".nm-faq details")
    const count = await items.count()
    assert(count >= 5, `FAQ incomplète (${count} questions)`)
    const second = items.nth(1)
    assert(!(await second.getAttribute("open")), "La 2e question devrait être fermée initialement")
    await second.locator("summary").click()
    assert((await second.getAttribute("open")) !== null, "La question ne s'ouvre pas au clic")
    await second.locator("summary").press("Enter")
    assert((await second.getAttribute("open")) === null, "La question ne se ferme pas au clavier")
    return `${count} questions, clic + clavier OK`
  })

  await runInteraction(browser, "faq-service", "FAQ page service", "mobile", "/fr/services/creation-site-web-maroc", async (page) => {
    const items = page.locator(".nm-service-faq details")
    const count = await items.count()
    assert(count >= 3, `FAQ service incomplète (${count})`)
    const second = items.nth(1)
    await second.locator("summary").click()
    assert((await second.getAttribute("open")) !== null, "FAQ service ne s'ouvre pas")
    return `${count} questions OK`
  })

  await runInteraction(browser, "cta-accueil", "CTA accueil et header vers /fr/devis", "desktop", "/fr", async (page) => {
    assert((await page.locator('#home a[href="/fr/devis"]').getAttribute("href")) === "/fr/devis", "CTA hero incorrect")
    assert((await page.locator(".nm-nav__cta").first().getAttribute("href")) === "/fr/devis", "CTA header incorrect")
    const secondary = page.locator('#home a[href="#services"]')
    assert((await secondary.getAttribute("href")) === "#services", "Lien Découvrir nos services incorrect")
    assert((await secondary.innerText()).includes("Découvrir nos services"), "Libellé Découvrir nos services absent")
    assert((await page.locator("#services").count()) === 1, "Section #services absente")
    assert((await page.locator("#portfolio").count()) === 0, "Ancienne section #portfolio encore présente")
    await page.locator('#home a[href="/fr/devis"]').click()
    await page.waitForURL("**/fr/devis", { timeout: 15000 })
    assert((await page.locator("h1").innerText()).includes("périmètre clair"), "Page devis non atteinte")
    return "CTA hero + header + ancre services OK"
  })

  await runInteraction(browser, "redirects-projets", "Redirections temporaires /projets et sitemap sans projets", "desktop", "/fr", async (page) => {
    const cases = [
      ["/projets", "/fr"],
      ["/projets/random", "/fr"],
      ["/fr/projets", "/fr"],
      ["/fr/projets/random", "/fr"],
      ["/en/projets", "/en"],
      ["/en/projets/random", "/en"],
    ]
    for (const [source, destination] of cases) {
      const res = await page.request.get(`${BASE}${source}`, { maxRedirects: 0 })
      assert(res.status() === 307, `${source} : statut ${res.status()} au lieu de 307 (redirection temporaire)`)
      const location = res.headers().location || ""
      assert(location === destination, `${source} : redirection vers ${location} au lieu de ${destination}`)
    }
    const sitemapXml = await (await fetch(`${BASE}/sitemap.xml`)).text()
    assert(!/\/projets(?:<|\/|$)/i.test(sitemapXml), "Des URL /projets figurent encore dans le sitemap")
    return `${cases.length} redirections 307 temporaires + sitemap sans /projets`
  })

  await runInteraction(browser, "accueil-sections", "Accueil FR : sections projets/clients retirées, ordre et numérotation 01→05", "desktop", "/fr", async (page) => {
    const forbidden = await page.locator(".nm-clients, #portfolio, .nm-work, .nm-quotes, .nm-capabilities").count()
    assert(forbidden === 0, `Sections projets/clients/tech encore présentes (${forbidden})`)
    const bodyText = await page.locator("body").innerText()
    for (const phrase of ["Des marques nous ont confié", "Projets sélectionnés", "Des projets réels", "La technologie au service de l’idée", "Voir les projets"]) {
      assert(!bodyText.includes(phrase), `Texte retiré encore présent : ${phrase}`)
    }
    const order = await page.evaluate(() => [...document.querySelectorAll("#services, #solutions, .nm-home-insights, .nm-faq, .nm-contact")].map((el) => {
      if (el.id) return el.id
      if (el.classList.contains("nm-home-insights")) return "home-insights"
      if (el.classList.contains("nm-faq")) return "faq"
      if (el.classList.contains("nm-contact")) return "contact"
      return el.className
    }))
    assert(JSON.stringify(order) === JSON.stringify(["services", "solutions", "home-insights", "faq", "contact"]), `Ordre des sections inattendu : ${JSON.stringify(order)}`)
    const numbers = await page.evaluate(() => ["#services .nm-index", "#solutions .nm-index", ".nm-home-insights .nm-index", ".nm-faq .nm-index", ".nm-contact .nm-index"].map((sel) => document.querySelector(sel)?.textContent.trim() || ""))
    assert(JSON.stringify(numbers) === JSON.stringify(["01", "02", "03", "04", "05"]), `Numérotation inattendue : ${JSON.stringify(numbers)}`)
    assert((await page.locator('header a[href*="/projets"], footer a[href*="/projets"]').count()) === 0, "Lien /projets encore présent dans la navigation ou le footer")
    const chromeText = `${await page.locator("header.nm-header").innerText()} ${await page.locator("footer.nm-footer").innerText()}`
    assert(!/\bProjets\b/.test(chromeText), "Mention Projets encore présente dans le menu ou le footer")
    const headings = await page.evaluate(() => ({
      services: document.querySelector("#services h2")?.textContent.trim(),
      solutions: document.querySelector("#solutions h2")?.textContent.trim(),
    }))
    assert(headings.services === "Tous nos services", `Titre services inattendu : ${headings.services}`)
    assert(headings.solutions === "Une solution pensée pour votre activité.", `Titre solutions inattendu : ${headings.solutions}`)
    return "Sections retirées, ordre services→solutions→insights→faq→contact, numéros 01→05 OK"
  })

  await runInteraction(browser, "services-solutions-accueil", "Accueil FR : 16 services en 3 groupes et 3 solutions par métier", "desktop", "/fr", async (page) => {
    const groups = await page.evaluate(() => [...document.querySelectorAll(".nm-service-groups > .nm-service-group")].map((group) => ({
      title: group.querySelector(".nm-service-cluster__title")?.textContent.trim() || "",
      count: group.querySelectorAll(".nm-service-compact").length,
    })))
    const groupTitles = groups.map((g) => g.title)
    assert(JSON.stringify(groupTitles) === JSON.stringify(["Web & Développement", "Marketing & Acquisition", "Brand & Contenu"]), `Groupes services inattendus : ${JSON.stringify(groupTitles)}`)
    assert(JSON.stringify(groups.map((g) => g.count)) === JSON.stringify([7, 5, 4]), `Répartition des services inattendue : ${JSON.stringify(groups.map((g) => g.count))}`)
    const cards = await page.evaluate(() => [...document.querySelectorAll(".nm-service-compact")].map((card) => ({
      href: card.getAttribute("href"),
      title: card.querySelector("h4")?.textContent.trim() || "",
      text: card.querySelector("p")?.textContent.trim() || "",
      link: card.querySelector(".nm-service-compact__link")?.textContent.trim() || "",
    })))
    assert(cards.length === 16, `Cartes services : ${cards.length} au lieu de 16`)
    assert(new Set(cards.map((c) => c.href)).size === 16, "Services en double dans la grille d'accueil")
    assert(cards.every((c) => c.href?.startsWith("/fr/services/") && c.title && c.text && c.link.includes("Découvrir")), "Une carte service est incomplète")
    for (const slug of ["creation-logiciel-windows-maroc", "maintenance-site-web", "backend-api", "creation-site-web-maroc"]) {
      assert(cards.some((c) => c.href === `/fr/services/${slug}`), `Service absent de l'accueil : ${slug}`)
    }
    const solutions = await page.evaluate(() => [...document.querySelectorAll(".nm-solutions__item")].map((item) => ({
      title: item.querySelector("h3")?.textContent.trim() || "",
      text: item.querySelector("p")?.textContent.trim() || "",
      href: item.querySelector("a")?.getAttribute("href") || "",
      link: item.querySelector("a")?.textContent.trim() || "",
    })))
    assert(solutions.length === 3, `Solutions : ${solutions.length} au lieu de 3`)
    assert(JSON.stringify(solutions.map((s) => s.title)) === JSON.stringify(["Location de voitures", "Restaurants et cafés", "Boutiques et marques"]), `Titres solutions inattendus : ${JSON.stringify(solutions.map((s) => s.title))}`)
    assert(solutions[0].href === "/fr/services/application-web-sur-mesure" && solutions[0].text.includes("Flotte en ligne"), "Solution location de voitures incorrecte")
    assert(solutions[1].href === "/fr/services/creation-site-web-maroc" && solutions[1].text.includes("WhatsApp"), "Solution restaurants incorrecte")
    assert(solutions[2].href === "/fr/services/ecommerce-maroc" && solutions[2].text.includes("Boutique en ligne"), "Solution boutiques incorrecte")
    return "3 groupes (7/5/4), 16 services et 3 solutions par métier OK"
  })

  await runInteraction(browser, "accueil-en", "Accueil EN : services, solutions et CTA", "desktop", "/en", async (page) => {
    assert((await page.locator("#services h2").textContent()).trim() === "All our services", "Titre services EN incorrect")
    assert((await page.locator("#services .nm-service-compact").count()) === 16, "Cartes services EN incomplètes")
    assert((await page.locator("#solutions h2").textContent()).trim() === "A solution designed for your business.", "Titre solutions EN incorrect")
    assert((await page.locator(".nm-solutions__item").count()) === 3, "Solutions EN incomplètes")
    const secondary = page.locator('#home a[href="#services"]')
    assert((await secondary.getAttribute("href")) === "#services", "Lien secondaire EN incorrect")
    assert((await secondary.innerText()).includes("Discover our services"), "Libellé Discover our services absent")
    assert((await page.locator('a[href*="/projets"], a[href*="/projects"]').count()) === 0, "Lien projets EN encore présent")
    return "Accueil EN : services 16, solutions 3, CTA Discover our services OK"
  })

  await runInteraction(browser, "article-sources-seo", "Article SEO : lien Google Search Central corrigé", "desktop", "/fr/insights/agence-seo-maroc", async (page) => {
    const fixed = await page.locator('a[href="https://developers.google.com/search/docs/crawling-indexing?hl=fr"]').count()
    const broken = await page.locator('a[href="https://developers.google.com/search/docs/crawling-indexing/indexing?hl=fr"]').count()
    assert(fixed > 0, "Lien corrigé vers Google Search Central absent")
    assert(broken === 0, "Ancien lien Google en 404 encore présent")
    return "Lien Google Search Central 200 présent, ancien lien 404 absent"
  })

  await runInteraction(browser, "cta-whatsapp-service", "CTA WhatsApp page service (href, target, rel)", "mobile", "/fr/services/creation-site-web-maroc", async (page) => {
    const anchor = page.locator(".nm-service-hero a[href^='https://wa.me/212645288216']").first()
    assert(await anchor.count() > 0, "CTA WhatsApp absent du hero service")
    const href = await anchor.getAttribute("href")
    assert(href.startsWith("https://wa.me/212645288216?text="), "URL WhatsApp incorrecte")
    const text = decodeURIComponent(href.split("text=")[1] || "")
    assert(text.includes("Création de sites web"), `Message WhatsApp inattendu : ${text.slice(0, 80)}`)
    assert((await anchor.getAttribute("target")) === "_blank", "target _blank manquant")
    assert(((await anchor.getAttribute("rel")) || "").includes("noopener"), "rel noopener manquant")
    return "Lien WhatsApp, message, target et rel OK"
  })

  // ---------- Formulaire de devis (desktop, flux complet) ----------
  await runInteraction(browser, "devis-desktop", "Formulaire de devis desktop (validation, services, Windows, WhatsApp)", "desktop", "/fr/devis", async (page) => {
    // 1) Soumission vide : validation native
    await page.locator(".nm-quote__submit").click()
    const emptyCheck = await page.evaluate(() => {
      const form = document.querySelector("form.nm-quote")
      return { valid: form.checkValidity(), invalidIds: [...form.querySelectorAll(":invalid")].map((el) => el.id) }
    })
    assert(!emptyCheck.valid && emptyCheck.invalidIds.includes("quote-name"), "La validation native n'empêche pas la soumission vide")
    assert((await page.locator(".nm-quote-prepared").count()) === 0, "Écran préparé affiché sur formulaire vide")
    assert((await page.evaluate(() => window.__opened.length)) === 0, "window.open appelé sur formulaire vide")

    // 2) Email et description invalides
    await page.fill("#quote-name", "Test Audit E2E")
    await page.fill("#quote-phone", "+212600000000")
    await page.fill("#quote-email", "email-invalide")
    await page.fill("#quote-need", "court")
    const invalidCheck = await page.evaluate(() => ({
      email: document.querySelector("#quote-email").checkValidity(),
      need: document.querySelector("#quote-need").checkValidity(),
    }))
    assert(!invalidCheck.email, "Email invalide accepté par la validation native")
    assert(!invalidCheck.need, "Description < 10 caractères acceptée")

    // 3) Champs valides mais aucun service
    await page.fill("#quote-email", "audit@example.com")
    await page.fill("#quote-need", "Projet de test pour vérifier le parcours de devis sans envoi réel.")
    await page.locator(".nm-quote__submit").click()
    await page.waitForTimeout(250)
    const errService = await page.locator(".nm-quote__error").innerText().catch(() => "")
    assert(/service/i.test(errService), `Message d'erreur sans service absent (reçu: ${errService})`)
    assert((await page.evaluate(() => window.__opened.length)) === 0, "window.open appelé sans service")

    // 4) Services + logiciel Windows
    await page.locator('.nm-choice:has-text("Site web premium")').click()
    await page.locator('.nm-choice:has-text("Création de logiciels Windows")').click()
    assert(await page.locator(".nm-quote__software").isVisible(), "Sous-formulaire logiciel Windows non affiché")
    await page.locator(".nm-quote__submit").click()
    await page.waitForTimeout(250)
    const errWindows = await page.locator(".nm-quote__error").innerText().catch(() => "")
    assert(/logiciel Windows/i.test(errWindows), `Erreur type de logiciel Windows absente (reçu: ${errWindows})`)
    await page.locator(".nm-quote__group").first().locator(".nm-choice input").first().check()
    await page.locator(".nm-quote__submit").click()
    await page.waitForTimeout(400)
    assert(await page.locator(".nm-quote-prepared").isVisible(), "Écran « demande préparée » non affiché")
    const opened = await page.evaluate(() => window.__opened.slice())
    assert(opened.length === 1, `window.open appelé ${opened.length} fois`)
    assert(opened[0].startsWith("https://wa.me/212645288216?text="), "URL WhatsApp générée incorrecte")
    const message = new URL(opened[0]).searchParams.get("text") || ""
    assert(message.includes("NOUVELLE DEMANDE DE DEVIS"), "En-tête du message WhatsApp absent")
    assert(message.includes("Test Audit E2E"), "Nom absent du message WhatsApp")
    assert(message.includes("audit@example.com"), "Email absent du message WhatsApp")
    assert(message.includes("Site web premium"), "Service sélectionné absent du message")
    assert(message.includes("Création de logiciels Windows"), "Service Windows absent du message")
    assert(message.includes("sans envoi réel"), "Description absente du message")
    const events = await page.evaluate(() => (window.dataLayer || []).map((entry) => entry && entry.length !== undefined ? Array.from(entry)[1] : entry?.event).filter((x) => typeof x === "string"))
    assert(events.includes("devis_view"), "Événement devis_view non poussé")
    assert(events.includes("devis_form_submit"), "Événement devis_form_submit non poussé")
    assert(events.includes("generate_lead"), "Événement generate_lead non poussé")
    const fbqLead = await page.evaluate(() => Boolean(window.fbq && (window.fbq.queue || []).some((call) => call && call[0] === "track" && call[1] === "Lead")))
    assert(fbqLead, "Événement Meta Lead non mis en file fbq")
    // 5) Retour au formulaire
    await page.getByRole("button", { name: "Modifier ma demande" }).click()
    assert(await page.locator("form.nm-quote").isVisible(), "Impossible de revenir au formulaire")
    return "Validation native, erreurs service/Windows, URL WhatsApp, événements GA4/Meta et retour formulaire OK"
  })

  // ---------- Devis mobile (flux standard) ----------
  await runInteraction(browser, "devis-mobile", "Formulaire de devis mobile (flux standard)", "mobile", "/fr/devis", async (page) => {
    await page.fill("#quote-name", "Test Mobile")
    await page.fill("#quote-phone", "+212611223344")
    await page.fill("#quote-email", "mobile@example.com")
    await page.locator('.nm-choice:has-text("Site web premium")').click()
    await page.fill("#quote-need", "Demande de test mobile pour valider le parcours sans envoi.")
    await page.locator(".nm-quote__submit").click()
    await page.waitForTimeout(400)
    assert(await page.locator(".nm-quote-prepared").isVisible(), "Écran préparé non affiché sur mobile")
    const opened = await page.evaluate(() => window.__opened.slice())
    assert(opened.length === 1 && opened[0].startsWith("https://wa.me/212645288216?text="), "URL WhatsApp mobile incorrecte")
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1)
    assert(!overflow, "Débordement horizontal sur l'écran de confirmation devis mobile")
    return "Parcours mobile et URL WhatsApp OK"
  })

  // ---------- Contact FR desktop & mobile ----------
  const contactTest = (viewportName, id) => runInteraction(browser, id, `Formulaire de contact ${viewportName}`, viewportName, "/fr/contact", async (page) => {
    await page.locator(".nm-contact button[type='submit']").click()
    const validity = await page.evaluate(() => document.querySelector(".nm-contact form").checkValidity())
    assert(!validity, "Le formulaire de contact vide passe la validation")
    assert((await page.evaluate(() => window.__opened.length)) === 0, "window.open appelé sur formulaire vide")
    await page.fill('.nm-contact input[name="name"]', "Test Audit")
    await page.fill('.nm-contact input[name="phone"]', "+212600000000")
    await page.fill('.nm-contact textarea[name="message"]', "Message de test pour vérifier le lien WhatsApp sans envoi.")
    await page.locator(".nm-contact button[type='submit']").click()
    await page.waitForTimeout(300)
    const opened = await page.evaluate(() => window.__opened.slice())
    assert(opened.length === 1, `window.open appelé ${opened.length} fois`)
    assert(opened[0].startsWith("https://wa.me/212645288216?text="), "URL WhatsApp contact incorrecte")
    const message = new URL(opened[0]).searchParams.get("text") || ""
    assert(message.includes("Bonjour, je souhaite discuter d’un projet."), "Intro du message contact absente")
    assert(message.includes("Test Audit") && message.includes("+212600000000") && message.includes("Message de test"), "Champs absents du message contact")
    const events = await page.evaluate(() => (window.dataLayer || []).map((entry) => entry && entry.length !== undefined ? Array.from(entry)[1] : entry?.event).filter((x) => typeof x === "string"))
    assert(events.includes("generate_lead"), "Événement generate_lead absent (contact)")
    return "Validation, URL WhatsApp et événement generate_lead OK"
  })
  await contactTest("desktop", "contact-desktop")
  await contactTest("mobile", "contact-mobile")

  await runInteraction(browser, "contact-en-mobile", "Formulaire de contact EN mobile", "mobile", "/en/contact", async (page) => {
    await page.fill('.nm-contact input[name="name"]', "Test Audit")
    await page.fill('.nm-contact input[name="phone"]', "+212600000000")
    await page.fill('.nm-contact textarea[name="message"]', "English test message for the contact flow.")
    await page.locator(".nm-contact button[type='submit']").click()
    await page.waitForTimeout(300)
    const opened = await page.evaluate(() => window.__opened.slice())
    assert(opened.length === 1 && opened[0].startsWith("https://wa.me/212645288216?text="), "URL WhatsApp EN incorrecte")
    const message = new URL(opened[0]).searchParams.get("text") || ""
    assert(message.includes("Hello, I’d like to discuss a project."), "Message EN incorrect")
    return "Formulaire contact EN OK"
  })

  await runInteraction(browser, "devis-en", "Formulaire de devis EN (libellés + flux)", "desktop", "/en/devis", async (page) => {
    assert((await page.locator(".nm-quote__submit").innerText()).includes("Send via WhatsApp"), "Bouton devis EN incorrect")
    await page.fill("#quote-name", "Test EN")
    await page.fill("#quote-phone", "+212600000000")
    await page.fill("#quote-email", "en@example.com")
    await page.locator('.nm-choice:has-text("Premium website")').click()
    await page.fill("#quote-need", "English quote request for the automated audit without sending.")
    await page.locator(".nm-quote__submit").click()
    await page.waitForTimeout(400)
    assert(await page.locator(".nm-quote-prepared").isVisible(), "Écran préparé EN non affiché")
    const opened = await page.evaluate(() => window.__opened.slice())
    const message = new URL(opened[0]).searchParams.get("text") || ""
    assert(message.includes("NEW QUOTE REQUEST"), "En-tête EN du message absente")
    return "Devis EN OK"
  })
}

/* -------------------------------------------------------------------------- */
/* Rapport HTML                                                               */
/* -------------------------------------------------------------------------- */

const esc = (value = "") => String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]))

function buildBugsMarkdown(meta, groupedBugs, warnings) {
  const lines = []
  lines.push("# Bugs — audit E2E Nemsi Media", "")
  lines.push(`- Date : ${meta.date}`)
  lines.push(`- URL de base : ${meta.base}`)
  lines.push(`- Build : ${meta.buildId || "inconnu"}`)
  lines.push(`- Pages testées : ${meta.pages} URL × 2 viewports (${meta.checks} tests de page)`)
  lines.push(`- Bugs : ${meta.bugCount} (critique ${meta.bySeverity.critique}, élevée ${meta.bySeverity["élevée"]}, moyenne ${meta.bySeverity.moyenne}, faible ${meta.bySeverity.faible})`)
  lines.push("")
  for (const severity of ["critique", "élevée", "moyenne", "faible"]) {
    const group = groupedBugs.filter((g) => g.severity === severity)
    lines.push(`## Gravité ${severity} (${group.length} type(s), ${group.reduce((sum, g) => sum + g.count, 0)} occurrence(s))`, "")
    if (!group.length) { lines.push("- Aucun", ""); continue }
    for (const g of group) {
      lines.push(`- **[${g.category}] ${g.message}**`)
      lines.push(`  - occurrences : ${g.count} — ex. ${g.urls.slice(0, 4).join(", ")}`)
      if (g.screenshots.length) lines.push(`  - captures : ${g.screenshots.slice(0, 3).join(", ")}`)
    }
    lines.push("")
  }
  lines.push(`## Avertissements (${warnings.length})`, "")
  const warnGroups = new Map()
  for (const w of warnings) {
    const key = `${w.category}|${w.message}`
    const entry = warnGroups.get(key) || { category: w.category, message: w.message, count: 0, urls: [] }
    entry.count++
    if (w.url && entry.urls.length < 4) entry.urls.push(`${w.viewport || ""}:${w.url}`)
    warnGroups.set(key, entry)
  }
  for (const w of warnGroups.values()) lines.push(`- [${w.category}] ${w.message} (${w.count}) — ${w.urls.join(", ")}`)
  return lines.join("\n")
}

function buildHtmlReport(meta, groupedBugs, pageResults, interactionResults, warnings, linkSummary) {
  const sevColor = { critique: "#b42318", "élevée": "#d97706", moyenne: "#7c3aed", faible: "#64748b" }
  const badge = (ok) => ok ? '<span class="ok">OK</span>' : '<span class="ko">KO</span>'
  const bugsRows = groupedBugs.map((g) => `
    <tr>
      <td><span class="sev" style="background:${sevColor[g.severity]}">${esc(g.severity)}</span></td>
      <td><code>${esc(g.category)}</code></td>
      <td><strong>${esc(g.message)}</strong>${g.detail ? `<details><summary>Détail</summary><pre>${esc(JSON.stringify(g.detail, null, 1))}</pre></details>` : ""}</td>
      <td>${g.count}</td>
      <td>${g.urls.slice(0, 5).map((u) => `<code>${esc(u)}</code>`).join("<br>")}</td>
      <td>${g.screenshots.slice(0, 3).map((s) => `<a href="${esc(s)}" target="_blank">capture</a>`).join("<br>") || "—"}</td>
    </tr>`).join("")

  const warningRows = warnings.length ? warnings.map((w) => `<tr><td><code>${esc(w.category)}</code></td><td>${esc(w.message)}</td><td>${w.url ? `<code>${esc(w.viewport || "")}:${esc(w.url)}</code>` : "—"}</td></tr>`).join("") : '<tr><td colspan="3">Aucun avertissement</td></tr>'

  const interactionRows = interactionResults.map((t) => `
    <tr>
      <td>${t.ok ? '<span class="ok">PASS</span>' : '<span class="ko">FAIL</span>'}</td>
      <td>${esc(t.id)}</td>
      <td>${esc(t.name)}</td>
      <td>${esc(t.viewport)}</td>
      <td><code>${esc(t.url)}</code></td>
      <td>${esc(t.detail)}</td>
    </tr>`).join("")

  const pageRows = pageResults.map((r) => `
    <tr class="${r.failures ? "row-ko" : ""}">
      <td><code>${esc(r.urlPath)}</code></td>
      <td>${esc(r.viewportName)}</td>
      <td>${r.status === 200 ? '<span class="ok">200</span>' : `<span class="ko">${r.status}</span>`}</td>
      <td class="${r.titleLength > 60 ? "warn" : ""}">${r.titleLength || "—"}</td>
      <td class="${r.descriptionLength > 160 ? "warn" : ""}">${r.descriptionLength || "—"}</td>
      <td>${badge(r.h1Count === 1)} ${r.h1Count}</td>
      <td>${badge(r.canonicalOk)}</td>
      <td>${badge(r.hreflangOk)}</td>
      <td>${badge(r.jsonLdCount > 0)} ${r.jsonLdCount}</td>
      <td>${r.brokenImages === 0 ? '<span class="ok">OK</span>' : `<span class="ko">${r.brokenImages}</span>`}/${r.images}</td>
      <td>${badge(r.consoleErrors === 0)}</td>
      <td>${badge(!r.overflow)}</td>
      <td>${badge(r.clipIssues === 0)}</td>
      <td>${r.failures === 0 ? '<span class="ok">0</span>' : `<span class="ko">${r.failures}</span>`}</td>
    </tr>`).join("")

  const linkRows = linkSummary.externalResults.map((l) => `
    <tr><td><code>${esc(l.target)}</code></td><td>${l.ok === true ? '<span class="ok">OK</span>' : l.ok === false ? '<span class="ko">KO</span>' : '—'}</td><td>${esc(String(l.status))}</td><td>${l.occurrences}</td></tr>`).join("")

  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Rapport E2E — Nemsi Media — ${esc(meta.date)}</title>
<style>
  :root { --ink:#17141d; --bg:#f6f4ee; --card:#fff; --border:#d8d4cc; --brand:#5724e9; --ok:#08784c; --ko:#b42318; --warn:#8a5a00; }
  * { box-sizing: border-box; }
  body { margin:0; background:var(--bg); color:var(--ink); font-family: system-ui, -apple-system, "Segoe UI", sans-serif; line-height:1.5; }
  header { background:var(--ink); color:#f6f4ee; padding:2rem 1.5rem; }
  header h1 { margin:0 0 .35rem; font-size:1.7rem; }
  header p { margin:.15rem 0; color:#cfc9d8; font-size:.9rem; }
  main { max-width: 1500px; margin: 0 auto; padding: 1.5rem; }
  section { background: var(--card); border: 1px solid var(--border); margin-bottom: 1.5rem; padding: 1.25rem 1.5rem; overflow-x: auto; }
  h2 { margin:.1rem 0 1rem; font-size:1.2rem; }
  h3 { margin:1.2rem 0 .5rem; font-size:1rem; }
  .cards { display:grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: .75rem; margin-bottom: 1.5rem; }
  .card { background: var(--card); border: 1px solid var(--border); padding: .9rem 1rem; }
  .card b { display:block; font-size:1.6rem; line-height:1.1; }
  .card span { font-size:.75rem; color:#625f69; text-transform:uppercase; letter-spacing:.06em; }
  table { width:100%; border-collapse: collapse; font-size: .84rem; }
  th, td { text-align:left; padding: .5rem .55rem; border-bottom: 1px solid var(--border); vertical-align: top; }
  th { background: #f1efe9; position: sticky; top: 0; font-size:.72rem; text-transform:uppercase; letter-spacing:.04em; }
  code { font-family: ui-monospace, Menlo, Consolas, monospace; font-size:.78rem; word-break: break-word; }
  .ok { color: var(--ok); font-weight:700; }
  .ko { color: var(--ko); font-weight:700; }
  .warn { color: var(--warn); font-weight:700; }
  .sev { display:inline-block; color:#fff; padding:.15rem .5rem; font-size:.7rem; text-transform:uppercase; letter-spacing:.04em; }
  .row-ko { background: #fff5f3; }
  pre { white-space: pre-wrap; background:#f6f4ee; border:1px solid var(--border); padding:.6rem; font-size:.75rem; max-height: 300px; overflow:auto; }
  details { margin-top:.35rem; }
  summary { cursor:pointer; color:var(--brand); font-size:.78rem; }
  .muted { color:#625f69; font-size:.83rem; }
  .scroll { max-height: 720px; overflow:auto; }
</style>
</head>
<body>
<header>
  <h1>Rapport de tests E2E — Nemsi Media</h1>
  <p>${esc(meta.date)} · build <code>${esc(meta.buildId || "—")}</code> · cible <code>${esc(meta.base)}</code> · durée ${esc(meta.duration)}</p>
  <p>Playwright ${esc(meta.playwrightVersion)} · Chromium via ${esc(meta.browserVersion)} · analytics et pixel Meta bloqués (${meta.blockedCount} URL(s) bloquée(s), ${meta.ignoredConsole} message(s) console ignoré(s))</p>
</header>
<main>
  <div class="cards">
    <div class="card"><b>${meta.pages}</b><span>URL du sitemap</span></div>
    <div class="card"><b>${meta.checks}</b><span>tests de page (×2 viewports)</span></div>
    <div class="card"><b>${meta.bugCount}</b><span>bugs (${meta.bySeverity.critique} critique · ${meta.bySeverity["élevée"]} élevée · ${meta.bySeverity.moyenne} moyenne · ${meta.bySeverity.faible} faible)</span></div>
    <div class="card"><b>${interactionResults.filter((t) => t.ok).length}/${interactionResults.length}</b><span>tests interactions</span></div>
    <div class="card"><b>${warnings.length}</b><span>avertissements</span></div>
    <div class="card"><b>${linkSummary.internalCount}</b><span>liens internes vérifiés</span></div>
  </div>

  <section>
    <h2>Bugs classés par gravité</h2>
    ${groupedBugs.length ? `<table>
      <thead><tr><th>Gravité</th><th>Catégorie</th><th>Description</th><th>Occ.</th><th>Exemples de pages</th><th>Captures</th></tr></thead>
      <tbody>${bugsRows}</tbody>
    </table>` : "<p>Aucun bug détecté.</p>"}
    <p class="muted">Les bugs de page ont une capture plein page dans <code>screenshots/</code>. Le détail complet est dans <code>bugs.json</code> et <code>bugs.md</code>.</p>
  </section>

  <section>
    <h2>Interactions & formulaires</h2>
    <table>
      <thead><tr><th>Statut</th><th>ID</th><th>Test</th><th>Viewport</th><th>Page</th><th>Détail</th></tr></thead>
      <tbody>${interactionRows}</tbody>
    </table>
  </section>

  <section>
    <h2>Détail par URL (${meta.pages} URL × 2 viewports)</h2>
    <div class="scroll">
      <table>
        <thead><tr><th>URL</th><th>Viewport</th><th>HTTP</th><th>Title</th><th>Meta desc.</th><th>H1</th><th>Canonical</th><th>Hreflang</th><th>JSON-LD</th><th>Images</th><th>Console</th><th>Overflow</th><th>Texte coupé</th><th>Bugs</th></tr></thead>
        <tbody>${pageRows}</tbody>
      </table>
    </div>
    <p class="muted">Title / Meta desc. en jaune = dépasse 60 / 160 caractères (avertissement, pas un bug bloquant). « Texte coupé » ne compte que les coupures non volontaires (hors ellipsis / line-clamp).</p>
  </section>

  <section>
    <h2>Avertissements (${warnings.length})</h2>
    <table>
      <thead><tr><th>Catégorie</th><th>Message</th><th>Page</th></tr></thead>
      <tbody>${warningRows}</tbody>
    </table>
  </section>

  <section>
    <h2>Liens externes vérifiés (${linkSummary.externalResults.length})</h2>
    <table>
      <thead><tr><th>URL</th><th>Résultat</th><th>Statut</th><th>Occurrences</th></tr></thead>
      <tbody>${linkRows}</tbody>
    </table>
  </section>

  <section>
    <h2>Méthodologie & relance</h2>
    <ul class="muted">
      <li>Build de production local : <code>npm run build</code> puis <code>npm run test:e2e</code> (le script démarre <code>next start</code> s'il n'est pas déjà lancé).</li>
      <li>Viewports : desktop 1440×900 et mobile 390×844 ; toutes les URL du sitemap.</li>
      <li>Analytics et pixel Meta bloqués au niveau réseau (routes Playwright) ; aucun formulaire ni WhatsApp réellement envoyé : <code>window.open</code> intercepté et <code>wa.me</code> bloqué.</li>
      <li>Les sections <code>content-visibility: auto</code> sont neutralisées uniquement dans le navigateur de test pour mesurer l’ensemble du document ; défilement complet pour charger les images lazy.</li>
      <li>Liens internes vérifiés par requêtes HTTP follow redirections ; liens externes vérifiés par requêtes GET (les protections anti-bot sont classées en avertissements non bloquants).</li>
    </ul>
  </section>
</main>
</body>
</html>`
}

/* -------------------------------------------------------------------------- */
/* Main                                                                       */
/* -------------------------------------------------------------------------- */

async function main() {
  const startedAt = Date.now()
  fs.rmSync(OUT, { recursive: true, force: true })
  fs.mkdirSync(SHOTS, { recursive: true })

  const serverChild = await ensureServer()
  let browser
  try {
    browser = await chromium.launch({ channel: "chrome", headless: true })
  } catch {
    browser = await chromium.launch({ headless: true })
  }

  try {
    // 1. Sitemap
    const sitemapRes = await fetch(`${BASE}/sitemap.xml`)
    assert(sitemapRes.ok, `Sitemap HTTP ${sitemapRes.status}`)
    const sitemapXml = await sitemapRes.text()
    const urlPaths = [...new Set([...sitemapXml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => {
      const u = new URL(m[1])
      return u.pathname + u.search
    }))]
    console.log(`Sitemap : ${urlPaths.length} URL`)
    const expectedHreflangs = buildExpectedHreflangs(urlPaths)

    // 2. Audit des pages (2 viewports)
    const tasks = []
    for (const viewportName of Object.keys(VIEWPORTS)) for (const urlPath of urlPaths) tasks.push({ viewportName, urlPath })
    let done = 0
    const allResults = await pool(tasks, CONCURRENCY, async (task) => {
      const result = await auditPage(browser, task.urlPath, task.viewportName)
      done++
      if (done % 20 === 0 || done === tasks.length) console.log(`Pages auditées : ${done}/${tasks.length}`)
      return result
    })

    // 3. Validation & captures d'échec
    for (const result of allResults) {
      evaluatePageResult(result, expectedHreflangs)
      const pageBugs = bugs.filter((b) => b.url === result.urlPath && b.viewport === result.viewportName)
      if (pageBugs.length) {
        const shotName = `${result.viewportName}-${slug(result.urlPath)}.png`
        // Capture avec une nouvelle page (rapide) ou on refait le rendu de la page en échec
        const ctx = await createContext(browser, VIEWPORTS[result.viewportName])
        const page = await ctx.newPage()
        try {
          await page.goto(`${BASE}${result.urlPath}`, { waitUntil: "load", timeout: 45000 })
          await page.addStyleTag({ content: ".nm-clients,.nm-services,.nm-solutions,.nm-capabilities,.nm-work,.nm-quotes,.nm-home-insights,.nm-faq,.nm-contact{content-visibility:visible !important}" }).catch(() => {})
          await page.waitForTimeout(500)
          await page.screenshot({ path: path.join(SHOTS, shotName), fullPage: true })
          for (const bug of pageBugs) {
            if (bug.url === result.urlPath && bug.viewport === result.viewportName && !bug.screenshot) bug.screenshot = `screenshots/${shotName}`
          }
        } catch { /* capture impossible */ }
        await ctx.close()
      }
    }
    // Recalcule le compteur de bugs par page après captures
    for (const row of pageResults) {
      row.failures = bugs.filter((b) => b.url === row.urlPath && b.viewport === row.viewportName).length
    }

    console.log("Vérification des liens…")
    const linkSummary = await checkLinks(allResults)

    console.log("Tests interactions & formulaires…")
    await runInteractions(browser)

    // Captures complémentaires pour les bugs sans capture (ex. liens externes cassés)
    const shotQueue = new Map()
    for (const bug of bugs) {
      if (!bug.url || !bug.viewport || !VIEWPORTS[bug.viewport] || bug.url === "-") continue
      const shotName = `${bug.viewport}-${slug(bug.url)}.png`
      const rel = `screenshots/${shotName}`
      if (fs.existsSync(path.join(SHOTS, shotName))) { bug.screenshot = bug.screenshot || rel; continue }
      shotQueue.set(`${bug.viewport}|${bug.url}`, { viewport: bug.viewport, url: bug.url, shotName, rel })
    }
    for (const item of shotQueue.values()) {
      const ctx = await createContext(browser, VIEWPORTS[item.viewport])
      const page = await ctx.newPage()
      try {
        await page.goto(`${BASE}${item.url}`, { waitUntil: "load", timeout: 45000 })
        await page.addStyleTag({ content: ".nm-clients,.nm-services,.nm-solutions,.nm-capabilities,.nm-work,.nm-quotes,.nm-home-insights,.nm-faq,.nm-contact{content-visibility:visible !important}" }).catch(() => {})
        await page.waitForTimeout(500)
        await page.screenshot({ path: path.join(SHOTS, item.shotName), fullPage: true })
      } catch { /* capture impossible */ }
      await ctx.close()
      if (fs.existsSync(path.join(SHOTS, item.shotName))) {
        for (const bug of bugs) {
          if (bug.viewport === item.viewport && bug.url === item.url) bug.screenshot = item.rel
        }
      }
    }

    // 4. Regroupement des bugs
    const groupedMap = new Map()
    for (const bug of bugs) {
      const key = `${bug.severity}|${bug.category}|${bug.message}`
      const entry = groupedMap.get(key) || { severity: bug.severity, category: bug.category, message: bug.message, count: 0, urls: [], screenshots: [], detail: bug.detail || null }
      entry.count++
      const label = `${bug.viewport}:${bug.url}`
      if (!entry.urls.includes(label)) entry.urls.push(label)
      if (bug.screenshot && !entry.screenshots.includes(bug.screenshot)) entry.screenshots.push(bug.screenshot)
      groupedMap.set(key, entry)
    }
    const groupedBugs = [...groupedMap.values()].sort((a, b) => {
      const order = { critique: 0, "élevée": 1, moyenne: 2, faible: 3 }
      return order[a.severity] - order[b.severity] || b.count - a.count
    })

    const bySeverity = { critique: 0, "élevée": 0, moyenne: 0, faible: 0 }
    for (const bug of bugs) bySeverity[bug.severity] = (bySeverity[bug.severity] || 0) + 1
    const buildId = fs.existsSync(path.join(ROOT, ".next", "BUILD_ID")) ? fs.readFileSync(path.join(ROOT, ".next", "BUILD_ID"), "utf8").trim() : ""
    const pwVersion = JSON.parse(fs.readFileSync(path.join(ROOT, "node_modules", "playwright", "package.json"), "utf8")).version
    const meta = {
      date: new Date().toLocaleString("fr-FR"),
      base: BASE,
      buildId,
      pages: urlPaths.length,
      checks: tasks.length,
      bugCount: bugs.length,
      bySeverity,
      duration: `${((Date.now() - startedAt) / 1000).toFixed(1)} s`,
      playwrightVersion: pwVersion,
      browserVersion: browser.version(),
      blockedCount: blockedStats.size,
      ignoredConsole: ignoredConsoleFromBlocked,
    }

    fs.writeFileSync(path.join(OUT, "bugs.json"), JSON.stringify({ meta, bugs, warnings, interactions: interactionResults, externalLinks: linkSummary.externalResults }, null, 2))
    fs.writeFileSync(path.join(OUT, "bugs.md"), buildBugsMarkdown(meta, groupedBugs, warnings))
    fs.writeFileSync(path.join(OUT, "summary.json"), JSON.stringify({ meta, groupedBugs, pageResults: pageResults.map(({ anchors, ids, ...rest }) => rest), interactions: interactionResults }, null, 2))
    fs.writeFileSync(path.join(OUT, "index.html"), buildHtmlReport(meta, groupedBugs, pageResults, interactionResults, warnings, linkSummary))

    console.log(`\nTerminé en ${meta.duration} — ${meta.bugCount} bug(s), ${warnings.length} avertissement(s)`)
    console.log(`Rapport : ${path.join(OUT, "index.html")}`)
    console.log(`Bugs    : ${path.join(OUT, "bugs.md")}`)
    if (meta.bugCount > 0) process.exitCode = 2 // code non nul mais distinct d'une erreur d'exécution
  } finally {
    await browser.close().catch(() => {})
    if (serverChild) serverChild.kill()
  }
}

main().catch((error) => {
  console.error("Échec de l'audit E2E :", error)
  process.exit(1)
})
