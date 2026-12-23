import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import Navbar from "./navbar"
import Footer from "./footer"
import { PageHero } from "./page-hero"

export function StudioPage({ lang }) {
  const isEnglish = lang === "en"
  const values = isEnglish ? [
    ["01", "Clarity", "We remove the unnecessary so the message, interface, and decision become obvious."],
    ["02", "Precision", "We care for the system and small details that make an experience feel credible."],
    ["03", "Independence", "No copied formula. Every project starts from its real context."],
    ["04", "Continuity", "We build a foundation that can evolve, not just a beautiful one-off delivery."],
  ] : [
    ["01", "Clarté", "Nous retirons le superflu pour rendre le message, l’interface et la décision évidents."],
    ["02", "Précision", "Nous soignons le système et les petits détails qui rendent une expérience crédible."],
    ["03", "Indépendance", "Pas de recette copiée. Chaque projet part de son contexte réel."],
    ["04", "Continuité", "Nous construisons une base capable d’évoluer, pas seulement une belle livraison ponctuelle."],
  ]
  const steps = isEnglish ? [
    ["01", "Understand the context"],
    ["02", "Define the direction"],
    ["03", "Design and build"],
    ["04", "Launch and evolve"],
  ] : [
    ["01", "Comprendre le contexte"],
    ["02", "Définir la direction"],
    ["03", "Concevoir et construire"],
    ["04", "Lancer et faire évoluer"],
  ]
  const pillars = isEnglish ? [
    ["Art direction & identity", "Logo, visual system, photographic direction and brand language."],
    ["Web design & development", "Business websites, e-commerce, web applications and custom platforms."],
    ["SEO & acquisition", "Technical foundations, content, measurement and digital campaigns."],
  ] : [
    ["Direction artistique & identité", "Logo, système visuel, direction photo et langage de marque."],
    ["Design & développement web", "Sites vitrines, e-commerce, applications web et plateformes sur mesure."],
    ["SEO & acquisition", "Fondations techniques, contenus, mesure et campagnes digitales."],
  ]

  return (
    <div>
      <Navbar lang={lang} />
      <main id="main-content" tabIndex={-1}>
        <PageHero
          lang={lang}
          index="01"
          eyebrow={isEnglish ? "NEMSI MEDIA — THE STUDIO" : "NEMSI MEDIA — LE STUDIO"}
          title={isEnglish ? "Small team. Precise thinking. Real impact." : "Petite équipe. Pensée précise. Impact réel."}
          description={isEnglish ? "Nemsi Media is an independent digital studio in Casablanca. Strategy, design, and development brought together in one clear process." : "Nemsi Media est un studio digital indépendant à Casablanca. Stratégie, design et développement réunis dans un même processus lisible."}
        />

        <section className="nm-studio__identity" aria-label={isEnglish ? "Nemsi Media identity" : "Identité de Nemsi Media"}>
          <div className="container">
            <dl>
              <div><dt>{isEnglish ? "Official name" : "Nom officiel"}</dt><dd>Nemsi Media</dd></div>
              <div><dt>{isEnglish ? "Also written" : "Aussi écrit"}</dt><dd>NemsiMedia · nemsimedia.ma</dd></div>
              <div><dt>{isEnglish ? "Activity" : "Activité"}</dt><dd>{isEnglish ? "Independent digital studio" : "Studio digital indépendant"}</dd></div>
              <div><dt>{isEnglish ? "Based in" : "Basé à"}</dt><dd>Casablanca, {isEnglish ? "Morocco" : "Maroc"}</dd></div>
            </dl>
          </div>
        </section>

        <section className="nm-studio section" aria-labelledby="studio-statement-title">
          <div className="container">
            <div className="nm-studio__statement">
              <span className="nm-index" aria-hidden="true">02</span>
              <h2 id="studio-statement-title">{isEnglish ? "We design what the project needs, not what fills the screen." : "Nous dessinons ce dont le projet a besoin, pas ce qui remplit l’écran."}</h2>
            </div>
            <div className="nm-studio__values">
              {values.map(([number, title, text]) => (
                <article key={number}>
                  <span>{number}</span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="nm-studio__place section" aria-labelledby="studio-place-title">
          <div className="container">
            <div className="nm-section-heading">
              <span className="nm-index" aria-hidden="true">03</span>
              <p className="nm-kicker">{isEnglish ? "ROOTED IN CASABLANCA" : "ANCRÉS À CASABLANCA"}</p>
              <h2 id="studio-place-title">{isEnglish ? "Casablanca as a starting point. Morocco and beyond as the field." : "Casablanca comme point de départ. Le Maroc et l’international comme terrain."}</h2>
            </div>
            <div className="nm-studio__place-grid">
              <div className="nm-studio__place-lead">
                <p>{isEnglish ? "Nemsi Media — sometimes written NemsiMedia — is an independent digital studio based in Casablanca. We work with companies, retailers and brands across Morocco and internationally, through simple conversations and regular follow-up." : "Nemsi Media — parfois écrit NemsiMedia — est un studio digital indépendant basé à Casablanca. Nous travaillons avec des entreprises, commerces et marques au Maroc et à l’international, avec des échanges simples et un suivi régulier."}</p>
                <p>{isEnglish ? "Art direction, interface design, web development, SEO and digital acquisition sit within the same team. This proximity removes handovers between suppliers and keeps every decision consistent, from the first sketch to launch." : "Direction artistique, design d’interface, développement web, SEO et acquisition digitale sont réunis dans une même équipe. Cette proximité évite les allers-retours entre prestataires et garde chaque décision cohérente, du premier croquis à la mise en ligne."}</p>
              </div>
              <ul className="nm-studio__pillars">
                {pillars.map(([title, text], index) => (
                  <li key={title}>
                    <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                    <strong>{title}</strong>
                    <p>{text}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="nm-process section" aria-labelledby="studio-process-title">
          <div className="container">
            <div className="nm-section-heading">
              <span className="nm-index" aria-hidden="true">04</span>
              <p className="nm-kicker">{isEnglish ? "OUR METHOD" : "NOTRE MÉTHODE"}</p>
              <h2 id="studio-process-title">{isEnglish ? "A clear process, from framing to launch." : "Un processus lisible, du cadrage au lancement."}</h2>
            </div>
            <div className="nm-process__list">
              {steps.map(([number, title]) => (
                <div key={number}><span>{number}</span><h3>{title}</h3><i aria-hidden="true">↘</i></div>
              ))}
            </div>
            <Link href={`/${lang}/contact`} className="nm-button nm-button--primary">
              {isEnglish ? "Let’s get to know each other" : "Faisons connaissance"}<ArrowUpRight aria-hidden="true" />
            </Link>
          </div>
        </section>

        <section className="nm-service-cta" aria-labelledby="studio-cta-title">
          <div className="container">
            <div>
              <h2 id="studio-cta-title">{isEnglish ? "A project to frame? Let’s start with the essentials." : "Un projet à cadrer ? Commençons par l’essentiel."}</h2>
              <p>{isEnglish ? "Tell us where you are today and what you want to achieve. We will come back with a clear first direction." : "Dites-nous où vous en êtes et ce que vous voulez atteindre. Nous revenons avec une première direction claire."}</p>
            </div>
            <div className="flex flex-wrap items-center gap-6">
              <Link className="nm-button nm-button--primary" href={`/${lang}/devis`}>
                {isEnglish ? "Request a quote" : "Demander un devis"}<ArrowUpRight aria-hidden="true" />
              </Link>
              <Link className="nm-service-cta__link" href={`/${lang}/services`}>
                {isEnglish ? "Explore our expertise" : "Découvrir les expertises"}<ArrowUpRight aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer lang={lang} />
    </div>
  )
}
