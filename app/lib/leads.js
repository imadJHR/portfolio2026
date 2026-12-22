export const WHATSAPP_NUMBER = "212645288216"

const events = new Set(["generate_lead", "devis_view", "devis_form_submit", "whatsapp_click", "contact_click"])
const sources = new Set(["quote_form", "contact_form", "contact_page", "service_hero", "service_footer", "pricing_page", "insight_cta", "website"])

// Only controlled dimensions are accepted: never names, messages, URLs or contact details.
export function trackEvent(event, source, details = {}) {
  if (typeof window === "undefined" || !events.has(event) || !sources.has(source)) return
  try {
    if (window.nemsiAnalyticsConsent === "denied") return
    const payload = { lead_source: source }
    if (["fr", "en"].includes(details.language)) payload.language = details.language
    if (["email", "whatsapp", "phone"].includes(details.method)) payload.method = details.method
    if (typeof window.gtag === "function") {
      window.gtag("event", event, payload)
    } else {
      window.dataLayer = window.dataLayer || []
      window.dataLayer.push({ event, ...payload })
    }
    // Meta Pixel mirror: a WhatsApp click is a Contact, an accepted form submission is a Lead.
    if (typeof window.fbq === "function") {
      if (event === "whatsapp_click" || event === "contact_click") window.fbq("track", "Contact", { lead_source: source })
      else if (event === "generate_lead") window.fbq("track", "Lead", { lead_source: source })
    }
  } catch {
    // Analytics errors must never interrupt a contact or delivery flow.
  }
}

export function whatsappUrl(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
}

export function openWhatsApp(message, source = "website", details = {}) {
  const url = whatsappUrl(message)
  if (typeof window === "undefined") return { url, failed: true }
  trackEvent("whatsapp_click", source, { ...details, method: "whatsapp" })
  try {
    // A null return with noopener is ambiguous; the caller keeps its own fallback.
    window.open(url, "_blank", "noopener,noreferrer")
    return { url, failed: false }
  } catch {
    return { url, failed: true }
  }
}
