const images = {
  "branding-identite-marque": "identity",
  "design-graphique-maroc": "print",
  "creation-site-web-maroc": "corporate-sites",
  "landing-page-maroc": "digital-content",
  "ecommerce-maroc": "ecommerce",
  "application-web-sur-mesure": "ui-ux",
  "creation-logiciel-windows-maroc": "web-apps",
  "ui-ux-identite-visuelle": "ui-ux",
  "seo-maroc": "seo",
  "publicite-payante-maroc": "ecommerce",
  "marketing-influence-maroc": "influence",
  "social-media-maroc": "digital-content",
  "production-photo-video-maroc": "digital-content",
  "email-marketing-maroc": "corporate-sites",
  "backend-api": "support",
  "maintenance-site-web": "seo",
}

export function serviceImage(slug) {
  const name = images[slug] ?? "corporate-sites"
  return {
    src: `/services/${name}.webp`,
    width: 1122,
    height: name === "influence" || name === "print" ? 850 : 1402,
  }
}
