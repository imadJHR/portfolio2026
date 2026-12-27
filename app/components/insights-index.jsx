import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import insightsData from "../lib/insights-data.json"
import { ArticleFilter } from "./article-filter"
import Navbar from "./navbar"
import Footer from "./footer"
import { PageHero } from "./page-hero"
import { typo } from "../lib/typography"

export function InsightsIndex({ lang }) {
  const isEnglish = lang === "en"
  const articles = insightsData
    .filter((article) => (article.locales || ["fr", "en"]).includes(lang))
    .sort((a, b) => b.date.localeCompare(a.date))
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
        <section className="nm-insights section" aria-label="Articles">
          <div className="container">
            {articles.length ? (
              <ArticleFilter lang={lang} categories={articles.map((article) => article.category[lang] || article.category.fr)}>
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
              </ArticleFilter>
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
