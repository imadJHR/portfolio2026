import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

import { navServices } from "../lib/service-nav"
import { PHONE_ALT, PHONE_ALT_TEL } from "../lib/seo"

const socials = [
  { label: "Instagram", href: "https://www.instagram.com/nemsimedia/" },
]

const content = {
  fr: {
    links: [["Studio", "/fr/a-propos"], ["Tarifs", "/fr/prix-creation-site-web-maroc"], ["Insights", "/fr/insights"], ["Contact", "/fr/contact"]],
    tagline: "Digital. Clair. Marocain.",
    location: "Casablanca, Maroc",
    top: "Retour en haut",
    allServices: "Tous les services",
    servicesLabel: "Services",
    quote: "Demander un devis",
    contactLabel: "Contact",
    socialLabel: "Réseaux",
    follow: "Suivre le studio",
  },
  en: {
    links: [["Studio", "/en/a-propos"], ["Pricing", "/en/prix-creation-site-web-maroc"], ["Insights", "/en/insights"], ["Contact", "/en/contact"]],
    tagline: "Digital. Clear. Moroccan.",
    location: "Casablanca, Morocco",
    top: "Back to top",
    allServices: "All services",
    servicesLabel: "Services",
    quote: "Request a quote",
    contactLabel: "Contact",
    socialLabel: "Social",
    follow: "Follow the studio",
  },
}

export default function Footer({ lang }) {
  const locale = lang === "en" ? "en" : "fr"
  const copy = content[locale] || content.fr
  const clusters = navServices(locale)
  return (
    <footer className="nm-footer">
      <div className="container">
        <div className="nm-footer__top">
          <Link href={`/${locale}`} className="nm-footer__brand" aria-label="Nemsi Media — accueil">
            <Image src="/logo/plein-jour/Principal-Nuit.svg" alt="Nemsi Media" width={777} height={100} />
          </Link>
          <p className="nm-footer__tagline">{copy.tagline}</p>
        </div>
        <div className="nm-footer__grid" data-nosnippet="">
          <nav aria-label={copy.servicesLabel} className="nm-footer__services">
            {clusters.map((cluster) => (
              <div key={cluster.id} className="nm-footer__cluster">
                <p className="nm-footer__cluster-label">{cluster.label}</p>
                <ul>{cluster.items.map((item) => <li key={item.slug}><Link href={`/${locale}/services/${item.slug}`}>{item.name}</Link></li>)}</ul>
              </div>
            ))}
            <div className="nm-footer__cluster">
              <p className="nm-footer__cluster-label">{copy.servicesLabel}</p>
              <ul>
                <li><Link href={`/${locale}/services`}>{copy.allServices}</Link></li>
                {copy.links.map(([label, href]) => <li key={href}><Link href={href}>{label}</Link></li>)}
              </ul>
            </div>
          </nav>
          <div className="nm-footer__contact">
            <p className="nm-footer__cluster-label">{copy.contactLabel}</p>
            <a href="mailto:contact@nemsimedia.ma">contact@nemsimedia.ma</a>
            <a href="tel:+212645288216">+212 6 45 28 82 16</a>
            <a href={`tel:${PHONE_ALT_TEL}`}>{PHONE_ALT}</a>
            <a href="https://wa.me/212645288216" target="_blank" rel="noopener noreferrer">WhatsApp</a>
            <p className="nm-footer__follow">{copy.follow}</p>
            <p className="nm-footer__cluster-label nm-footer__cluster-label--sub">{copy.socialLabel}</p>
            {socials.map((social) => (
              <a key={social.href} href={social.href} target="_blank" rel="noopener noreferrer">
                {social.label}<ArrowUpRight aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
        <div className="nm-footer__bottom">
          <span>© {new Date().getFullYear()} Nemsi Media · nemsimedia.ma</span>
          <span>{copy.location}</span>
          <Link href={`/${locale}/devis`} className="nm-footer__quote">{copy.quote}</Link>
          <a href="#top">{copy.top} ↑</a>
        </div>
      </div>
    </footer>
  )
}
