"use client"

import { whatsappUrl, trackEvent } from "../lib/leads"

// Same anchor behaviour as the previous static links (new tab, native navigation),
// with a measured click on top. Used by server-rendered pages (pricing, services).
export function WhatsAppCta({ message, source, language, className, children, ariaLabel }) {
  return (
    <a
      className={className}
      href={whatsappUrl(message)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={ariaLabel}
      onClick={() => trackEvent("whatsapp_click", source, { language, method: "whatsapp" })}
    >
      {children}
    </a>
  )
}
