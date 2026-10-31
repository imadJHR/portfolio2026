const { test } = require("node:test")
const assert = require("node:assert/strict")
const fs = require("node:fs")
const path = require("node:path")
const vm = require("node:vm")
const ts = require("typescript")

function loadModules({ configured = true, sendError = false, rejected = false } = {}) {
  const sent = []
  const transports = []
  const cache = new Map()
  const env = configured ? { ZOHO_SMTP_HOST: "smtp.example.test", ZOHO_SMTP_USER: "contact@nemsimedia.ma", ZOHO_SMTP_PASSWORD: "test-only-password", QUOTE_TO_EMAIL: "contact@nemsimedia.ma" } : {}
  const load = (relative) => {
    const filename = path.resolve(relative)
    if (cache.has(filename)) return cache.get(filename)
    const exports = {}
    cache.set(filename, exports)
    const code = ts.transpileModule(fs.readFileSync(filename, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true } }).outputText
    vm.runInNewContext(code, {
      exports, process: { env }, Buffer, Response, Request, URL, console: { error() {} },
      require: (id) => {
        if (id.startsWith(".")) return load(path.resolve(path.dirname(filename), id + ".js"))
        if (id === "nodemailer") return { createTransport(options) {
          transports.push(options)
          return { close() {}, async sendMail(message) {
            if (sendError) throw Object.assign(new Error("Simulated failure"), { code: "EAUTH" })
            sent.push(message)
            return rejected ? { accepted: [], rejected: [message.to] } : { accepted: [message.to], rejected: [] }
          } }
        } }
        return require(id)
      },
    }, { filename })
    return exports
  }
  return { load, sent, transports, env }
}

const payload = () => ({ name: "Client & Société", email: "client@example.com", phone: "+212 6 12 34 56 78", language: "fr", services: ["logiciel-windows", "site-web"], softwareTypes: ["stock", "crm"], softwareFeatures: ["offline", "excel"], budget: "10k-30k", need: "Un outil de stock avec CRM.\nDeux postes Windows.", website: "" })
const request = (input, headers = {}) => new Request("https://www.nemsimedia.ma/api/devis", { method: "POST", headers: { "content-type": "application/json", origin: "https://www.nemsimedia.ma", ...headers }, body: JSON.stringify(input) })

test("validation rejects missing email, unknown choices, header injection and missing Windows types", () => {
  const { validateQuote } = loadModules().load("app/lib/quote-request.js")
  assert.ok(validateQuote(payload()))
  for (const changes of [{ email: "" }, { email: "bad\r\nBcc:other@example.com" }, { name: "Name\r\nInjected" }, { services: ["unknown"] }, { softwareTypes: [] }, { softwareFeatures: ["unknown"] }, { budget: "unknown" }, { need: "short" }, { need: "a".repeat(6001) }, { phone: "abc123" }]) {
    assert.equal(validateQuote({ ...payload(), ...changes }), null, JSON.stringify(changes).slice(0, 100))
  }
  const ordinary = validateQuote({ ...payload(), language: "en", services: ["site-web"], softwareTypes: ["unknown"] })
  assert.equal(ordinary.softwareTypes.length, 0)
})

test("HTML escapes user content, includes every Windows selection and has a text alternative", () => {
  const modules = loadModules()
  const data = modules.load("app/lib/quote-request.js").validateQuote({ ...payload(), name: '<img src=x onerror="alert(1)">', need: "<script>alert(1)</script>\nStock & CRM" })
  const email = modules.load("app/lib/quote-email.js").buildQuoteEmail(data, { reference: "NM-TEST", date: new Date("2026-10-31T10:00:00Z") })
  assert.ok(!email.html.includes("<script>"))
  assert.ok(!email.html.includes("<img src=x"))
  assert.ok(email.html.includes("&lt;script&gt;"))
  assert.ok(email.html.includes("Stock &amp; CRM"))
  for (const label of ["Gestion de stock", "CRM &amp; suivi", "Fonctionnement hors ligne", "Excel &amp; CSV", "10 000 - 30 000 MAD"]) assert.ok(email.html.includes(label), label)
  assert.ok(email.html.includes("mailto:client%40example.com"))
  assert.ok(email.text.includes("Stock & CRM"))
})

test("API sends to the configured studio address, with client Reply-To and TLS", async () => {
  const modules = loadModules()
  const { POST } = modules.load("app/api/devis/route.js")
  const response = await POST(request(payload()))
  assert.equal(response.status, 200)
  assert.match((await response.json()).reference, /^NM-[A-F0-9]{8}$/)
  assert.equal(modules.sent.length, 1)
  const message = modules.sent[0]
  assert.equal(message.to, "contact@nemsimedia.ma")
  assert.equal(message.from.address, "contact@nemsimedia.ma")
  assert.equal(message.replyTo.address, "client@example.com")
  assert.ok(message.html.includes("NEMSI MEDIA"))
  assert.ok(message.text.includes("Client & Société"))
  assert.equal(modules.transports[0].secure, true)
  assert.equal(modules.transports[0].requireTLS, true)
  assert.equal(modules.transports[0].disableUrlAccess, true)
  modules.env.ZOHO_SMTP_PORT = "587"
  await POST(request({ ...payload(), language: "en" }))
  assert.equal(modules.transports[1].secure, false)
  assert.equal(modules.transports[1].requireTLS, true)
})

test("missing SMTP configuration and SMTP failures never report success", async () => {
  for (const [options, status] of [[{ configured: false }, 503], [{ sendError: true }, 502], [{ rejected: true }, 502]]) {
    const modules = loadModules(options)
    const response = await modules.load("app/api/devis/route.js").POST(request(payload()))
    assert.equal(response.status, status)
    assert.ok(!(await response.json()).ok)
  }
})

test("API rejects invalid input, cross-origin requests, spam and oversized bodies before SMTP", async () => {
  const modules = loadModules()
  const { POST } = modules.load("app/api/devis/route.js")
  assert.equal((await POST(request({ ...payload(), email: "invalid" }))).status, 400)
  assert.equal((await POST(request(payload(), { origin: "https://other.example" }))).status, 403)
  assert.equal((await POST(request({ ...payload(), website: "spam" }))).status, 400)
  assert.equal((await POST(request({ ...payload(), need: "a".repeat(33000) }))).status, 413)
  assert.equal((await POST(new Request("https://www.nemsimedia.ma/api/devis", { method: "POST", headers: { "content-type": "application/json" }, body: "{" }))).status, 400)
  assert.equal(modules.sent.length, 0)
})

test("API limits repeated submissions in one process", async () => {
  const modules = loadModules()
  const { POST } = modules.load("app/api/devis/route.js")
  for (let index = 0; index < 5; index++) assert.equal((await POST(request(payload()))).status, 200)
  assert.equal((await POST(request(payload()))).status, 429)
  assert.equal(modules.sent.length, 5)
})
