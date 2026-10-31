import { randomUUID } from "node:crypto"
import { validateQuote } from "../../lib/quote-request"
import { buildQuoteEmail } from "../../lib/quote-email"
import { deliverQuoteEmail, getQuoteMailConfig } from "../../lib/quote-mailer"

export const runtime = "nodejs"

// Best-effort protection per server process, using short-lived request counters.
const attempts = new Map()
const windowMs = 15 * 60 * 1000
function canSubmit(request) {
  const now = Date.now()
  for (const [key, entry] of attempts) if (entry.reset <= now) attempts.delete(key)
  const key = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown"
  const entry = attempts.get(key) || { count: 0, reset: now + windowMs }
  if (entry.count >= 5 || (!attempts.has(key) && attempts.size >= 1000)) return false
  entry.count += 1
  attempts.set(key, entry)
  return true
}
const json = (body, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } })

export async function POST(request) {
  if (!request.headers.get("content-type")?.includes("application/json")) return json({ error: "invalid_request" }, 415)
  const origin = request.headers.get("origin")
  if (origin) {
    try { if (new URL(origin).host !== new URL(request.url).host) return json({ error: "invalid_origin" }, 403) }
    catch { return json({ error: "invalid_origin" }, 403) }
  }
  let input
  try {
    // Bound the stream itself: Content-Length can be missing or dishonest.
    const reader = request.body?.getReader()
    if (!reader) return json({ error: "invalid_request" }, 400)
    const chunks = []
    let size = 0
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > 32768) { await reader.cancel(); return json({ error: "request_too_large" }, 413) }
      chunks.push(value)
    }
    input = JSON.parse(Buffer.concat(chunks).toString("utf8"))
  } catch { return json({ error: "invalid_request" }, 400) }
  if (input?.website) return json({ error: "invalid_request" }, 400)
  const data = validateQuote(input)
  if (!data) return json({ error: "invalid_request" }, 400)
  const config = getQuoteMailConfig()
  if (!config) return json({ error: "email_unavailable" }, 503)
  if (!canSubmit(request)) return json({ error: "too_many_requests" }, 429)
  const reference = `NM-${randomUUID().slice(0, 8).toUpperCase()}`
  try {
    await deliverQuoteEmail(config, buildQuoteEmail(data, { reference }), data)
    return json({ ok: true, reference })
  } catch (error) {
    console.error("Quote email delivery failed", { code: error?.code || "SMTP_ERROR", reference })
    return json({ error: "delivery_failed" }, 502)
  }
}
