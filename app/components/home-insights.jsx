import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import insightsData from "../lib/insights-data.json"
import { typo } from "../lib/typography"

export function HomeInsights({ lang, index = "03" }) {
  const isEnglish = lang === "en"
  const articles = insightsData
    .filter((article) => (article.locales || ["fr", "en"]).includes(lang))
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 3)
  const dateFormatter = new Intl.DateTimeFormat(isEnglish ? "en" : "fr-MA", {
    day: "numeric",
    month: "long",
    year: "numeric",
  })

  return (
    <section className="nm-home-insights section" aria-labelledby={`home-insights-title-${lang}`}>
      <div className="container">
        <div className="nm-journal-heading">
          <div>
            <p className="nm-label"><span className="nm-index" aria-hidden="true">{index}</span>Insights</p>
            <h2 id={`home-insights-title-${lang}`}>{isEnglish ? "Studio notes" : "Le journal du studio"}</h2>
          </div>
          <Link className="nm-inline" href={`/${lang}/insights`}>{isEnglish ? "All articles" : "Tous les articles"}<ArrowUpRight aria-hidden="true" /></Link>
        </div>
        <div className="nm-home-insights__grid">
          {articles.map((article, index) => (
            <article key={article.id}>
              <div className="nm-home-insights__meta"><span>{String(index + 1).padStart(2, "0")}</span><small>{article.category[lang] || article.category.fr} / {article.readTime[lang] || article.readTime.fr}</small></div>
              <h3><Link href={`/${lang}/insights/${article.id}`}>{typo(article.title[lang] || article.title.fr)}</Link></h3>
              <p>{typo(article.excerpt[lang] || article.excerpt.fr)}</p>
              <footer><time dateTime={article.date}>{dateFormatter.format(new Date(`${article.date}T00:00:00`))}</time><Link href={`/${lang}/insights/${article.id}`} aria-label={isEnglish ? `Read: ${article.title.en}` : `Lire : ${article.title.fr}`}><ArrowUpRight aria-hidden="true" /><span className="sr-only">{isEnglish ? `Read ${article.title.en}` : `Lire ${article.title.fr}`}</span></Link></footer>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
