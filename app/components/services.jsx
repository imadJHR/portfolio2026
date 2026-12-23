import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { serviceCatalog } from "../lib/service-data"
import { serviceClusters } from "../lib/service-nav"

const serviceImages = [
  "/services/identity.webp",
  "/services/corporate-sites.webp",
  "/services/ecommerce.webp",
  "/services/web-apps.webp",
  "/services/ui-ux.webp",
  "/services/seo.webp",
  "/services/digital-content.webp",
  "/services/support.webp",
]

// Libellés compacts et différenciés pour les grilles de services.
// Chaque entrée reste alignée avec le name/title de la page de service correspondante.
const gridLabels = {
  "creation-logiciel-windows-maroc": { fr: ["Logiciels Windows sur mesure", "Gestion, facturation et outils métier sur mesure"], en: ["Custom Windows software", "Custom inventory, invoicing and business tools"] },
  "branding-identite-marque": { fr: ["Branding & identité", "Logo, système visuel et lignes directrices de marque"], en: ["Branding & identity", "Logo, visual system and brand guidelines"] },
  "creation-site-web-maroc": { fr: ["Création de sites web", "Sites vitrines et corporate rapides, responsive et structurés pour le SEO"], en: ["Website creation", "Fast, responsive showcase and corporate websites structured for SEO"] },
  "ecommerce-maroc": { fr: ["E-commerce", "Boutiques en ligne claires et simples à administrer"], en: ["E-commerce", "Clear online stores that are easy to manage"] },
  "application-web-sur-mesure": { fr: ["Applications web", "Plateformes et outils métier développés sur mesure"], en: ["Web applications", "Custom platforms and business tools"] },
  "ui-ux-identite-visuelle": { fr: ["Design UI/UX", "Interfaces, parcours utilisateur et design system"], en: ["UI/UX design", "Interfaces, user journeys and design systems"] },
  "seo-maroc": { fr: ["SEO & visibilité", "Fondations techniques solides et croissance organique"], en: ["SEO & visibility", "Strong technical foundations and organic growth"] },
  "social-media-maroc": { fr: ["Réseaux sociaux", "Stratégie, contenu et community management"], en: ["Social media", "Strategy, content and community management"] },
  "email-marketing-maroc": { fr: ["Email marketing", "Newsletters et automatisations pour fidéliser"], en: ["Email marketing", "Newsletters and automations that build loyalty"] },
  "maintenance-site-web": { fr: ["Maintenance", "Suivi technique, optimisation et amélioration continue"], en: ["Maintenance", "Technical monitoring, optimisation and continuous improvement"] },
  "design-graphique-maroc": { fr: ["Design graphique", "Visuels, flyers et déclinaisons pour la communication"], en: ["Graphic design", "Visuals, flyers and communication assets"] },
  "production-photo-video-maroc": { fr: ["Production photo & vidéo", "Shooting, montage et motion design pour le contenu"], en: ["Photo & video production", "Photography, editing and motion design for content"] },
  "marketing-influence-maroc": { fr: ["Marketing d’influence", "Collaborations créateurs et campagnes de contenu"], en: ["Influencer marketing", "Creator partnerships and content campaigns"] },
  "publicite-payante-maroc": { fr: ["Publicité payante", "Meta Ads, Google Ads et TikTok Ads au Maroc"], en: ["Paid advertising", "Meta Ads, Google Ads and TikTok Ads in Morocco"] },
  "landing-page-maroc": { fr: ["Landing pages", "Pages concentrées sur un objectif de conversion"], en: ["Landing pages", "Pages focused on a single conversion goal"] },
  "backend-api": { fr: ["Backend & API", "Architecture, bases de données et intégrations robustes"], en: ["Backend & API", "Architecture, databases and robust integrations"] },
}

// Regroupe les services par pôle. La structure des pôles est partagée avec la navigation
// via `service-nav.js` : la home affiche les trois groupes en cartes compactes,
// la page index conserve les grandes cartes illustrées.
const clusters = serviceClusters
const bySlug = Object.fromEntries(serviceCatalog.map((s) => [s.slug, s]))

const homeGroups = clusters.map((cluster, clusterIndex) => ({
  ...cluster,
  offset: clusters.slice(0, clusterIndex).reduce((total, item) => total + item.slugs.length, 0),
}))

export function Services({ lang, variant = "home" }) {
  const imageFor = (slug) => {
    const catalogIndex = serviceCatalog.findIndex((s) => s.slug === slug)
    return serviceImages[catalogIndex % serviceImages.length]
  }

  const card = (slug, index) => {
    const service = bySlug[slug]
    if (!service) return null
    const [title, description] = gridLabels[slug][lang]
    return (
      <Link href={`/${lang}/services/${slug}`} className="nm-service-card" key={slug}>
        <span className="nm-service-card__media">
          <Image src={imageFor(slug)} alt={lang === "en" ? `Illustration of the ${title} service` : `Illustration du service ${title}`} width={1122} height={1402} sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 25vw" />
        </span>
        <span className="nm-service-card__number">{String(index + 1).padStart(2, "0")}</span>
        <div className="nm-service-card__content">
          <h3>{title}</h3>
          <p>{description}</p>
        </div>
        <span className="nm-service-card__link">{lang === "en" ? "Discover" : "Découvrir"}<ArrowUpRight aria-hidden="true" /></span>
      </Link>
    )
  }

  const compactCard = (slug, position, groupId) => {
    const service = bySlug[slug]
    if (!service) return null
    const [title, description] = gridLabels[slug]?.[lang] || [service[lang]?.name || service.fr.name, service[lang]?.metaDescription || service.fr.metaDescription]
    return (
      <Link href={`/${lang}/services/${slug}`} className="nm-service-compact" key={`${groupId}-${slug}`}>
        <span className="nm-service-compact__number" aria-hidden="true">{String(position + 1).padStart(2, "0")}</span>
        <div className="nm-service-compact__content">
          <h4>{title}</h4>
          <p>{description}</p>
        </div>
        <span className="nm-service-compact__link">{lang === "en" ? "Discover" : "Découvrir"}<ArrowUpRight aria-hidden="true" /></span>
      </Link>
    )
  }

  if (variant === "index") {
    return (
      <section id="services" className="nm-services section">
        <div className="container">
          <div className="nm-section-heading">
            <span className="nm-index" aria-hidden="true">02</span>
            <p className="nm-kicker">{lang === "en" ? "AREAS OF EXPERTISE" : "CHAMPS D’EXPERTISE"}</p>
            <h2>{lang === "en" ? "Sixteen areas of expertise, one vision." : "Seize expertises, une seule vision."}</h2>
            <p>{lang === "en" ? "Our services cover the full digital brand journey: identity, website, application, marketing and maintenance." : "De l’identité au site, à l’application, au marketing et à la maintenance : tout le parcours digital."}</p>
          </div>
          {clusters.map((cluster) => (
            <div key={cluster.id} className="nm-service-cluster">
              <h3 className="nm-service-cluster__title">{lang === "en" ? cluster.en : cluster.fr}</h3>
              <div className="nm-service-grid">
                {cluster.slugs.map((slug, index) => card(slug, index))}
              </div>
            </div>
          ))}
        </div>
      </section>
    )
  }

  return (
    <section id="services" className="nm-services section" aria-labelledby={`home-services-title-${lang}`}>
      <div className="container">
        <div className="nm-section-heading">
          <span className="nm-index" aria-hidden="true">01</span>
          <p className="nm-kicker">{lang === "en" ? "AREAS OF EXPERTISE" : "CHAMPS D’EXPERTISE"}</p>
          <h2 id={`home-services-title-${lang}`}>{lang === "en" ? "All our services" : "Tous nos services"}</h2>
          <p>{lang === "en" ? "Web, acquisition and content: three areas of expertise, one clear starting point for your digital presence." : "Web, acquisition et contenu : trois pôles d’expertise, un point de départ clair pour votre présence digitale."}</p>
        </div>
        <div className="nm-service-groups">
          {homeGroups.map((group) => (
            <div key={group.id} className="nm-service-group">
              <h3 className="nm-service-cluster__title">{lang === "en" ? group.en : group.fr}</h3>
              <div className="nm-service-compact-grid">
                {group.slugs.map((slug, index) => compactCard(slug, group.offset + index, group.id))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
