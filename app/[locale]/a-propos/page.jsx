import { notFound } from "next/navigation"
import { StudioPage } from "../../components/studio-page"
import { OG_IMAGE, SITE_NAME, SITE_URL } from "../../lib/seo"

const publicLocales = ["fr", "en"]
const isPublicLocale = (locale) => publicLocales.includes(locale)
const copy = {
  fr: { title: "Nemsi Media | Studio digital indépendant à Casablanca", description: "Découvrez le studio Nemsi Media à Casablanca et notre façon de travailler, du premier échange sur votre marque au design et au développement du site." },
  en: { title: "Nemsi Media | Independent studio in Casablanca", description: "Meet the Casablanca studio behind Nemsi Media. See how we bring brand strategy, interface design and web development together on each project." },
}
export const dynamicParams = false
export function generateStaticParams() { return publicLocales.map((locale) => ({ locale })) }
export async function generateMetadata({ params }) { const { locale } = await params; if (!isPublicLocale(locale)) return {}; const item = copy[locale]; const url = `${SITE_URL}/${locale}/a-propos`; return { title: { absolute: item.title }, description: item.description, alternates: { canonical: url, languages: { "fr-MA": `${SITE_URL}/fr/a-propos`, en: `${SITE_URL}/en/a-propos`, "x-default": `${SITE_URL}/fr/a-propos` } }, openGraph: { title: item.title, description: item.description, url, siteName: SITE_NAME, locale: locale === "en" ? "en_US" : "fr_MA", alternateLocale: [locale === "en" ? "fr_MA" : "en_US"], type: "website", images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: item.title }] }, twitter: { card: "summary_large_image", title: item.title, description: item.description, images: [OG_IMAGE] } } }
export default async function Page({ params }) { const { locale } = await params; if (!isPublicLocale(locale)) notFound(); return <StudioPage lang={locale} /> }
