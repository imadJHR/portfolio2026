import { notFound } from "next/navigation"
import { ServiceChoiceGuide } from "../../components/service-choice-guide"
import Navbar from "../../components/navbar"
import Footer from "../../components/footer"
import { PageHero } from "../../components/page-hero"
import { Services } from "../../components/services"
import { OG_IMAGE, SITE_NAME, SITE_URL } from "../../lib/seo"

const publicLocales = ["fr", "en"]
const isPublicLocale = (locale) => publicLocales.includes(locale)
const copy = {
  fr: { metaTitle: "Services de notre agence digitale au Maroc", metaDescription: "Comparez nos services de création web, de marketing et de design à Casablanca. Trouvez la prestation adaptée à votre site, votre campagne ou votre marque.", eyebrow: "EXPERTISES", title: "Une agence digitale à Casablanca, une vision complète.", description: "De la stratégie de marque au site, au SEO et au marketing digital, nous gardons une même vision du début à la fin." },
  en: { metaTitle: "Digital agency services in Casablanca", metaDescription: "Explore our web development, marketing and branding services in Morocco. Find the right team to build a website, run a campaign or design your logo.", eyebrow: "EXPERTISE", title: "A digital agency in Casablanca with a complete vision.", description: "From brand strategy to websites, SEO and digital marketing, we maintain one vision from start to finish." },
}
export const dynamicParams = false
export function generateStaticParams() { return publicLocales.map((locale) => ({ locale })) }
export async function generateMetadata({ params }) { const { locale } = await params; if (!isPublicLocale(locale)) return {}; const item = copy[locale]; const url = `${SITE_URL}/${locale}/services`; return { title: item.metaTitle, description: item.metaDescription, alternates: { canonical: url, languages: { "fr-MA": `${SITE_URL}/fr/services`, en: `${SITE_URL}/en/services`, "x-default": `${SITE_URL}/fr/services` } }, openGraph: { title: item.metaTitle, description: item.metaDescription, url, siteName: SITE_NAME, locale: locale === "en" ? "en_US" : "fr_MA", alternateLocale: [locale === "en" ? "fr_MA" : "en_US"], type: "website", images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: item.metaTitle }] }, twitter: { card: "summary_large_image", title: item.metaTitle, description: item.metaDescription, images: [OG_IMAGE] } } }
export default async function Page({ params }) { const { locale } = await params; if (!isPublicLocale(locale)) notFound(); const content = copy[locale]; return <div dir="ltr"><Navbar lang={locale} /><main id="main-content" tabIndex={-1}><PageHero lang={locale} eyebrow={content.eyebrow} title={content.title} description={content.description} /><Services lang={locale} variant="index" /><ServiceChoiceGuide lang={locale} /></main><Footer lang={locale} /></div> }
