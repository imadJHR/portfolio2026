import Image from "next/image"
import Link from "next/link"
import { ArrowDown, ArrowUpRight, Plus } from "lucide-react"
import { serviceCatalog } from "../lib/service-data"
import { serviceClusters } from "../lib/service-nav"
import { serviceImage } from "../lib/service-images"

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

const clusters = serviceClusters
const bySlug = Object.fromEntries(serviceCatalog.map((s) => [s.slug, s]))

export function Services({ lang, variant = "home" }) {
  const card = (slug, index) => {
    const service = bySlug[slug]
    if (!service) return null
    const [title, description] = gridLabels[slug][lang]
    return (
      <Link href={`/${lang}/services/${slug}`} className="nm-service-card" key={slug}>
        <span className="nm-service-card__media">
          <Image {...serviceImage(slug)} alt={lang === "en" ? `Illustration of the ${title} service` : `Illustration du service ${title}`} sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 25vw" />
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

  const compactCard = (slug) => {
    const service = bySlug[slug]
    if (!service) return null
    const [title, description] = gridLabels[slug]?.[lang] || [service[lang]?.name || service.fr.name, service[lang]?.metaDescription || service.fr.metaDescription]
    return (
      <Link href={`/${lang}/services/${slug}`} className="nm-service-compact" key={slug}>
        <div className="nm-service-compact__content">
          <h4>{title}</h4>
          <p>{description}</p>
        </div>
        <span className="nm-service-compact__link">
          {lang === "en" ? "Discover" : "Découvrir"} <ArrowUpRight aria-hidden="true" />
        </span>
      </Link>
    )
  }

  if (variant === "index") {
    return (
      <section id="services" className="nm-services section">
        <div className="container">
          <nav className="nm-jump" aria-label={lang === "en" ? "Areas of expertise" : "Champs d’expertise"}>
            {clusters.map((cluster) => (
              <a key={cluster.id} href={`#${cluster.id}`}>{cluster[lang]}<ArrowDown aria-hidden="true" /></a>
            ))}
          </nav>
          {clusters.map((cluster) => (
            <div key={cluster.id} id={cluster.id} className="nm-service-cluster">
              <h2 className="nm-service-cluster__title">{cluster[lang]}</h2>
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
      <div className="container nm-directory">
        <div className="nm-directory__intro">
          <p className="nm-label"><span className="nm-index" aria-hidden="true">01</span>{lang === "en" ? "Expertise" : "Expertises"}</p>
          <h2 id={`home-services-title-${lang}`}>{lang === "en" ? "All our services" : "Tous nos services"}</h2>
          <p>{lang === "en" ? "Choose an area to explore what we can do for your business." : "Choisissez un domaine pour découvrir les services adaptés à votre projet."}</p>
          <Link className="nm-inline" href={`/${lang}/services`}>{lang === "en" ? "Explore the catalogue" : "Explorer le catalogue"}<ArrowUpRight aria-hidden="true" /></Link>
        </div>
        <div className="nm-service-groups">
          {clusters.map((group) => (
            <details key={group.id} className="nm-service-group">
              <summary>
                <Image {...serviceImage(group.slugs[0])} alt="" sizes="(max-width: 600px) 54px, 112px" />
                <h3><span className="nm-service-cluster__title">{group[lang]}</span> <sup>{String(group.slugs.length).padStart(2, "0")}</sup></h3>
                <Plus aria-hidden="true" />
              </summary>
              <div className="nm-service-compact-grid">{group.slugs.map(compactCard)}</div>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
