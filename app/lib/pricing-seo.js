import { OG_IMAGE, SITE_NAME, SITE_URL } from "./seo"
import { pricingContent } from "./pricing-data"

export const PRICING_PATH = "prix-creation-site-web-maroc"

export function buildPricingMetadata(lang) {
  const content = pricingContent[lang]
  const canonical = `${SITE_URL}/${lang}/${PRICING_PATH}`

  return {
    title: { absolute: content.metaTitle },
    description: content.metaDescription,
    alternates: {
      canonical,
      languages: {
        "fr-MA": `${SITE_URL}/fr/${PRICING_PATH}`,
        en: `${SITE_URL}/en/${PRICING_PATH}`,
        "x-default": `${SITE_URL}/fr/${PRICING_PATH}`,
      },
    },
    openGraph: {
      type: "website",
      title: `${content.h1} | ${SITE_NAME}`,
      description: content.metaDescription,
      url: canonical,
      siteName: SITE_NAME,
      locale: lang === "en" ? "en_US" : "fr_MA",
      alternateLocale: [lang === "en" ? "fr_MA" : "en_US"],
      images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: content.h1 }],
    },
    twitter: {
      card: "summary_large_image",
      title: content.metaTitle,
      description: content.metaDescription,
      images: [OG_IMAGE],
    },
  }
}

export function buildPricingSchemas(lang) {
  const content = pricingContent[lang]
  const url = `${SITE_URL}/${lang}/${PRICING_PATH}`
  const homeName = lang === "en" ? "Home" : "Accueil"
  const inLanguage = lang === "en" ? "en" : "fr-MA"

  return [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: content.metaTitle,
      description: content.metaDescription,
      inLanguage,
      isPartOf: { "@id": `${SITE_URL}/#website` },
      about: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: homeName, item: `${SITE_URL}/${lang}` },
        { "@type": "ListItem", position: 2, name: content.breadcrumb, item: url },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      inLanguage,
      mainEntity: content.sections.faq.items.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a },
      })),
    },
  ]
}
