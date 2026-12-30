import { notFound } from "next/navigation"
import { SITE_URL, brandAliases, descriptions, homeTitles, seoKeywords } from "../lib/seo"
import Navbar from "../components/navbar"
import { Hero } from "../components/hero"
import { Services } from "../components/services"
import { Solutions } from "../components/solutions"
import { HomeInsights } from "../components/home-insights"
import { LeadFaq } from "../components/lead-faq"
import { Contact } from "../components/contact"
import Footer from "../components/footer"

const publicLocales = ["fr", "en"]
const isPublicLocale = (locale) => publicLocales.includes(locale)
const homeImage = {
  url: `${SITE_URL}/nemsi-enseigne.webp`,
  width: 1536,
  height: 1024,
  type: "image/webp",
}
const content = {
  fr: { title: homeTitles.fr, serviceName: "Services web de Nemsi Media", imageAlt: "Enseigne violette et jaune de Nemsi Media sur une façade ensoleillée", language: "fr-MA", services: [["creation-site-web-maroc", "Création de sites web", "Sites vitrines premium rapides, responsives et optimisés pour le SEO au Maroc."], ["landing-page-maroc", "Landing pages", "Pages concentrées sur un objectif de conversion précis."], ["ecommerce-maroc", "Sites e-commerce", "Boutiques en ligne claires et simples à administrer."], ["application-web-sur-mesure", "Applications web", "Plateformes et outils métier développés sur mesure."], ["creation-logiciel-windows-maroc", "Logiciels Windows sur mesure", "Gestion, facturation et outils métier sur mesure."], ["ui-ux-identite-visuelle", "Design UI/UX", "Interfaces, parcours utilisateur et design system."], ["seo-maroc", "Référencement SEO", "Fondations techniques et croissance organique sur Google."], ["branding-identite-marque", "Identité de marque", "Logo, système visuel et lignes directrices de la marque."], ["design-graphique-maroc", "Design graphique", "Visuels, flyers et déclinaisons pour la communication."], ["production-photo-video-maroc", "Production photo & vidéo", "Shooting, montage et motion design pour le contenu."], ["social-media-maroc", "Réseaux sociaux", "Stratégie, contenu et community management."], ["email-marketing-maroc", "Email marketing", "Newsletters et automatisations pour fidéliser."], ["marketing-influence-maroc", "Marketing d’influence", "Collaborations créateurs et campagnes de contenu."], ["publicite-payante-maroc", "Publicité payante", "Meta Ads, Google Ads et TikTok Ads au Maroc."], ["maintenance-site-web", "Maintenance de sites web", "Suivi technique, optimisation et amélioration continue."], ["backend-api", "Backend & API", "Architecture, base de données et intégrations robustes."]] },
  en: { title: homeTitles.en, serviceName: "Nemsi Media web services", imageAlt: "Purple and yellow Nemsi Media sign on a sunlit façade", language: "en", services: [["creation-site-web-maroc", "Website design", "Fast, responsive premium business websites optimised for SEO in Morocco."], ["landing-page-maroc", "Landing pages", "Pages focused on one clear conversion goal."], ["ecommerce-maroc", "E-commerce websites", "Clear online stores that are simple to manage."], ["application-web-sur-mesure", "Web applications", "Custom platforms and business tools."], ["creation-logiciel-windows-maroc", "Custom Windows software", "Custom inventory, invoicing and business tools."], ["ui-ux-identite-visuelle", "UI/UX design", "Interfaces, user journeys and design systems."], ["seo-maroc", "SEO", "Technical foundations and organic growth on Google."], ["branding-identite-marque", "Brand identity", "Logo, visual system and brand guidelines."], ["design-graphique-maroc", "Graphic design", "Visuals, flyers and communication assets."], ["production-photo-video-maroc", "Photo & video production", "Photography, editing and motion design for content."], ["social-media-maroc", "Social media", "Strategy, content and community management."], ["email-marketing-maroc", "Email marketing", "Newsletters and automations that build loyalty."], ["marketing-influence-maroc", "Influencer marketing", "Creator partnerships and content campaigns."], ["publicite-payante-maroc", "Paid advertising", "Meta Ads, Google Ads and TikTok Ads in Morocco."], ["maintenance-site-web", "Website maintenance", "Technical monitoring, optimisation and continuous improvement."], ["backend-api", "Backend & API", "Architecture, databases and robust integrations."]] },
}

export const dynamicParams = false
export function generateStaticParams() { return publicLocales.map((locale) => ({ locale })) }
export async function generateMetadata({ params }) {
  const { locale } = await params
  if (!isPublicLocale(locale)) return {}
  const item = content[locale]
  const description = descriptions[locale]
  return { title: { absolute: item.title }, description, keywords: seoKeywords, alternates: { canonical: `${SITE_URL}/${locale}`, languages: { "fr-MA": `${SITE_URL}/fr`, en: `${SITE_URL}/en`, "x-default": `${SITE_URL}/fr` } }, openGraph: { title: item.title, description, url: `${SITE_URL}/${locale}`, siteName: "Nemsi Media", locale: locale === "en" ? "en_US" : "fr_MA", alternateLocale: [locale === "en" ? "fr_MA" : "en_US"], type: "website", images: [{ ...homeImage, alt: item.imageAlt }] }, twitter: { card: "summary_large_image", title: item.title, description, images: [homeImage.url] }, other: { "geo.region": "MA-CAS", "geo.placename": "Casablanca" } }
}
export default async function HomePage({ params }) {
  const { locale } = await params
  if (!isPublicLocale(locale)) notFound()
  const item = content[locale]
  const description = descriptions[locale]
  const pageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${SITE_URL}/${locale}#webpage`,
    url: `${SITE_URL}/${locale}`,
    name: item.title,
    alternateName: brandAliases,
    description,
    inLanguage: item.language,
    isPartOf: { "@id": `${SITE_URL}/#website` },
    about: { "@id": `${SITE_URL}/#organization` },
    publisher: { "@id": `${SITE_URL}/#organization` },
    primaryImageOfPage: {
      "@type": "ImageObject",
      contentUrl: homeImage.url,
      width: homeImage.width,
      height: homeImage.height,
      caption: item.imageAlt,
    },
  }
  const serviceSchema = { "@context": "https://schema.org", "@type": "ItemList", name: item.serviceName, itemListElement: item.services.map(([slug, name, serviceDescription], index) => ({ "@type": "ListItem", position: index + 1, item: { "@type": "Service", name, description: serviceDescription, url: `${SITE_URL}/${locale}/services/${slug}`, areaServed: { "@type": "Country", name: "Morocco" }, provider: { "@id": `${SITE_URL}/#organization` } } })) }
  return <div className="ltr" dir="ltr"><Navbar lang={locale} /><main id="main-content" tabIndex={-1}><Hero lang={locale} /><Services lang={locale} /><Solutions lang={locale} /><HomeInsights lang={locale} /><LeadFaq lang={locale} /><Contact lang={locale} /></main><Footer lang={locale} /><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pageSchema) }} /><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }} /></div>
}
