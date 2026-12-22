"use client"

import { SpecularLink } from "./react-bits/specular-button"
import { trackEvent } from "../lib/leads"

// Keeps the specular button exactly as before, with a measured WhatsApp click.
export function InsightWhatsAppCta({ href, children, language, size, className }) {
  return (
    <SpecularLink
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      size={size}
      className={className}
      onClick={() => trackEvent("whatsapp_click", "insight_cta", { language, method: "whatsapp" })}
    >
      {children}
    </SpecularLink>
  )
}
