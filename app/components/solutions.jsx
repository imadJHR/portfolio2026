import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

const content = {
  fr: {
    kicker: "SOLUTIONS PAR MÉTIER",
    title: "Une solution pensée pour votre activité.",
    intro: "Des réponses concrètes aux besoins courants des entreprises locales.",
    items: [
      {
        title: "Location de voitures",
        text: "Flotte en ligne et demandes de réservation organisées.",
        service: "application-web-sur-mesure",
        linkLabel: "Application web sur mesure",
      },
      {
        title: "Restaurants et cafés",
        text: "Menu, réservation et WhatsApp au même endroit.",
        service: "creation-site-web-maroc",
        linkLabel: "Création de site web",
      },
      {
        title: "Boutiques et marques",
        text: "Boutique en ligne simple à gérer.",
        service: "ecommerce-maroc",
        linkLabel: "E-commerce",
      },
    ],
  },
  en: {
    kicker: "SOLUTIONS BY INDUSTRY",
    title: "A solution designed for your business.",
    intro: "Practical answers to the everyday needs of local businesses.",
    items: [
      {
        title: "Car rental",
        text: "Online fleet and organised booking requests.",
        service: "application-web-sur-mesure",
        linkLabel: "Custom web application",
      },
      {
        title: "Restaurants & cafés",
        text: "Menu, reservations and WhatsApp in one place.",
        service: "creation-site-web-maroc",
        linkLabel: "Website creation",
      },
      {
        title: "Shops & brands",
        text: "An online store that is simple to manage.",
        service: "ecommerce-maroc",
        linkLabel: "E-commerce",
      },
    ],
  },
}

export function Solutions({ lang }) {
  const isEnglish = lang === "en"
  const copy = content[isEnglish ? "en" : "fr"]

  return (
    <section id="solutions" className="nm-solutions section" aria-labelledby={`solutions-title-${lang}`}>
      <div className="container">
        <div className="nm-section-heading">
          <span className="nm-index" aria-hidden="true">02</span>
          <p className="nm-kicker">{copy.kicker}</p>
          <h2 id={`solutions-title-${lang}`}>{copy.title}</h2>
          <p>{copy.intro}</p>
        </div>
        <div className="nm-solutions__grid">
          {copy.items.map((item, index) => (
            <article key={item.service} className="nm-solutions__item">
              <span className="nm-solutions__number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
              <Link href={`/${lang}/services/${item.service}`} className="nm-solutions__link">
                {item.linkLabel}
                <ArrowUpRight aria-hidden="true" />
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
