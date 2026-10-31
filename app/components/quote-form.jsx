"use client"

import { useRef, useState } from "react"
import Link from "next/link"
import { Loader2, Send, Check } from "lucide-react"
import { trackLead } from "../lib/leads"
import { validateQuote } from "../lib/quote-request"
import { services, englishServices, budgets, englishBudgets, windowsGroups } from "../lib/quote-options"

export default function QuoteForm({ lang }) {
  const [error, setError] = useState("")
  const [status, setStatus] = useState("idle")
  const [reference, setReference] = useState("")
  const submitting = useRef(false)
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

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (submitting.current) return
    if (!form.services.length || (hasWindowsSoftware && !form.softwareTypes.length)) {
      setError(isEnglish ? "Select at least one service and, for Windows software, a software type." : "Sélectionnez au moins un service et, pour un logiciel Windows, un type de logiciel.")
      return
    }
    if (!validateQuote({ ...form, language: lang })) {
      setError(isEnglish ? "Check your name, email and phone number, and describe your project in at least 10 characters." : "Vérifiez votre nom, votre email et votre téléphone, puis décrivez votre projet en au moins 10 caractères.")
      return
    }
    submitting.current = true
    setStatus("sending")
    setError("")
    try {
      const response = await fetch("/api/devis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, language: lang }),
        signal: AbortSignal.timeout(45000),
      })
      const result = await response.json()
      if (!response.ok || !result.ok) {
        setError(result.error === "too_many_requests"
          ? (isEnglish ? "Too many attempts. Please try again in 15 minutes or contact us directly." : "Trop de tentatives. Réessayez dans 15 minutes ou contactez-nous directement.")
          : (isEnglish ? "Your request could not be sent. Your information has been kept. Please try again or email contact@nemsimedia.ma." : "Votre demande n’a pas pu être envoyée. Vos informations sont conservées. Réessayez ou écrivez à contact@nemsimedia.ma."))
        setStatus("idle")
        return
      }
      setReference(result.reference)
      setStatus("sent")
      try { trackLead("quote_form", { language: lang, services: form.services.join(","), method: "email" }) } catch { /* Analytics must not change the delivery result. */ }
    } catch {
      setStatus("idle")
      setError(isEnglish ? "The connection was interrupted. Your information has been kept. If in doubt, email contact@nemsimedia.ma before retrying." : "La connexion a été interrompue. Vos informations sont conservées. En cas de doute, écrivez à contact@nemsimedia.ma avant de réessayer.")
    } finally {
      submitting.current = false
    }
  }

  if (status === "sent") return (
    <div role="status" className="space-y-5 border border-[var(--border)] p-6 sm:p-10">
      <Check aria-hidden="true" className="h-8 w-8 text-[var(--brand)]" />
      <p className="nm-kicker">{isEnglish ? "REQUEST SENT" : "DEMANDE ENVOYÉE"}</p>
      <h2 className="text-3xl font-semibold">{isEnglish ? "Let’s talk about your project." : "Parlons de votre projet."}</h2>
      <p>{isEnglish ? "Thank you. Your quote request has been sent to our team. We will get back to you using the contact details provided." : "Merci. Votre demande de devis a été envoyée à notre équipe. Nous reviendrons vers vous aux coordonnées indiquées."}</p>
      <p className="text-sm text-[var(--text-muted)]">{isEnglish ? "Reference" : "Référence"} : {reference}</p>
      <a className="nm-button nm-button--text" href="mailto:contact@nemsimedia.ma">contact@nemsimedia.ma</a>
    </div>
  )

  return (
    <form onSubmit={handleSubmit} aria-busy={status === "sending"}>
      <fieldset disabled={status === "sending"} className="m-0 min-w-0 space-y-5 border-0 p-0">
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

      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button
        type="submit"
        className="flex w-full items-center justify-center gap-2 rounded-full bg-[var(--brand)] px-6 py-3.5 text-sm font-bold text-white transition hover:opacity-90 disabled:opacity-50"
      >
        {status === "sending" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Send className="h-4 w-4" aria-hidden="true" />}
        {status === "sending" ? (isEnglish ? "Sending…" : "Envoi en cours…") : (isEnglish ? "Send my quote request" : "Envoyer ma demande de devis")}
      </button>
      </fieldset>
    </form>
  )
}
