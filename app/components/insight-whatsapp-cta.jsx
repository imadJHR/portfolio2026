"use client"

import { trackEvent } from "../lib/leads"

// Plain link with a measured WhatsApp click; server pages keep their anchor behaviour.
export function InsightWhatsAppCta({ href, children, language, className = "nm-button nm-button--primary" }) {
  return (
    <a
      className={className}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackEvent("whatsapp_click", "insight_cta", { language, method: "whatsapp" })}
    >
      {children}
    </a>
  )
}
