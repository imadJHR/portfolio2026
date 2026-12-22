const metaTitles = {
  "site-web-premium-maroc": {
    en: "Premium website in Morocco: is it worth investing?",
    fr: "Site web premium au Maroc : quand investir ?",
  },
  "seo-maroc-2026": {
    en: "SEO in Morocco 2026: priorities for success",
    fr: "SEO Maroc 2026 : les priorités pour réussir",
  },
  "ecommerce-maroc": {
    en: "E-commerce in Morocco: a guide to getting started",
    fr: "E-commerce au Maroc : le guide pour se lancer",
  },
  "marketing-reseaux-sociaux-maroc": {
    en: "Social media in Morocco: 2026 strategy",
    fr: "Réseaux sociaux au Maroc : stratégie 2026",
  },
  "branding-identite-maroc": {
    en: "Branding in Morocco: building a strong brand",
    fr: "Identité visuelle au Maroc : logo et charte graphique",
  },
  "performance-web-mobile-maroc": {
    en: "Web performance: speed and conversion",
    fr: "Performance web mobile : mesurer et corriger",
  },
  "seo-local-maroc": {
    en: "Local SEO in Morocco: cities and visibility",
    fr: "SEO local au Maroc : méthode et visibilité",
  },
  "design-ux-maroc-2026": {
    en: "UX design in Morocco: effective interfaces",
    fr: "Design UX au Maroc : améliorer les parcours",
  },
  "twilio-whatsapp-automation": {
    en: "WhatsApp automation for your customers",
    fr: "Automatisation WhatsApp au Maroc : méthode Twilio",
  },
  "landing-page-ou-site-vitrine": {
    en: "Landing Page vs Business Website: Which to Choose?",
    fr: "Landing page ou site vitrine : lequel choisir ?",
  },
  "newsletter-entreprise-audience-existante": {
    en: "Business Newsletter: Plan for an Existing Audience",
    fr: "Newsletter d’entreprise : planifier pour son audience",
  },
  "preparer-catalogue-produit-ecommerce": {
    en: "How to prepare a product catalogue for e-commerce",
    fr: "Préparer un catalogue produit avant un site e-commerce",
  },
  "seo-avant-refonte-site": {
    en: "SEO Before a Website Redesign: What to Prepare",
    fr: "SEO avant une refonte de site : les points à préparer",
  },
  "prix-seo-maroc": {
    fr: "Prix SEO au Maroc : combien coûte le référencement",
  },
  "prix-creation-site-web-maroc": {
    fr: "Comment estimer le budget d'un site web au Maroc",
  },
  "site-sur-mesure-ou-template": {
    fr: "Site sur mesure ou template au Maroc ?",
  },
  "agence-seo-maroc": {
    fr: "Comment choisir une agence SEO au Maroc",
  },
  "agence-web-premium-maroc": {
    fr: "Agence web premium au Maroc : haut de gamme",
  },
  "site-web-commerce-local-maroc": {
    fr: "Site web pour commerce local au Maroc",
  },
  "email-marketing-maroc-guide": {
    fr: "Email marketing et emailing au Maroc : guide 2026",
  },
  "guide-ecommerce-pme-maroc": {
    fr: "Créer un site e-commerce PME au Maroc : guide",
  },
  "seo-casablanca": {
    fr: "SEO local à Casablanca et au Maroc : méthode",
  },
}

export function getInsightMetaTitle(article, lang) {
  return metaTitles[article.id]?.[lang] || article.title[lang]
}
