const metaTitles = {
  "site-web-premium-maroc": {
    en: "Is a premium website worth it in Morocco?",
    fr: "Faut-il un site web premium au Maroc ?",
  },
  "seo-maroc-2026": {
    en: "SEO priorities in Morocco for 2026",
    fr: "Les priorités SEO au Maroc en 2026",
  },
  "ecommerce-maroc": {
    en: "How to start an online store in Morocco",
    fr: "Lancer sa boutique en ligne au Maroc",
  },
  "marketing-reseaux-sociaux-maroc": {
    en: "Social media strategy in Morocco for 2026",
    fr: "Réseaux sociaux au Maroc en 2026",
  },
  "branding-identite-maroc": {
    en: "How to build a brand in Morocco",
    fr: "Créer une identité visuelle au Maroc",
  },
  "performance-web-mobile-maroc": {
    en: "How website speed affects conversions",
    fr: "Mesurer et améliorer la vitesse sur mobile",
  },
  "seo-local-maroc": {
    en: "How to improve local SEO in Morocco",
    fr: "Développer son référencement local au Maroc",
  },
  "design-ux-maroc-2026": {
    en: "UX design in Morocco for easier navigation",
    fr: "Design UX et parcours utilisateur au Maroc",
  },
  "twilio-whatsapp-automation": {
    en: "Automate WhatsApp messages with Twilio",
    fr: "Automatiser WhatsApp au Maroc avec Twilio",
  },
  "landing-page-ou-site-vitrine": {
    en: "Landing page or business website?",
    fr: "Faut-il une landing page ou un site vitrine ?",
  },
  "newsletter-entreprise-audience-existante": {
    en: "How to plan a company newsletter",
    fr: "Comment planifier une newsletter d’entreprise",
  },
  "preparer-catalogue-produit-ecommerce": {
    en: "Prepare your e-commerce product catalogue",
    fr: "Préparer son catalogue produit en ligne",
  },
  "seo-avant-refonte-site": {
    en: "SEO checklist for a website redesign",
    fr: "Préparer le SEO avant la refonte d’un site",
  },
  "prix-seo-maroc": {
    fr: "Combien coûte le SEO au Maroc ?",
  },
  "prix-creation-site-web-maroc": {
    fr: "Prix de création d’un site web au Maroc",
  },
  "site-sur-mesure-ou-template": {
    fr: "Site sur mesure ou template au Maroc ?",
  },
  "agence-seo-maroc": {
    fr: "Choisir une agence SEO au Maroc : 7 critères",
  },
  "agence-web-premium-maroc": {
    fr: "Choisir une agence web premium au Maroc",
  },
  "site-web-commerce-local-maroc": {
    fr: "Quel site pour un commerce local au Maroc ?",
  },
  "email-marketing-maroc-guide": {
    fr: "Guide de l’email marketing au Maroc en 2026",
  },
  "guide-ecommerce-pme-maroc": {
    fr: "E-commerce pour les PME au Maroc",
  },
  "seo-casablanca": {
    fr: "Comment améliorer son SEO local à Casablanca",
  },
}

export function getInsightMetaTitle(article, lang) {
  return metaTitles[article.id]?.[lang] || article.title[lang]
}
