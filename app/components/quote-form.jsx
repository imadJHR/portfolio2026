"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { AlertCircle, ArrowUpRight, MessageCircle } from "lucide-react"
import { WHATSAPP_NUMBER, trackEvent } from "../lib/leads"
import { validateQuote } from "../lib/quote-request"
import { services, englishServices, budgets, englishBudgets, windowsGroups } from "../lib/quote-options"

export default function QuoteForm({ lang }) {
  const [error, setError] = useState("")
  const [prepared, setPrepared] = useState(null)
  const [copyStatus, setCopyStatus] = useState("")
  const viewTracked = useRef(false)
  const preparedHeading = useRef(null)
  const nameInput = useRef(null)
  const editRequested = useRef(false)
  useEffect(() => {
    if (prepared) preparedHeading.current?.focus()
    else if (editRequested.current) {
      nameInput.current?.focus()
      editRequested.current = false
    }
  }, [prepared])
  useEffect(() => {
    if (!viewTracked.current) {
      viewTracked.current = true
      trackEvent("devis_view", "quote_form", { language: lang })
    }
  }, [lang])
  const isEnglish = lang === "en"
  const localizedServices = isEnglish ? services.map((service, index) => ({ ...service, label: englishServices[index] })) : services
  const localizedBudgets = isEnglish ? budgets.map((budget, index) => ({ ...budget, label: englishBudgets[index] })) : budgets
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    services: [],
    softwareTypes: [],
    softwareFeatures: [],
    budget: "",
    need: "",
    website: "",
  })
  const hasWindowsSoftware = form.services.includes("logiciel-windows")
  const toggleOption = (key, value) => {
    setForm((current) => ({ ...current, [key]: current[key].includes(value) ? current[key].filter((item) => item !== value) : [...current[key], value] }))
    setError("")
  }

  const toggleService = (value) => {
    setError("")
    setForm((f) => ({
      ...f,
      services: f.services.includes(value) ? f.services.filter((s) => s !== value) : [...f.services, value],
    }))
  }

  const openPreparedQuote = (quote) => {
    // Keep the form available in this tab if WhatsApp is unavailable.
    // A WhatsApp handoff is not proof that the customer sent a message.
    window.open(quote.url, "_blank", "noopener,noreferrer")
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    setError("")
    if (form.website) {
      setError(isEnglish ? "Unable to prepare this request." : "Impossible de préparer cette demande.")
      return
    }
    if (!form.services.length || (hasWindowsSoftware && !form.softwareTypes.length)) {
      const missingService = !form.services.length
      setError(missingService ? "services" : "software")
      event.currentTarget.querySelector(missingService ? ".nm-choices input" : "#softwareTypes input")?.focus()
      return
    }
    const data = validateQuote({ ...form, language: lang })
    if (!data) {
      setError(isEnglish ? "Check your name, email and phone number, and describe your project in at least 10 characters." : "Vérifiez votre nom, votre email et votre téléphone, puis décrivez votre projet en au moins 10 caractères.")
      return
    }
    // The WhatsApp handoff is the delivery path: a submitted form is the measurable lead.
    trackEvent("devis_form_submit", "quote_form", { language: lang, method: "whatsapp" })
    trackEvent("generate_lead", "quote_form", { language: lang, method: "whatsapp" })

    const serviceLabels = data.services.map((value) => localizedServices.find((option) => option.value === value).label)
    const lines = [
      isEnglish ? "*NEW QUOTE REQUEST — NEMSI MEDIA*" : "*NOUVELLE DEMANDE DE DEVIS — NEMSI MEDIA*",
      "",
      `${isEnglish ? "Full name" : "Nom complet"} : ${data.name}`,
      `${isEnglish ? "Phone" : "Téléphone"} : ${data.phone}`,
      `Email : ${data.email}`,
      "",
      isEnglish ? "*Required services*" : "*Services souhaités*",
      ...serviceLabels.map((label) => `- ${label}`),
    ]
    if (data.services.includes("logiciel-windows")) {
      for (const group of windowsGroups) {
        const labels = data[group.key].map((value) => group.options.find((option) => option.value === value)[isEnglish ? "en" : "fr"])
        if (labels.length) lines.push("", `*${group[isEnglish ? "en" : "fr"]}*`, ...labels.map((label) => `- ${label}`))
      }
    }
    const budgetLabel = data.budget
      ? localizedBudgets.find((option) => option.value === data.budget).label
      : (isEnglish ? "Not specified" : "Non précisé")
    lines.push("", `${isEnglish ? "Estimated budget" : "Budget estimé"} : ${budgetLabel}`, "", isEnglish ? "*Project description*" : "*Description du projet*", data.need, "", `Source : nemsimedia.ma/${lang}/devis`)
    const message = lines.join("\n")
    const chatUrl = `https://wa.me/${WHATSAPP_NUMBER}`
    // URLSearchParams safely encodes Unicode and prevents form data from changing the destination.
    const url = new URL(chatUrl)
    url.searchParams.set("text", message)
    // Conservative app-side guard for long URLs: never truncate the customer's description.
    const manualCopy = url.href.length > 8000
    const quote = { message, url: manualCopy ? chatUrl : url.href, manualCopy }
    setPrepared(quote)
    setCopyStatus("")
    if (!manualCopy) openPreparedQuote(quote)
  }

  const copyPreparedQuote = async () => {
    try {
      await navigator.clipboard.writeText(prepared.message)
      setCopyStatus(isEnglish ? "Message copied." : "Message copié.")
    } catch {
      setCopyStatus(isEnglish ? "Select and copy the text below manually." : "Sélectionnez et copiez manuellement le texte ci-dessous.")
    }
  }

  if (prepared) return (
    <div className="nm-quote-prepared">
      <MessageCircle aria-hidden="true" />
      <p className="nm-kicker">{isEnglish ? "REQUEST PREPARED" : "DEMANDE PRÉPARÉE"}</p>
      <h2 ref={preparedHeading} tabIndex={-1}>{isEnglish ? "Send your request on WhatsApp." : "Envoyez votre demande sur WhatsApp."}</h2>
      <p>{prepared.manualCopy
        ? (isEnglish ? "Your request is too long for a reliable prefilled link. Copy the full message, open WhatsApp, paste it and press Send." : "Votre demande est trop longue pour un lien prérempli fiable. Copiez le message complet, ouvrez WhatsApp, collez-le et appuyez sur Envoyer.")
        : (isEnglish ? "WhatsApp opens with your request prefilled. Check the message and press Send in WhatsApp to send it to our team." : "WhatsApp s’ouvre avec votre demande préremplie. Vérifiez le message puis appuyez sur Envoyer dans WhatsApp pour nous le transmettre.")}</p>
      <button type="button" className="nm-button nm-button--primary" onClick={() => { trackEvent("whatsapp_click", "quote_form", { language: lang, method: "whatsapp" }); openPreparedQuote(prepared) }}>
        <MessageCircle aria-hidden="true" className="h-4 w-4" />{isEnglish ? "Open WhatsApp" : "Ouvrir WhatsApp"}
      </button>
      <div className="nm-quote-prepared__message">
        <label htmlFor="quote-whatsapp-message" className="nm-field__label">{isEnglish ? "Your complete message" : "Votre message complet"}</label>
        <textarea id="quote-whatsapp-message" readOnly rows={6} value={prepared.message} />
        <button type="button" className="nm-button nm-button--text" onClick={copyPreparedQuote}>{isEnglish ? "Copy message" : "Copier le message"}</button>
        <p role="status" className="nm-quote-prepared__status">{copyStatus}</p>
      </div>
      <button type="button" className="nm-button nm-button--text" onClick={() => { editRequested.current = true; setPrepared(null); setCopyStatus("") }}>{isEnglish ? "Edit my request" : "Modifier ma demande"}</button>
    </div>
  )

  return (
    <form className="nm-quote" onSubmit={handleSubmit} noValidate={false}>
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="quote-website">Website</label>
        <input id="quote-website" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={(event) => setForm((current) => ({ ...current, website: event.target.value }))} />
      </div>

      <fieldset className="nm-quote__section">
        <legend className="nm-quote__legend"><span aria-hidden="true">01</span>{isEnglish ? "Your details" : "Vos coordonnées"}</legend>
        <div className="nm-quote__grid">
          <div className="nm-field">
            <label className="nm-field__label" htmlFor="quote-name">{isEnglish ? "Full name" : "Nom complet"} <em aria-hidden="true">*</em></label>
            <input ref={nameInput} required id="quote-name" name="name" autoComplete="name" minLength={2} maxLength={120} value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder={isEnglish ? "Your full name" : "Votre nom complet"} />
          </div>
          <div className="nm-field">
            <label className="nm-field__label" htmlFor="quote-phone">{isEnglish ? "Phone" : "Téléphone"} <em aria-hidden="true">*</em></label>
            <input required id="quote-phone" name="phone" autoComplete="tel" maxLength={40} type="tel" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} placeholder="+212 6XX-XXXXXX" />
          </div>
          <div className="nm-field nm-field--full">
            <label className="nm-field__label" htmlFor="quote-email">Email <em aria-hidden="true">*</em></label>
            <input required id="quote-email" name="email" autoComplete="email" maxLength={254} type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} placeholder={isEnglish ? "contact@example.com" : "contact@exemple.ma"} />
          </div>
        </div>
      </fieldset>

      <fieldset className="nm-quote__section">
        <legend className="nm-quote__legend"><span aria-hidden="true">02</span>{isEnglish ? "Required services" : "Services souhaités"} <em aria-hidden="true">*</em></legend>
        {error === "services" && <p role="alert" className="nm-quote__error"><AlertCircle aria-hidden="true" />{isEnglish ? "Select at least one service." : "Sélectionnez au moins un service."}</p>}
        <div className="nm-choices">
          {localizedServices.map((s) => (
            <label key={s.value} className="nm-choice">
              <input type="checkbox" checked={form.services.includes(s.value)} onChange={() => toggleService(s.value)} />
              <span>{s.label}</span>
            </label>
          ))}
        </div>
        <p className="nm-field__hint mt-3">{isEnglish ? "You can select several services." : "Vous pouvez sélectionner plusieurs services."}</p>

        {hasWindowsSoftware && (
          <div className="nm-quote__software">
            <div className="nm-quote__software-head">
              <h3>{isEnglish ? "Your custom Windows software" : "Votre logiciel Windows sur mesure"}</h3>
              <p>{isEnglish ? "Select the types of software and features you need. Use the project description for workstation counts, Windows versions, equipment and deadlines." : "Choisissez les types de logiciels et les fonctionnalités utiles. Précisez dans votre description le nombre de postes, les versions de Windows, vos équipements et vos délais."}</p>
              <Link href={`/${isEnglish ? "en" : "fr"}/services/creation-logiciel-windows-maroc`}>{isEnglish ? "Explore our Windows software development service" : "Découvrir notre service de création de logiciels Windows"}<ArrowUpRight aria-hidden="true" /></Link>
            </div>
            {windowsGroups.map((group) => (
              <fieldset className="nm-quote__group" id={group.key} key={group.key}>
                <legend>{group[isEnglish ? "en" : "fr"]}{group.key === "softwareTypes" ? <em aria-hidden="true"> *</em> : null}</legend>
                {group.key === "softwareTypes" && error === "software" && <p role="alert" className="nm-quote__error"><AlertCircle aria-hidden="true" />{isEnglish ? "Select a Windows software type." : "Choisissez un type de logiciel Windows."}</p>}
                <div className="nm-choices">
                  {group.options.map((option) => (
                    <label className="nm-choice" key={option.value}>
                      <input type="checkbox" checked={form[group.key].includes(option.value)} onChange={() => toggleOption(group.key, option.value)} />
                      <span>{option[isEnglish ? "en" : "fr"]}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
          </div>
        )}
      </fieldset>

      <fieldset className="nm-quote__section">
        <legend className="nm-quote__legend"><span aria-hidden="true">03</span>{isEnglish ? "Budget & context" : "Budget & contexte"}</legend>
        <div className="nm-quote__stack">
          <div className="nm-field">
            <label className="nm-field__label" htmlFor="quote-budget">{isEnglish ? "Estimated budget" : "Budget estimé"}</label>
            <select id="quote-budget" name="budget" value={form.budget} onChange={(e) => setForm((f) => ({ ...f, budget: e.target.value }))}>
              {localizedBudgets.map((b) => <option key={b.value} value={b.value}>{b.label}</option>)}
            </select>
          </div>
          <div className="nm-field">
            <label className="nm-field__label" htmlFor="quote-need">{isEnglish ? "Describe your needs" : "Décrivez votre besoin"} <em aria-hidden="true">*</em></label>
            <textarea required id="quote-need" name="need" minLength={10} maxLength={6000} rows="6" value={form.need} onChange={(e) => setForm((f) => ({ ...f, need: e.target.value }))} placeholder={isEnglish ? "Tell us about your project, goals and timeline..." : "Parlez-nous de votre projet, objectifs, délais..."} />
          </div>
        </div>
      </fieldset>

      <div className="nm-quote__stack">
        <p id="quote-privacy" className="nm-quote__legal">{isEnglish ? "Your details are included in a WhatsApp message to our business number. You must confirm the message in WhatsApp to send your request." : "Vos informations sont intégrées à un message WhatsApp vers notre numéro professionnel. Vous devez confirmer l’envoi dans WhatsApp pour transmettre votre demande."}</p>
        {error && error !== "services" && error !== "software" && <p role="alert" className="nm-quote__error"><AlertCircle aria-hidden="true" />{error}</p>}
        <button type="submit" className="nm-button nm-button--primary nm-quote__submit">
          <MessageCircle aria-hidden="true" className="h-4 w-4" />
          <span>{isEnglish ? "Send via WhatsApp" : "Envoyer via WhatsApp"}</span>
          <ArrowUpRight aria-hidden="true" />
        </button>
      </div>
    </form>
  )
}
