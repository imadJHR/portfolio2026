"use client"

import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { trackEvent, whatsappUrl } from "../lib/leads"

export function Contact({ lang, index = "05" }) {
  const isEnglish = lang === "en"
  const submit = (event) => {
    event.preventDefault()
    const data = Object.fromEntries(new FormData(event.currentTarget).entries())
    const message = isEnglish
      ? `Hello, I’d like to discuss a project.\nName: ${data.name}\nPhone: ${data.phone}\nProject: ${data.message}`
      : `Bonjour, je souhaite discuter d’un projet.\nNom: ${data.name}\nTéléphone: ${data.phone}\nProjet: ${data.message}`
    // A submitted contact form is the measurable lead; the WhatsApp handoff follows.
    trackEvent("generate_lead", "contact_form", { language: lang, method: "whatsapp" })
    window.open(whatsappUrl(message), "_blank", "noopener,noreferrer")
  }
  return (
    <section id="contact" className="nm-contact section" aria-labelledby={`contact-title-${lang}`}>
      <div className="container nm-contact__grid">
        <div>
          <span className="nm-index" aria-hidden="true">{index}</span>
          <p className="nm-kicker">{isEnglish ? "NEW PROJECT" : "NOUVEAU PROJET"}</p>
          <h2 id={`contact-title-${lang}`}>{isEnglish ? "Let’s build something clear and useful." : "Construisons quelque chose de clair et d’utile."}</h2>
          <p>{isEnglish ? "Share your context and goals. We’ll respond with a clear initial direction within 24 hours." : "Partagez votre contexte et vos objectifs. Nous vous répondons avec une première direction claire sous 24h."}</p>
          <div className="nm-contact__details">
            <a href="mailto:contact@nemsimedia.ma">contact@nemsimedia.ma</a>
            <a href="tel:+212645288216">+212 6 45 28 82 16</a>
            <a href="tel:+212709120432">+212 709-120-432</a>
            <span>Casablanca, Maroc</span>
          </div>
          <Link className="nm-contact__brief" href={`/${lang}/devis`}>
            {isEnglish ? "Prefer a detailed brief? Request a quote" : "Vous préférez un brief détaillé ? Demander un devis"}
            <ArrowUpRight aria-hidden="true" />
          </Link>
        </div>
        <form onSubmit={submit} aria-describedby={`contact-note-${lang}`}>
          <label>
            {isEnglish ? "Name / company" : "Nom / entreprise"}
            <input required name="name" autoComplete="name" minLength={2} maxLength={120} placeholder={isEnglish ? "Your name or company" : "Votre nom ou entreprise"} />
          </label>
          <label>
            {isEnglish ? "Phone" : "Téléphone"}
            <input required type="tel" name="phone" autoComplete="tel" maxLength={40} placeholder="+212 6 00 00 00 00" />
          </label>
          <label>
            {isEnglish ? "Tell us about your project" : "Parlez-nous du projet"}
            <textarea required name="message" rows={5} minLength={10} maxLength={4000} placeholder={isEnglish ? "Goals, context, timeline…" : "Objectifs, contexte, délais…"} />
          </label>
          <button className="nm-button nm-button--primary" type="submit">
            {isEnglish ? "Continue on WhatsApp" : "Continuer sur WhatsApp"}<ArrowUpRight aria-hidden="true" />
          </button>
          <p id={`contact-note-${lang}`} className="nm-contact__note">
            {isEnglish ? "Your message opens in WhatsApp, ready to review and send." : "Votre message s’ouvre dans WhatsApp, prêt à être vérifié et envoyé."}
          </p>
        </form>
      </div>
    </section>
  )
}
