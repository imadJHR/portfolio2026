import Link from "next/link"
import { ArrowUpRight, Check, ChevronDown } from "lucide-react"
import Navbar from "./navbar"
import Footer from "./footer"
import { WHATSAPP_NUMBER } from "../lib/leads"
import { pricingContent } from "../lib/pricing-data"

function relatedHref(lang, item) {
  return item.type === "service" ? `/${lang}/services/${item.id}` : `/${lang}/insights/${item.id}`
}

export function PricingPage({ lang }) {
  const copy = pricingContent[lang]
  const sections = copy.sections
  const whatsappHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(copy.ctaWhatsappMessage)}`

  return (
    <div>
      <Navbar lang={lang} />
      <main>
        <section id="home" className="nm-service-hero">
          <div className="container">
            <nav>
              <Link href={`/${lang}`}>{copy.home}</Link>
              <span>/</span>
              <span>{copy.breadcrumb}</span>
            </nav>
            <div className="nm-service-hero__grid">
              <div>
                <p className="nm-kicker">{copy.eyebrow}</p>
                <h1>{copy.h1}</h1>
              </div>
              <div>
                <strong>{copy.highlight}</strong>
                <p>{copy.description}</p>
                <a className="nm-button nm-button--primary" href={whatsappHref} target="_blank" rel="noopener noreferrer">
                  {copy.ctaWhatsapp}
                  <ArrowUpRight aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </section>

        <section className="nm-service-intro section">
          <div className="container">
            <div className="nm-section-heading">
              <span className="nm-index">{sections.short.index}</span>
              <p className="nm-kicker">{sections.short.kicker}</p>
              <h2>{sections.short.title}</h2>
            </div>
            <div className="nm-service-intro__grid">
              <div>
                {sections.short.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              </div>
              <aside>
                <p className="nm-kicker">{sections.short.checklistTitle}</p>
                {sections.short.checklist.map((item) => <span key={item}><Check aria-hidden="true" />{item}</span>)}
              </aside>
            </div>
          </div>
        </section>

        <section className="nm-service-block section">
          <div className="container">
            <div className="nm-section-heading">
              <span className="nm-index">{sections.factors.index}</span>
              <p className="nm-kicker">{sections.factors.kicker}</p>
              <h2>{sections.factors.title}</h2>
            </div>
            <div className="nm-service-benefits">
              {sections.factors.items.map((factor, index) => (
                <article key={factor.title}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <h3>{factor.title}</h3>
                  <p>{factor.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="nm-service-showcase section">
          <div className="container">
            <div className="nm-section-heading">
              <span className="nm-index">{sections.market.index}</span>
              <p className="nm-kicker">{sections.market.kicker}</p>
              <h2>{sections.market.title}</h2>
              <p>{sections.market.intro}</p>
            </div>
            <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="bg-[var(--bg-surface)]">
                  <tr>
                    {sections.market.columns.map((column) => <th key={column} className="px-4 py-3 font-semibold">{column}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {sections.market.rows.map((row) => (
                    <tr key={row[0]} className="border-t border-[var(--border)]">
                      {row.map((cell, cellIndex) => (
                        <td key={`${row[0]}-${cellIndex}`} className="px-4 py-3 align-top text-[var(--text-secondary)]">
                          {cellIndex === 0 ? <strong className="font-semibold text-[var(--text)]">{cell}</strong> : cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-6 grid gap-6 md:grid-cols-2">
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)]">{copy.labels.notes}</p>
                <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {sections.market.notes.map((note) => <li key={note}>{note}</li>)}
                </ul>
              </div>
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)]">{copy.labels.sources}</p>
                <ul className="space-y-2 text-sm">
                  {sections.market.sources.map((source) => (
                    <li key={source.href}>
                      <a className="text-[var(--brand)] underline underline-offset-4 hover:no-underline" href={source.href} target="_blank" rel="noopener noreferrer nofollow">
                        {source.label}
                        <span className="sr-only"> ({copy.labels.external})</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="nm-related section">
          <div className="container">
            <p className="nm-kicker">{sections.types.kicker}</p>
            <div>
              {sections.types.items.map((item, index) => (
                <Link key={item.slug} href={`/${lang}/services/${item.slug}`}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                  <ArrowUpRight aria-hidden="true" />
                </Link>
              ))}
            </div>
            <p className="mt-8 max-w-3xl text-[var(--text-secondary)]">{sections.types.description}</p>
          </div>
        </section>

        <section className="nm-service-deliverables section">
          <div className="container">
            <div className="nm-section-heading">
              <span className="nm-index">{sections.included.index}</span>
              <p className="nm-kicker">{sections.included.kicker}</p>
              <h2>{sections.included.title}</h2>
            </div>
            <div>
              {sections.included.items.map((item, index) => (
                <p key={item}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <strong>{item}</strong>
                  <Check aria-hidden="true" />
                </p>
              ))}
            </div>
          </div>
        </section>

        <section className="nm-service-showcase section">
          <div className="container">
            <div className="nm-section-heading">
              <span className="nm-index">{sections.recurring.index}</span>
              <p className="nm-kicker">{sections.recurring.kicker}</p>
              <h2>{sections.recurring.title}</h2>
            </div>
            <div className="nm-service-showcase__grid">
              <div className="grid gap-4">
                {sections.recurring.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              </div>
              <ul className="list-disc space-y-2 pl-5 text-[var(--text-secondary)]">
                {sections.recurring.items.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
          </div>
        </section>

        <section className="nm-process section">
          <div className="container">
            <div className="nm-section-heading">
              <span className="nm-index">{sections.process.index}</span>
              <p className="nm-kicker">{sections.process.kicker}</p>
              <h2>{sections.process.title}</h2>
            </div>
            <div className="nm-service-process">
              {sections.process.steps.map((step, index) => (
                <article key={step.title}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="nm-service-faq section">
          <div className="container">
            <div className="nm-service-faq__heading">
              <span className="nm-index">{sections.faq.index}</span>
              <p className="nm-kicker">{sections.faq.kicker}</p>
            </div>
            <div>
              {sections.faq.items.map((item, index) => (
                <details key={item.q} open={index === 0}>
                  <summary>
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    {item.q}
                    <ChevronDown aria-hidden="true" />
                  </summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="nm-related section">
          <div className="container">
            <p className="nm-kicker">{sections.related.kicker}</p>
            <div>
              {sections.related.items.map((item, index) => (
                <Link key={item.id} href={relatedHref(lang, item)}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                  <ArrowUpRight aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="nm-service-cta">
          <div className="container">
            <div>
              <h2>{sections.cta.title}</h2>
              <p>{sections.cta.text}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a className="nm-button nm-button--primary" href={whatsappHref} target="_blank" rel="noopener noreferrer">
                {copy.ctaWhatsapp}
                <ArrowUpRight aria-hidden="true" />
              </a>
              <Link className="nm-button nm-button--primary" href={`/${lang}/devis`}>
                {copy.ctaQuote}
                <ArrowUpRight aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer lang={lang} />
    </div>
  )
}
