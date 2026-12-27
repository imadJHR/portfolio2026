import { StudioShowcase } from "./studio-showcase"
import Link from "next/link"
import { ArrowDown, ArrowUpRight } from "lucide-react"
import styles from "./hero.module.css"

const content = {
  fr: {
    title: ["Des idées", "qui prennent", "forme."],
    location: "Studio digital · Casablanca",
    intro: "Nemsi Media, agence web à Casablanca, crée des",
    web: "sites vitrines",
    shop: "boutiques en ligne",
    seo: "référencement naturel (SEO)",
    afterWeb: " et des ",
    afterShop: " optimisés pour le ",
    primary: "Démarrer un projet",
    secondary: "Découvrir nos services",
    compact: "Nos services",
  },
  en: {
    title: ["Where ideas", "take shape."],
    location: "Digital studio · Casablanca",
    intro: "At Nemsi Media in Casablanca, we build",
    web: "business websites",
    shop: "online stores",
    seo: "SEO",
    afterWeb: " and ",
    afterShop: " with a focus on ",
    primary: "Start your project",
    secondary: "Discover our services",
    compact: "Our services",
  },
}

export function Hero({ lang }) {
  const locale = lang === "en" ? "en" : "fr"
  const t = content[locale]
  const service = (slug) => `/${locale}/services/${slug}`

  return (
    <section id="home" className={styles.hero}>
      <div className="container">
        <div className={styles.stage}>
          <div>
            <p className={styles.location}><span className="nm-sun" aria-hidden="true" />{t.location}</p>
            <h1 className={styles.title}>
              {t.title.map((line) => (
                <span key={line}>{line} </span>
              ))}
            </h1>

            <p className={styles.intro}>
              {t.intro} <Link href={service("creation-site-web-maroc")}>{t.web}</Link>
              {t.afterWeb}
              <Link href={service("ecommerce-maroc")}>{t.shop}</Link>
              {t.afterShop}
              <Link href={service("seo-maroc")}>{t.seo}</Link>.
            </p>

            <div className={styles.actions}>
              <Link className="nm-button nm-button--primary" href={`/${locale}/devis`}>
                {t.primary}
                <ArrowUpRight aria-hidden="true" />
              </Link>
              <a className={styles.secondary} href="#services">
                <span>{t.secondary}</span><span>{t.compact}</span><ArrowDown aria-hidden="true" />
              </a>
            </div>
          </div>

          <StudioShowcase lang={locale} />
        </div>
      </div>
    </section>
  )
}
