import { notFound } from "next/navigation"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import Navbar from "../../components/navbar"
import Footer from "../../components/footer"
import QuoteForm from "../../components/quote-form"
import { PageHero } from "../../components/page-hero"
import { OG_IMAGE, SITE_NAME, SITE_URL } from "../../lib/seo"

const publicLocales = ["fr", "en"]
const isPublicLocale = (locale) => publicLocales.includes(locale)
const copy = {
  fr: {
    metaTitle: "Demander un devis web ou SEO au Maroc",
    metaDescription: "Précisez vos besoins, votre budget et vos délais pour un site web ou une mission SEO. Relisez votre demande avant de l’envoyer à Nemsi Media sur WhatsApp.",
    eyebrow: "NOUVEAU PROJET",
    title: "Un périmètre clair avant de commencer.",
    description: "Quelques informations suffisent pour préparer une première estimation utile.",
    asideTitle: "Ce qui suit",
    steps: [
      ["01", "Échange", "Nous lisons votre demande et revenons avec les questions utiles sous 24 h."],
      ["02", "Périmètre & devis", "Vous recevez une proposition claire : livrables, étapes, délais et budget."],
      ["03", "Lancement", "Une fois le cadrage validé, nous planifions le démarrage."],
    ],
    note: "Vous préférez en parler directement ?",
    pricing: "Consulter nos tarifs de départ",
  },
  en: {
    metaTitle: "Request a website or SEO quote in Morocco",
    metaDescription: "Select the services you need, describe your website or SEO project and add your budget. Review your request before sending it to Nemsi Media on WhatsApp.",
    eyebrow: "NEW PROJECT",
    title: "A clear scope before we begin.",
    description: "A few details are enough to prepare a useful first estimate.",
    asideTitle: "What happens next",
    steps: [
      ["01", "Conversation", "We read your request and come back with the useful questions within 24 hours."],
      ["02", "Scope & quote", "You receive a clear proposal: deliverables, stages, timeline and budget."],
      ["03", "Kick-off", "Once the scope is approved, we plan the start of the project."],
    ],
    note: "Prefer to talk it through directly?",
    pricing: "See our starting prices",
  },
}
export const dynamicParams = false
export function generateStaticParams() { return publicLocales.map((locale) => ({ locale })) }
export async function generateMetadata({ params }) { const { locale } = await params; if (!isPublicLocale(locale)) return {}; const item = copy[locale]; const url = `${SITE_URL}/${locale}/devis`; return { title: item.metaTitle, description: item.metaDescription, alternates: { canonical: url, languages: { "fr-MA": `${SITE_URL}/fr/devis`, en: `${SITE_URL}/en/devis`, "x-default": `${SITE_URL}/fr/devis` } }, openGraph: { title: item.metaTitle, description: item.metaDescription, url, siteName: SITE_NAME, locale: locale === "en" ? "en_US" : "fr_MA", alternateLocale: [locale === "en" ? "fr_MA" : "en_US"], type: "website", images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: item.metaTitle }] }, twitter: { card: "summary_large_image", title: item.metaTitle, description: item.metaDescription, images: [OG_IMAGE] } } }
export default async function Page({ params }) {
  const { locale } = await params
  if (!isPublicLocale(locale)) notFound()
  const content = copy[locale]
  return (
    <div dir="ltr">
      <Navbar lang={locale} />
      <main id="main-content" tabIndex={-1}>
        <PageHero index="01" eyebrow={content.eyebrow} title={content.title} description={content.description} />
        <section className="nm-form-page section" aria-label={content.asideTitle}>
          <div className="container nm-quote-layout">
            <div className="nm-form-page__box"><QuoteForm lang={locale} /></div>
            <aside className="nm-quote-aside">
              <p className="nm-quote-aside__title">{content.asideTitle}</p>
              <ol>
                {content.steps.map(([number, title, text]) => (
                  <li key={number}><span aria-hidden="true">{number}</span><div><strong>{title}</strong>{text}</div></li>
                ))}
              </ol>
              <div>
                <p className="nm-quote-aside__note">{content.note}</p>
                <div className="nm-quote-aside__contact">
                  <a href="mailto:contact@nemsimedia.ma">contact@nemsimedia.ma</a>
                  <a href="tel:+212645288216">+212 6 45 28 82 16</a>
                </div>
              </div>
              <Link className="nm-quote-aside__link" href={`/${locale}/prix-creation-site-web-maroc`}>
                {content.pricing}<ArrowUpRight aria-hidden="true" />
              </Link>
            </aside>
          </div>
        </section>
      </main>
      <Footer lang={locale} />
    </div>
  )
}
