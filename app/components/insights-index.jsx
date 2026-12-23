import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import insightsData from "../lib/insights-data.json"
import Navbar from "./navbar"
import Footer from "./footer"
import { PageHero } from "./page-hero"
import { typo } from "../lib/typography"

export function InsightsIndex({ lang }) {
  const isEnglish = lang === "en"
  const articles = insightsData.filter((article) => (article.locales || ["fr", "en"]).includes(lang))
  const dateFormatter = new Intl.DateTimeFormat(isEnglish ? "en-GB" : "fr-MA", { day: "numeric", month: "long", year: "numeric" })

  return (
    <div>
      <Navbar lang={lang} />
      <main id="main-content" tabIndex={-1}>
        <PageHero
          index="01"
          eyebrow={isEnglish ? "IDEAS & INSIGHTS" : "NOTES & PERSPECTIVES"}
          title={isEnglish ? "We think about the web as much as we build it." : "Nous pensons le web autant que nous le construisons."}
          description={isEnglish ? "Practical notes on design, technology, SEO, and digital growth in Morocco." : "Des notes concrètes sur le design, la technique, le SEO et la croissance digitale au Maroc."}
        />
        <section className="nm-insights section" aria-labelledby={`insights-title-${lang}`}>
          <div className="container">
            <div className="nm-section-heading">
              <span className="nm-index" aria-hidden="true">02</span>
              <p className="nm-kicker">{isEnglish ? "ALL ARTICLES" : "TOUS LES ARTICLES"}</p>
              <h2 id={`insights-title-${lang}`}>{isEnglish ? "Field notes from the studio." : "Les notes de terrain du studio."}</h2>
              <p>{typo(isEnglish ? "Design, development, SEO and acquisition: what we learn by building websites and brands in Morocco." : "Design, développement, SEO et acquisition : ce que nous apprenons en construisant des sites et des marques au Maroc.")}</p>
            </div>
            {articles.length ? (
              <div className="nm-insights__grid">
                {articles.map((article, index) => {
                  const title = article.title[lang] || article.title.fr
                  const category = article.category[lang] || article.category.fr
                  const readTime = article.readTime[lang] || article.readTime.fr
                  return (
                    <article key={article.id}>
                      <div>
                        <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                        <small>{category} / {readTime}</small>
                      </div>
                      <h2><Link href={`/${lang}/insights/${article.id}`}>{typo(title)}</Link></h2>
                      <p>{typo(article.excerpt[lang] || article.excerpt.fr)}</p>
                      <footer>
                        <time dateTime={article.date}>{dateFormatter.format(new Date(`${article.date}T00:00:00`))}</time>
                        <Link href={`/${lang}/insights/${article.id}`} aria-label={isEnglish ? `Read: ${title}` : `Lire : ${title}`}>
                          <ArrowUpRight aria-hidden="true" />
                        </Link>
                      </footer>
                    </article>
                  )
                })}
              </div>
            ) : (
              <p className="nm-insights__empty">{isEnglish ? "Articles are coming soon." : "Les articles arrivent bientôt."}</p>
            )}
          </div>
        </section>
      </main>
      <Footer lang={lang} />
    </div>
  )
}
