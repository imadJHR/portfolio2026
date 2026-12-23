import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import styles from "./hero.module.css"

const content = {
  fr: {
    title: ["Des idées", "qui prennent", "forme."],
    intro: "Nemsi Media est un studio digital à Casablanca. Nous accompagnons les entreprises au Maroc dans la",
    web: "création de sites web",
    shop: "boutiques e-commerce",
    seo: "référencement naturel SEO",
    afterWeb: ", les ",
    afterShop: " et le ",
    primary: "Démarrer un projet",
    secondary: "Découvrir nos services",
    disciplines: ["Stratégie", "Design", "Développement"],
  },
  en: {
    title: ["Where ideas", "take shape."],
    intro: "Nemsi Media is a digital studio in Casablanca. We help businesses across Morocco with",
    web: "website design",
    shop: "e-commerce stores",
    seo: "SEO",
    afterWeb: ", ",
    afterShop: " and ",
    primary: "Start your project",
    secondary: "Discover our services",
    disciplines: ["Strategy", "Design", "Development"],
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
              <Link className={styles.primary} href={`/${locale}/devis`}>
                {t.primary}
                <ArrowUpRight aria-hidden="true" />
              </Link>
              <a className={styles.secondary} href="#services">
                {t.secondary}
              </a>
            </div>
          </div>

          <div className={styles.art} aria-hidden="true">
            <Image
              src="/plein-jour-casablanca.webp"
              alt=""
              width={1122}
              height={1402}
              priority
              fetchPriority="high"
              quality={68}
              sizes="(max-width: 860px) 88vw, (max-width: 1500px) 40vw, 600px"
            />
          </div>
        </div>

        <ul className={styles.disciplines}>
          {t.disciplines.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </section>
  )
}
