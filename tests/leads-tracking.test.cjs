const { test } = require("node:test")
const assert = require("node:assert/strict")
const fs = require("node:fs")
const path = require("node:path")
const vm = require("node:vm")
const ts = require("typescript")

// Charge app/lib/leads.js dans un contexte maitrise, avec un window mocke.
function loadLeads(windowMock) {
  const exports = {}
  const code = ts.transpileModule(fs.readFileSync(path.resolve("app/lib/leads.js"), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText
  vm.runInNewContext(code, { exports, window: windowMock }, { filename: "leads.js" })
  return exports
}

function freshWindow() {
  return {
    __gtag: [],
    __fbq: [],
    gtag(...args) { this.__gtag.push(args) },
    fbq(...args) { this.__fbq.push(args) },
  }
}

test("trackEvent respects the event and source allowlists", () => {
  const w = freshWindow()
  const { trackEvent } = loadLeads(w)
  trackEvent("devis_view", "quote_form", { language: "fr" })
  assert.equal(w.__gtag.length, 1)
  trackEvent("not_an_event", "quote_form")
  trackEvent("devis_view", "not_a_source")
  assert.equal(w.__gtag.length, 1)
})

test("trackEvent falls back to dataLayer when gtag is absent", () => {
  const w = { dataLayer: [] }
  const { trackEvent } = loadLeads(w)
  trackEvent("whatsapp_click", "pricing_page", { language: "fr", method: "whatsapp" })
  assert.equal(w.dataLayer.length, 1)
  assert.equal(w.dataLayer[0].event, "whatsapp_click")
  assert.equal(w.dataLayer[0].lead_source, "pricing_page")
})

test("denied consent blocks GA4 and Meta events", () => {
  const w = { ...freshWindow(), nemsiAnalyticsConsent: "denied" }
  const { trackEvent } = loadLeads(w)
  trackEvent("generate_lead", "quote_form", { language: "fr" })
  trackEvent("whatsapp_click", "pricing_page", { language: "fr" })
  assert.equal(w.__gtag.length, 0)
  assert.equal(w.__fbq.length, 0)
})

test("Meta mirror: whatsapp_click = Contact, generate_lead = Lead, funnel events send nothing", () => {
  const w = freshWindow()
  const { trackEvent } = loadLeads(w)
  trackEvent("whatsapp_click", "service_hero", { language: "fr", method: "whatsapp" })
  trackEvent("generate_lead", "quote_form", { language: "fr", method: "whatsapp" })
  trackEvent("devis_view", "quote_form", { language: "fr" })
  trackEvent("devis_form_submit", "quote_form", { language: "fr" })
  assert.equal(JSON.stringify(w.__fbq), JSON.stringify([
    ["track", "Contact", { lead_source: "service_hero" }],
    ["track", "Lead", { lead_source: "quote_form" }],
  ]))
})

test("payloads never carry free-form details (PII guard)", () => {
  const w = freshWindow()
  const { trackEvent } = loadLeads(w)
  trackEvent("generate_lead", "contact_page", { language: "fr", method: "whatsapp", name: "Ahmed", phone: "+212600000000", need: "Un projet secret" })
  const payload = w.__gtag[0][2]
  assert.equal(JSON.stringify(Object.keys(payload).sort()), JSON.stringify(["language", "lead_source", "method"]))
})

test("whatsappUrl encodes the message; openWhatsApp fires whatsapp_click and opens the chat", () => {
  const w = freshWindow()
  w.__opened = []
  w.open = (url, target, features) => { w.__opened.push({ url, target, features }) }
  const { whatsappUrl, openWhatsApp } = loadLeads(w)
  const url = whatsappUrl("Bonjour, un devis ?")
  assert.match(url, /^https:\/\/wa\.me\/212645288216\?text=/)
  assert.match(url, /Bonjour%2C%20un%20devis%20%3F/)
  const result = openWhatsApp("Bonjour, un devis ?", "pricing_page", { language: "fr" })
  assert.equal(result.failed, false)
  assert.equal(w.__opened[0].target, "_blank")
  assert.equal(w.__opened[0].features, "noopener,noreferrer")
  assert.equal(w.__gtag.length, 1)
  assert.equal(w.__gtag[0][0], "event")
  assert.equal(w.__gtag[0][1], "whatsapp_click")
  assert.equal(w.__gtag[0][2].method, "whatsapp")
  assert.equal(JSON.stringify(w.__fbq), JSON.stringify([["track", "Contact", { lead_source: "pricing_page" }]]))
})

test("openWhatsApp reports failure without interrupting the flow", () => {
  const w = freshWindow()
  w.open = () => { throw new Error("blocked") }
  const { openWhatsApp } = loadLeads(w)
  const result = openWhatsApp("Message", "service_footer", { language: "en" })
  assert.equal(result.failed, true)
  assert.match(result.url, /^https:\/\/wa\.me\/212645288216\?text=/)
  // The click intent is still measured even when the popup is blocked.
  assert.equal(w.__gtag.length, 1)
})
