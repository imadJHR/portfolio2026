import { notFound } from "next/navigation"
import Navbar from "../../components/navbar"
import Footer from "../../components/footer"
import { PageHero } from "../../components/page-hero"
import { Contact } from "../../components/contact"
import { OG_IMAGE, SITE_NAME, SITE_URL } from "../../lib/seo"

const publicLocales = ["fr", "en"]
const isPublicLocale = (locale) => publicLocales.includes(locale)
const copy = {
  fr: { metaTitle: "Contacter notre agence web à Casablanca", metaDescription: "Contactez Nemsi Media à Casablanca par téléphone, e-mail ou WhatsApp. Précisez votre objectif et vos délais pour recevoir une réponse sous 24 h.", eyebrow: "CONTACT", title: "Commençons par une conversation simple.", description: "Parlez-nous du contexte, de l’objectif et du moment où vous souhaitez avancer." },
  en: { metaTitle: "Contact our web agency in Casablanca", metaDescription: "Reach Nemsi Media in Casablanca by phone, email or WhatsApp. Tell us your goals and timeline, and our team will reply within 24 hours.", eyebrow: "CONTACT", title: "Let’s start with a simple conversation.", description: "Tell us about the context, your goal and when you want to move forward." },
}
export const dynamicParams = false
export function generateStaticParams() { return publicLocales.map((locale) => ({ locale })) }
export async function generateMetadata({ params }) { const { locale } = await params; if (!isPublicLocale(locale)) return {}; const item = copy[locale]; const url = `${SITE_URL}/${locale}/contact`; return { title: item.metaTitle, description: item.metaDescription, alternates: { canonical: url, languages: { "fr-MA": `${SITE_URL}/fr/contact`, en: `${SITE_URL}/en/contact`, "x-default": `${SITE_URL}/fr/contact` } }, openGraph: { title: item.metaTitle, description: item.metaDescription, url, siteName: SITE_NAME, locale: locale === "en" ? "en_US" : "fr_MA", alternateLocale: [locale === "en" ? "fr_MA" : "en_US"], type: "website", images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: item.metaTitle }] }, twitter: { card: "summary_large_image", title: item.metaTitle, description: item.metaDescription, images: [OG_IMAGE] } } }
export default async function Page({ params }) { const { locale } = await params; if (!isPublicLocale(locale)) notFound(); const content = copy[locale]; return <div dir="ltr"><Navbar lang={locale} /><main id="main-content" tabIndex={-1}><PageHero lang={locale} eyebrow={content.eyebrow} title={content.title} description={content.description} /><Contact lang={locale} index="02" /></main><Footer lang={locale} /></div> }
