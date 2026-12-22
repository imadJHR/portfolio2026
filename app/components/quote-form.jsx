"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { MessageCircle } from "lucide-react"
import { WHATSAPP_NUMBER, trackEvent } from "../lib/leads"
import { validateQuote } from "../lib/quote-request"
import { services, englishServices, budgets, englishBudgets, windowsGroups } from "../lib/quote-options"

export default function QuoteForm({ lang }) {
  const [error, setError] = useState("")
  const [prepared, setPrepared] = useState(null)
  const [copyStatus, setCopyStatus] = useState("")
  const viewTracked = useRef(false)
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
      setError(isEnglish ? "Select at least one service and, for Windows software, a software type." : "Sélectionnez au moins un service et, pour un logiciel Windows, un type de logiciel.")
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
    <div className="space-y-5 border border-[var(--border)] p-6 sm:p-10">
      <MessageCircle aria-hidden="true" className="h-8 w-8 text-[var(--brand)]" />
      <p className="nm-kicker">{isEnglish ? "REQUEST PREPARED" : "DEMANDE PRÉPARÉE"}</p>
      <h2 className="text-3xl font-semibold">{isEnglish ? "Send your request on WhatsApp." : "Envoyez votre demande sur WhatsApp."}</h2>
      <p>{prepared.manualCopy
        ? (isEnglish ? "Your request is too long for a reliable prefilled link. Copy the full message, open WhatsApp, paste it and press Send." : "Votre demande est trop longue pour un lien prérempli fiable. Copiez le message complet, ouvrez WhatsApp, collez-le et appuyez sur Envoyer.")
        : (isEnglish ? "WhatsApp opens with your request prefilled. Check the message and press Send in WhatsApp to send it to our team." : "WhatsApp s’ouvre avec votre demande préremplie. Vérifiez le message puis appuyez sur Envoyer dans WhatsApp pour nous le transmettre.")}</p>
      <button type="button" className="nm-button nm-button--primary" onClick={() => { trackEvent("whatsapp_click", "quote_form", { language: lang, method: "whatsapp" }); openPreparedQuote(prepared) }}>
        <MessageCircle aria-hidden="true" className="h-4 w-4" />{isEnglish ? "Open WhatsApp" : "Ouvrir WhatsApp"}
      </button>
      <div className="space-y-2">
        <label htmlFor="quote-whatsapp-message" className="block text-sm font-semibold">{isEnglish ? "Your complete message" : "Votre message complet"}</label>
        <textarea id="quote-whatsapp-message" readOnly rows={6} value={prepared.message} className="w-full rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm" />
        <button type="button" className="nm-button nm-button--text" onClick={copyPreparedQuote}>{isEnglish ? "Copy message" : "Copier le message"}</button>
        <p role="status" className="text-sm">{copyStatus}</p>
      </div>
      <button type="button" className="nm-button nm-button--text" onClick={() => { setPrepared(null); setCopyStatus("") }}>{isEnglish ? "Edit my request" : "Modifier ma demande"}</button>
    </div>
  )

  return (
    <form onSubmit={handleSubmit}>
      <fieldset className="m-0 min-w-0 space-y-5 border-0 p-0">
      <div className="sr-only" aria-hidden="true"><label htmlFor="quote-website">Website</label><input id="quote-website" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={(event) => setForm((current) => ({ ...current, website: event.target.value }))} /></div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)]">
            {isEnglish ? "Full name" : "Nom complet"} *
          </label>
          <input
            required
            id="quote-name"
            name="name"
            autoComplete="name"
            minLength={2}
            maxLength={120}
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            className="w-full rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm outline-none transition focus:border-[var(--brand-hover)]"
            placeholder={isEnglish ? "Your full name" : "Votre nom complet"}
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)]">
            {isEnglish ? "Phone" : "Téléphone"} *
          </label>
          <input
            required
            id="quote-phone"
            name="phone"
            autoComplete="tel"
            maxLength={40}
            type="tel"
            value={form.phone}
            onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
            className="w-full rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm outline-none transition focus:border-[var(--brand-hover)]"
            placeholder="+212 6XX-XXXXXX"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)]">
          Email *
        </label>
        <input
          required
          id="quote-email"
          name="email"
          autoComplete="email"
          maxLength={254}
          type="email"
          value={form.email}
          onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
          className="w-full rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm outline-none transition focus:border-[var(--brand-hover)]"
          placeholder={isEnglish ? "contact@example.com" : "contact@exemple.ma"}
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)]">
          {isEnglish ? "Required services" : "Services souhaités"} *
        </label>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {localizedServices.map((s) => {
            const checked = form.services.includes(s.value)
            return (
              <label
                key={s.value}
                className={`flex cursor-pointer items-center gap-2 rounded-2xl border px-4 py-3 text-sm transition ${
                  checked
                    ? "border-[var(--brand-hover)] bg-[var(--bg-card-hover)]"
                    : "border-[var(--border)] bg-[var(--bg)]"
                }`}
              >
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-[var(--border)]"
                  checked={checked}
                  onChange={() => toggleService(s.value)}
                />
                <span className="font-semibold">{s.label}</span>
              </label>
            )
          })}
        </div>
        <p className="text-xs text-[var(--text-muted)]">
          {isEnglish ? "You can select several services." : "Vous pouvez sélectionner plusieurs services."}
        </p>
      </div>

      {hasWindowsSoftware && (
        <div className="space-y-5 rounded-2xl border border-[var(--border)] p-4 sm:p-6">
          <div className="space-y-2">
            <h2 className="text-lg font-bold">{isEnglish ? "Your custom Windows software" : "Votre logiciel Windows sur mesure"}</h2>
            <p className="text-sm text-[var(--text-muted)]">{isEnglish ? "Select the types of software and features you need. Use the project description for workstation counts, Windows versions, equipment and deadlines." : "Choisissez les types de logiciels et les fonctionnalités utiles. Précisez dans votre description le nombre de postes, les versions de Windows, vos équipements et vos délais."}</p>
            <Link className="text-sm underline underline-offset-4" href={`/${isEnglish ? "en" : "fr"}/services/creation-logiciel-windows-maroc`}>{isEnglish ? "Explore our Windows software development service" : "Découvrir notre service de création de logiciels Windows"}</Link>
          </div>
          {windowsGroups.map((group) => (
            <fieldset className="space-y-2" key={group.key}>
              <legend className="mb-2 text-sm font-bold">{group[isEnglish ? "en" : "fr"]}{group.key === "softwareTypes" ? " *" : ""}</legend>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {group.options.map((option) => (
                  <label className="flex cursor-pointer items-start gap-2 rounded-xl border border-[var(--border)] px-3 py-3 text-sm" key={option.value}>
                    <input type="checkbox" className="mt-1 h-4 w-4 shrink-0" checked={form[group.key].includes(option.value)} onChange={() => toggleOption(group.key, option.value)} />
                    <span>{option[isEnglish ? "en" : "fr"]}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
        </div>
      )}

      <div className="space-y-1.5">
        <label className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)]">
          {isEnglish ? "Estimated budget" : "Budget estimé"}
        </label>
        <select
          id="quote-budget"
          name="budget"
          value={form.budget}
          onChange={(e) => setForm((f) => ({ ...f, budget: e.target.value }))}
          className="w-full rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm outline-none transition focus:border-[var(--brand-hover)]"
        >
          {localizedBudgets.map((b) => (
            <option key={b.value} value={b.value}>
              {b.label}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)]">
          {isEnglish ? "Describe your needs" : "Décrivez votre besoin"} *
        </label>
        <textarea
          required
          id="quote-need"
          name="need"
          minLength={10}
          maxLength={6000}
          rows="5"
          value={form.need}
          onChange={(e) => setForm((f) => ({ ...f, need: e.target.value }))}
          className="w-full rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm outline-none transition focus:border-[var(--brand-hover)]"
          placeholder={isEnglish ? "Tell us about your project, goals and timeline..." : "Parlez-nous de votre projet, objectifs, délais..."}
        />
      </div>

      <p className="text-xs text-[var(--text-muted)]">{isEnglish ? "Your details will be included in a WhatsApp message to our business number. You must confirm the message in WhatsApp to send your request." : "Vos informations seront intégrées à un message WhatsApp vers notre numéro professionnel. Vous devrez confirmer l’envoi dans WhatsApp pour transmettre votre demande."}</p>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button
        type="submit"
        className="flex w-full items-center justify-center gap-2 rounded-full bg-[var(--brand)] px-6 py-3.5 text-sm font-bold text-white transition hover:opacity-90 disabled:opacity-50"
      >
        <MessageCircle className="h-4 w-4" aria-hidden="true" />
        {isEnglish ? "Send via WhatsApp" : "Envoyer via WhatsApp"}
      </button>
      </fieldset>
    </form>
  )
}
