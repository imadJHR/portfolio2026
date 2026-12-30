import Image from "next/image"
import { serviceImage } from "../lib/service-images"
import Link from "next/link"
import { ArrowUpRight, Check, ChevronDown } from "lucide-react"
import Navbar from "./navbar"
import Footer from "./footer"
import { WhatsAppCta } from "./whatsapp-cta"
import { typo } from "../lib/typography"
import { frenchPricingOffers, frenchWebsiteDelivery } from "../lib/pricing-data"
import portfolioData from "../lib/portfolio-data.json"

const labels = {
  fr: { back: "Expertises", project: "Parler de ce projet", intro: "POURQUOI", audience: "Cette expertise est adaptée à", impact: "IMPACT", impactTitle: "Ce que cette solution change concrètement.", showcase: "SITE WEB", resources: "RESSOURCES", deliverables: "LIVRABLES", deliverablesTitle: "Ce que nous construisons avec vous.", method: "MÉTHODE", methodTitle: "Un processus lisible, du cadrage au lancement.", faq: "QUESTIONS", related: "EXPERTISES ASSOCIÉES", final: "Transformons votre besoin en plan d’action clair.", finalText: "Expliquez-nous l’objectif. Nous revenons avec une première direction adaptée à votre contexte." },
  en: { back: "Expertise", project: "Discuss this project", intro: "WHY", audience: "This expertise is right for", impact: "IMPACT", impactTitle: "What this solution changes in practical terms.", showcase: "WEBSITE", resources: "RESOURCES", deliverables: "DELIVERABLES", deliverablesTitle: "What we build with you.", method: "METHOD", methodTitle: "A clear process from scoping to launch.", faq: "QUESTIONS", related: "RELATED EXPERTISE", final: "Let’s turn your needs into a clear action plan.", finalText: "Tell us about your goal. We’ll come back with an initial direction suited to your context." },
}

function ServiceShowcase({ showcase, label, index, lang }) {
  return (
    <section className="nm-service-showcase section" aria-labelledby="formats-de-site">
      <div className="container">
        <div className="nm-section-heading">
          <span className="nm-index" aria-hidden="true">{String(index).padStart(2, "0")}</span>
          <p className="nm-kicker">{label}</p>
          <h2 id="formats-de-site">{showcase.title}</h2>
        </div>

        {showcase.formats ? (
          <div className="nm-website-formats">
            <div className="nm-website-formats__grid">
              {showcase.formats.map((offer) => {
                const [name, , included] = frenchPricingOffers[offer]

                return (
                  <article key={offer}>
                    <h3>{name}</h3>
                    <dl>
                      <dt>Délai indicatif</dt>
                      <dd className="nm-website-formats__delay">{frenchWebsiteDelivery[offer]}</dd>
                      <dt>Ce qui est inclus</dt>
                      <dd>{included}</dd>
                    </dl>
                  </article>
                )
              })}
            </div>
            <p className="nm-website-formats__note">{frenchWebsiteDelivery.start}</p>
            <Link className="nm-website-formats__pricing" href={`/${lang}/prix-creation-site-web-maroc`}>
              Voir les tarifs et conditions<ArrowUpRight aria-hidden="true" />
            </Link>
          </div>
        ) : null}

        {showcase.examples ? (
          <div className="nm-website-projects">
            <h3>Sites réalisés</h3>
            <div className="nm-website-projects__grid">
              {showcase.examples.map((example) => {
                const project = portfolioData.find(({ id }) => id === example.id)
                return (
                  <figure key={example.id}>
                    <Image
                      className="nm-website-projects__image"
                      src={example.image}
                      alt={example.imageAlt}
                      width={1360}
                      height={740}
                      sizes="(max-width: 630px) 85vw, (max-width: 960px) 44vw, 29vw"
                    />
                    <figcaption>
                      <a href={project.liveUrl}>Voir {example.name}<ArrowUpRight aria-hidden="true" /></a>
                      <p>{example.description}</p>
                    </figcaption>
                  </figure>
                )
              })}
            </div>
          </div>
        ) : null}

        <div className="nm-service-showcase__grid">
          {showcase.text.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </div>
      </div>
    </section>
  )
}

function SeoCaseStudy({ study, index }) {
  return (
    <section className="nm-service-case section" aria-labelledby="cas-client-seo">
      <div className="container">
        <div className="nm-section-heading">
          <span className="nm-index" aria-hidden="true">{String(index).padStart(2, "0")}</span>
          <p className="nm-kicker">Cas client</p>
          <h2 id="cas-client-seo">{study.title}</h2>
        </div>

        <div className="nm-service-case__changes">
          <p>{study.description}</p>
          <h3>Ce que nous avons changé</h3>
          <ul>
            {study.actions.map((action) => <li key={action}>{action}</li>)}
          </ul>
        </div>

        <div className="nm-service-case__results">
          <h3>Impressions et clics observés</h3>
          <p>{study.periods}</p>
          <div className="nm-service-case__pages">
            {study.pages.map((page) => (
              <article key={page.href}>
                <h4><a href={page.href}>{page.title}<ArrowUpRight aria-hidden="true" /></a></h4>
                <p>{page.result}</p>
              </article>
            ))}
          </div>
          <p className="nm-service-case__note">{study.note}</p>
        </div>
      </div>
    </section>
  )
}

export function ServiceDetailPage({ slug, content, relatedServices, lang }) {
  const copy = labels[lang]
  const showcaseCount = Number(Boolean(content.showcase))
  const optionalSections = showcaseCount + Number(Boolean(content.caseStudy))
  const indexes = {
    showcase: 3,
    caseStudy: 3 + showcaseCount,
    deliverables: 3 + optionalSections,
    process: 4 + optionalSections,
    faq: 5 + optionalSections,
  }
  const message = lang === "en" ? `Hello, I would like to discuss the ${content.name} service.` : `Bonjour, je souhaite discuter du service ${content.name}.`

  return <div><Navbar lang={lang} /><main id="main-content" tabIndex={-1}>
    <section id="home" className="nm-service-hero">
      <div className="container">
        <nav aria-label={lang === "en" ? "Breadcrumb" : "Fil d’Ariane"}>
          <Link href={`/${lang}/services`}>{copy.back}</Link><span aria-hidden="true">/</span><span>{content.name}</span>
        </nav>
        <div className="nm-service-hero__grid">
          <div>
            <h1>{typo(content.title)}</h1>
            <strong>{typo(content.highlight)}</strong>
            <p>{typo(content.description)}</p>
            <WhatsAppCta className="nm-button nm-button--primary" message={message} source="service_hero" language={lang}>
              {copy.project}<ArrowUpRight aria-hidden="true" />
            </WhatsAppCta>
          </div>
          <Image {...serviceImage(slug)} alt="" priority sizes="(max-width: 900px) 92vw, (max-width: 1500px) 36vw, 540px" />
        </div>
      </div>
    </section>
    <section className="nm-service-intro section"><div className="container"><div className="nm-section-heading"><span className="nm-index" aria-hidden="true">01</span><p className="nm-kicker">{copy.intro}</p><h2>{typo(content.introTitle)}</h2></div><div className="nm-service-intro__grid"><div>
      {content.intro.map((paragraph) => <p key={paragraph}>{typo(paragraph)}</p>)}
      {content.introLinks ? (
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          {content.introLinks.map(({ path, label }) => (
            <Link key={path} className="nm-inline mt-0" href={`/${lang}/${path}`}>
              {label}<ArrowUpRight aria-hidden="true" />
            </Link>
          ))}
        </div>
      ) : null}
    </div><aside><p className="nm-kicker">{copy.audience}</p>{content.audiences.map((audience) => <span key={audience}><Check aria-hidden="true" />{audience}</span>)}</aside></div></div></section>
    <section className="nm-service-block section"><div className="container"><div className="nm-section-heading"><span className="nm-index" aria-hidden="true">02</span><p className="nm-kicker">{copy.impact}</p><h2>{copy.impactTitle}</h2></div><div className="nm-service-benefits">{content.benefits.map((benefit, index) => <article key={benefit.title}><span>0{index + 1}</span><h3>{typo(benefit.title)}</h3><p>{typo(benefit.text)}</p></article>)}</div></div></section>
    {content.showcase ? <ServiceShowcase showcase={content.showcase} label={copy.showcase} index={indexes.showcase} lang={lang} /> : null}
    {content.caseStudy ? <SeoCaseStudy study={content.caseStudy} index={indexes.caseStudy} /> : null}
    <section className="nm-service-deliverables section"><div className="container"><div className="nm-section-heading"><span className="nm-index">{String(indexes.deliverables).padStart(2, "0")}</span><p className="nm-kicker">{copy.deliverables}</p><h2>{copy.deliverablesTitle}</h2></div><div>{content.deliverables.map((item, index) => <p key={item}><span>{String(index + 1).padStart(2, "0")}</span><strong>{typo(item)}</strong><Check aria-hidden="true" /></p>)}</div></div></section>
    <section className="nm-process section"><div className="container"><div className="nm-section-heading"><span className="nm-index">{String(indexes.process).padStart(2, "0")}</span><p className="nm-kicker">{copy.method}</p><h2>{copy.methodTitle}</h2></div><div className="nm-service-process">{content.process.map((step, index) => <article key={step.title}><span>{String(index + 1).padStart(2, "0")}</span><h3>{typo(step.title)}</h3><p>{typo(step.text)}</p></article>)}</div></div></section>
    <section className="nm-service-faq section"><div className="container"><div className="nm-service-faq__heading"><span className="nm-index">{String(indexes.faq).padStart(2, "0")}</span><p className="nm-kicker">{copy.faq}</p></div><div>{content.faq.map((item, index) => <details key={item.q} open={index === 0}><summary><span>0{index + 1}</span>{typo(item.q)}<ChevronDown aria-hidden="true" /></summary><p>{typo(item.a)}</p></details>)}</div></div></section>
    {content.resources ? <section className="nm-related section"><div className="container"><p className="nm-kicker">{copy.resources}</p><div className={content.resources.length === 1 ? "nm-related__grid nm-related__grid--single" : "nm-related__grid"}>{content.resources.map((resource, index) => <Link key={resource.id} href={`/${lang}/insights/${resource.id}`}><span>0{index + 1}</span><h3>{resource.title}</h3><p>{resource.description}</p><ArrowUpRight /></Link>)}</div></div></section> : null}
    <section className="nm-related section"><div className="container"><p className="nm-kicker">{copy.related}</p><div>{relatedServices.map((service, index) => <Link key={service.slug} href={`/${lang}/services/${service.slug}`}><span>0{index + 1}</span><h3>{service.name}</h3><p>{service.description}</p><ArrowUpRight /></Link>)}</div></div></section>
    <section className="nm-service-cta"><div className="container"><div><h2>{copy.final}</h2><p>{copy.finalText}</p></div><WhatsAppCta className="nm-button nm-button--primary" message={message} source="service_footer" language={lang}>{copy.project}<ArrowUpRight /></WhatsAppCta></div></section>
  </main><Footer lang={lang} /></div>
}
