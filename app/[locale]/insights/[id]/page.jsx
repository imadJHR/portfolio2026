import { notFound } from "next/navigation"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import insightsData from "../../../lib/insights-data.json"
import Navbar from "../../../components/navbar"
import Footer from "../../../components/footer"
import { getTranslation } from "../../../lib/i18n"
import { OG_IMAGE, SITE_URL } from "../../../lib/seo"
import { getInsightMetaTitle } from "../../../lib/insight-seo"
import { frenchPricingOffers } from "../../../lib/pricing-data"
import { getInsightLinks } from "../../../lib/insight-links"
import { getServiceBySlug } from "../../../lib/service-data"
import { InsightWhatsAppCta } from "../../../components/insight-whatsapp-cta"
import { typo } from "../../../lib/typography"

const publicLocales = ["fr", "en"]
const isPublicLocale = (locale) => publicLocales.includes(locale)
const getArticleLocales = (article) => article.locales || publicLocales
const supportsArticleLocale = (article, locale) => getArticleLocales(article).includes(locale)
const copy = {
  fr: {
    back: "← Retour aux articles",
    published: "Publié le",
    related: "Pour aller plus loin",
    prefix: "Découvrez notre expertise en",
    suffix: "pour passer de la lecture à un plan d’action adapté à votre projet.",
    ctaTitle: "Vous avez aimé cet article ?",
    ctaText: "Contactez-nous pour discuter de votre projet web.",
    cta: "Discuter sur WhatsApp",
    quote: "Demander un devis",
    home: "Accueil",
    index: "Insights",
    breadcrumb: "Fil d’Ariane",
    toc: "Sommaire",
    category: "Catégorie",
    reading: "Lecture",
    dateLabel: "Publication",
    sources: "Sources",
    next: "À lire aussi",
    readMore: "Lire l’article",
    whatsapp: "https://wa.me/212645288216?text=Bonjour%2C%20je%20souhaite%20discuter%20de%20mon%20projet%20web.",
  },
  en: {
    back: "← Back to insights",
    published: "Published on",
    related: "Go further",
    prefix: "Discover our expertise in",
    suffix: "to turn what you have read into an action plan tailored to your project.",
    ctaTitle: "Enjoyed this article?",
    ctaText: "Contact us to discuss your web project.",
    cta: "Chat on WhatsApp",
    quote: "Request a quote",
    home: "Home",
    index: "Insights",
    breadcrumb: "Breadcrumb",
    toc: "Contents",
    category: "Category",
    reading: "Reading time",
    dateLabel: "Published",
    sources: "Sources",
    next: "Read next",
    readMore: "Read article",
    whatsapp: "https://wa.me/212645288216?text=Hello%2C%20I%20would%20like%20to%20discuss%20my%20web%20project.",
  },
}

const guidePricing = {
  "prix-creation-site-web-maroc": {
    title: "Nos tarifs de création de site web",
    offers: [frenchPricingOffers.siteVitrine, frenchPricingOffers.siteEcommerce],
    note: "Le devis final dépend du périmètre. Le nom de domaine et l’hébergement sont facturés séparément.",
  },
  "prix-seo-maroc": {
    title: "Nos tarifs SEO au Maroc",
    offers: [frenchPricingOffers.auditSeo, frenchPricingOffers.seoMensuel],
    note: "Le devis précise les pages à travailler et les livrables adaptés à votre site.",
  },
}

export const dynamicParams = true

export function generateStaticParams() {
  return insightsData.flatMap((article) => getArticleLocales(article).map((locale) => ({ locale, id: article.id })))
}

export async function generateMetadata({ params }) {
  const { locale, id } = await params
  const article = insightsData.find((item) => item.id === id)
  if (!isPublicLocale(locale) || !article || !supportsArticleLocale(article, locale)) notFound()

  const title = getInsightMetaTitle(article, locale)
  const description = article.excerpt[locale]
  const url = `${SITE_URL}/${locale}/insights/${id}`
  const articleLocales = getArticleLocales(article)
  const languages = Object.fromEntries(articleLocales.map((lang) => [lang === "fr" ? "fr-MA" : "en", `${SITE_URL}/${lang}/insights/${id}`]))
  languages["x-default"] = `${SITE_URL}/${articleLocales.includes("fr") ? "fr" : articleLocales[0]}/insights/${id}`

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "article",
      url,
      locale: locale === "en" ? "en_US" : "fr_MA",
      ...(articleLocales.length > 1 ? { alternateLocale: [locale === "en" ? "fr_MA" : "en_US"] } : {}),
      publishedTime: article.date,
      modifiedTime: article.updatedAt || article.date,
      authors: ["Nemsi Media"],
      images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: article.title[locale] }],
    },
    twitter: { card: "summary_large_image", title, description, images: [OG_IMAGE] },
    alternates: {
      canonical: url,
      languages,
    },
  }
}

function articleLinkHref(locale, link) {
  if (link.page) return `/${locale}/${link.page}`
  if (link.insight) return `/${locale}/insights/${link.insight}`
  return `/${locale}/services/${link.service}`
}

function ArticlePricing({ pricing, locale, quoteLabel }) {
  return (
    <section className="nm-article-pricing" aria-labelledby="tarifs-du-guide">
      <h2 id="tarifs-du-guide">{pricing.title}</h2>
      <dl className="nm-article-pricing__offers">
        {pricing.offers.map(([name, price, included]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>
              <strong>{price}</strong>
              <p>{included}</p>
            </dd>
          </div>
        ))}
      </dl>
      <p className="nm-article-pricing__note">{pricing.note}</p>
      <Link className="nm-button nm-button--primary" href={`/${locale}/devis`}>
        {quoteLabel}<ArrowUpRight aria-hidden="true" />
      </Link>
    </section>
  )
}

function ArticleBody({ article, locale, labels }) {
  const sections = article.sections?.[locale]

  if (!sections) {
    return (article.content?.[locale] || article.content?.fr || []).map((paragraph, index) => <p key={index}>{typo(paragraph)}</p>)
  }

  return sections.map((section, sectionIndex) => (
    <section key={section.heading} id={`section-${sectionIndex + 1}`} className="nm-prose__section">
      <h2>{typo(section.heading)}</h2>
      {section.paragraphs?.map((paragraph, index) => <p key={index}>{typo(paragraph)}</p>)}
      {section.list?.length ? <ul>{section.list.map((item) => <li key={item}>{typo(item)}</li>)}</ul> : null}
      {section.links?.length ? (
        <p className="nm-prose__links">
          {section.links.map((link, index) => (
            <span key={`${link.label}-${index}`}>
              {index > 0 ? <span aria-hidden="true">·</span> : null}
              <Link href={articleLinkHref(locale, link)}>{link.label}</Link>
            </span>
          ))}
        </p>
      ) : null}
      {section.sources?.length ? (
        <div className="nm-prose__sources">
          <p>{labels.sources}</p>
          <ul>
            {section.sources.map((source) => (
              <li key={source.href}><a href={source.href} target="_blank" rel="noopener noreferrer">{source.label}</a></li>
            ))}
          </ul>
        </div>
      ) : null}
      {section.table ? (
        <div className="nm-prose__table" tabIndex={0} role="region" aria-label={section.heading}>
          <table>
            <thead><tr>{section.table.headers.map((header) => <th key={header} scope="col">{header}</th>)}</tr></thead>
            <tbody>
              {section.table.rows.map((row, rowIndex) => (
                <tr key={rowIndex}>{row.map((cell, cellIndex) => <td key={cellIndex}>{cell}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </section>
  ))
}

export default async function ArticlePage({ params }) {
  const { locale, id } = await params
  if (!isPublicLocale(locale)) notFound()

  const article = insightsData.find((item) => item.id === id)
  if (!article || !supportsArticleLocale(article, locale)) notFound()

  const labels = copy[locale]
  const pricing = locale === "fr" ? guidePricing[id] : undefined
  const t = getTranslation(locale)
  const links = getInsightLinks(id)
  const service = links ? getServiceBySlug(links.service) : null
  const related = (links?.related || []).map((relatedId) => insightsData.find((item) => item.id === relatedId)).filter((item) => item && supportsArticleLocale(item, locale))
  const sections = article.sections?.[locale]
  const articleNumber = String(insightsData.findIndex((item) => item.id === id) + 1).padStart(2, "0")
  const date = new Date(`${article.date}T00:00:00`)
  const dateLabel = new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "fr-MA", { day: "numeric", month: "long", year: "numeric" }).format(date)
  const url = `${SITE_URL}/${locale}/insights/${id}`
  const articleSchema = { "@context": "https://schema.org", "@type": "Article", "@id": `${url}#article`, headline: article.title[locale], description: article.excerpt[locale], datePublished: article.date, dateModified: article.updatedAt || article.date, inLanguage: locale === "en" ? "en" : "fr-MA", mainEntityOfPage: url, image: OG_IMAGE, isPartOf: { "@id": `${SITE_URL}/#website` }, author: { "@id": `${SITE_URL}/#organization` }, publisher: { "@id": `${SITE_URL}/#organization` } }
  const breadcrumbSchema = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: labels.home, item: `${SITE_URL}/${locale}` }, { "@type": "ListItem", position: 2, name: labels.index, item: `${SITE_URL}/${locale}/insights` }, { "@type": "ListItem", position: 3, name: article.title[locale], item: url }] }

  return (
    <div className="ltr" dir="ltr">
      <Navbar lang={locale} t={t} availableLocales={getArticleLocales(article)} />
      <main id="main-content" tabIndex={-1}>
        <article className="nm-article">
          <header className="nm-article__header">
            <div className="container">
              <nav className="nm-article__crumbs" aria-label={labels.breadcrumb}>
                <Link href={`/${locale}/insights`}>{labels.back}</Link>
                <span aria-hidden="true">/</span>
                <span>{article.category[locale]}</span>
              </nav>
              <div className="nm-article__head">
                <span className="nm-article__index" aria-hidden="true">{articleNumber}</span>
                <div>
                  <p className="nm-article__category">
                    {article.category[locale]} <span aria-hidden="true">·</span> {article.readTime[locale] || article.readTime.fr}
                  </p>
                  <h1 className="nm-article__title">{typo(article.title[locale])}</h1>
                  <p className="nm-article__excerpt">{typo(article.excerpt[locale])}</p>
                  <div className="nm-article__meta">
                    <span>{article.author}</span>
                    <time dateTime={article.date}>{labels.published} {dateLabel}</time>
                    <span>{article.readTime[locale] || article.readTime.fr}</span>
                  </div>
                </div>
              </div>
            </div>
          </header>

          <div className="container nm-article__body">
            <aside className="nm-article__rail">
              <dl className="nm-article__facts">
                <div><dt>{labels.category}</dt><dd>{article.category[locale]}</dd></div>
                <div><dt>{labels.reading}</dt><dd>{article.readTime[locale] || article.readTime.fr}</dd></div>
                <div><dt>{labels.dateLabel}</dt><dd><time dateTime={article.date}>{dateLabel}</time></dd></div>
              </dl>
              {sections?.length ? (
                <nav className="nm-article__toc" aria-label={labels.toc}>
                  <p className="nm-kicker">{labels.toc}</p>
                  <ol>
                    {sections.map((section, index) => (
                      <li key={section.heading}>
                        <a href={`#section-${index + 1}`}><span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>{section.heading}</a>
                      </li>
                    ))}
                  </ol>
                </nav>
              ) : null}
            </aside>

            <div className="nm-article__content nm-prose">
              {pricing ? <ArticlePricing pricing={pricing} locale={locale} quoteLabel={labels.quote} /> : null}
              <ArticleBody article={article} locale={locale} labels={labels} />
              {service ? (
                <aside className="nm-article__bridge">
                  <p className="nm-kicker">{labels.related}</p>
                  <p>
                    {labels.prefix}{" "}
                    <Link href={`/${locale}/services/${service.slug}`}>{service[locale].name}</Link>{" "}
                    {labels.suffix}
                  </p>
                </aside>
              ) : null}
            </div>
          </div>
        </article>

        {related.length ? (
          <section className="nm-related section" aria-labelledby="article-related-title">
            <div className="container">
              <p className="nm-kicker">{labels.next}</p>
              <h2 id="article-related-title" className="sr-only">{labels.next}</h2>
              <div className={related.length === 2 ? "nm-related__grid--pair" : undefined}>
                {related.map((item, index) => (
                  <Link key={item.id} href={`/${locale}/insights/${item.id}`}>
                    <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                    <h3>{typo(item.title[locale] || item.title.fr)}</h3>
                    <p>{item.category[locale] || item.category.fr} · {item.readTime[locale] || item.readTime.fr}</p>
                    <ArrowUpRight aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        <section className="nm-service-cta" aria-labelledby="article-cta-title">
          <div className="container">
            <div>
              <h2 id="article-cta-title">{labels.ctaTitle}</h2>
              <p>{labels.ctaText}</p>
            </div>
            <div className="flex flex-wrap items-center gap-6">
              <Link className="nm-button nm-button--primary" href={`/${locale}/devis`}>
                {labels.quote}<ArrowUpRight aria-hidden="true" />
              </Link>
              <InsightWhatsAppCta href={labels.whatsapp} language={locale} className="nm-service-cta__link">
                {labels.cta}<ArrowUpRight aria-hidden="true" />
              </InsightWhatsAppCta>
            </div>
          </div>
        </section>
      </main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <Footer lang={locale} t={t} />
    </div>
  )
}
