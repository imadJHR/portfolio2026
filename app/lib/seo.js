export const SITE_URL = "https://www.nemsimedia.ma"
export const SITE_NAME = "Nemsi Media"
export const OG_IMAGE = `${SITE_URL}/api/og`
export const PHONE = "+212 6 45 28 82 16"
export const PHONE_ALT = "+212 709-120-432"
export const PHONE_ALT_TEL = "+212709120432"
export const EMAIL = "contact@nemsimedia.ma"
export const WHATSAPP = "+212645288216"

export const homeTitles = {
  fr: "Nemsi Media | Agence web et SEO à Casablanca",
  en: "Nemsi Media | Web design and SEO agency in Casablanca",
}

export const descriptions = {
  fr: "Notre agence crée des sites vitrines et des boutiques en ligne pour les entreprises au Maroc. Décrivez votre projet et recevez une réponse sous 24 h.",
  en: "We build business websites and online stores for companies across Morocco. Tell our Casablanca team about your project and get a reply within 24 hours.",
}
export const brandAliases = [
  "Nemsi Media",
  "Nemsi Media Maroc",
  "Nemsi Media Casablanca",
  "NemsiMedia",
  "NemsiMedia.ma",
  "nemsimedia",
  "nemsimedia.ma",
]

export const seoKeywords = [
  ...brandAliases,
  "agence web Casablanca",
  "agence web Maroc",
  "agence web à Casablanca",
  "création site web Casablanca",
  "référencement SEO Maroc",
  "SEO Casablanca",
  "site e-commerce Maroc",
  "marketing digital Casablanca",
  "site internet Casablanca",
  "développement web Maroc",
]

export const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: SITE_NAME,
  alternateName: brandAliases,
  slogan: "Des idées qui prennent forme.",
  url: SITE_URL,
  logo: `${SITE_URL}/logo/plein-jour/Vertical-Couleur.svg`,
  description: descriptions.fr,
  disambiguatingDescription: "Studio digital indépendant basé à Casablanca, Maroc. Site officiel : nemsimedia.ma.",
  email: EMAIL,
  telephone: PHONE,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Casablanca",
    addressRegion: "Casablanca-Settat",
    addressCountry: "MA",
  },
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "sales",
    telephone: PHONE,
    email: EMAIL,
    areaServed: "MA",
    availableLanguage: ["fr", "en"],
  },
  areaServed: {
    "@type": "Country",
    name: "Morocco",
  },
  sameAs: [
    "https://github.com/imadJHR",
    "https://www.linkedin.com/company/nemsi-media",
    "https://www.instagram.com/nemsimedia/",
  ],
  knowsAbout: [
    "Création de sites web",
    "Référencement naturel",
    "E-commerce",
    "Direction artistique",
    "Identité visuelle",
    "UI/UX design",
    "Applications web",
    "Marketing digital",
  ],
}

export const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: SITE_NAME,
  alternateName: brandAliases,
  url: SITE_URL,
  description: descriptions.fr,
  publisher: { "@id": `${SITE_URL}/#organization` },
  inLanguage: ["fr-MA", "en"],
}

export function localizedOrganizationSchema(lang) {
  return {
    ...organizationSchema,
    "@id": `${SITE_URL}/#organization`,
    description: descriptions[lang],
    disambiguatingDescription: lang === "en"
      ? "Independent digital studio based in Casablanca, Morocco. Official website: nemsimedia.ma."
      : organizationSchema.disambiguatingDescription,
    inLanguage: lang === "en" ? "en" : "fr-MA",
  }
}
