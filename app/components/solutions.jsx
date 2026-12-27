import Link from "next/link"
import { ArrowUpRight, CarFront, ShoppingBag, Utensils } from "lucide-react"

const content = {
  fr: {
    kicker: "SOLUTIONS PAR MÉTIER",
    title: "Une solution pensée pour votre activité.",
    items: [
      {
        icon: CarFront, title: "Location de voitures",
        text: "Flotte en ligne et demandes de réservation organisées.",
        service: "application-web-sur-mesure",
        linkLabel: "Application web sur mesure",
      },
      {
        icon: Utensils, title: "Restaurants et cafés",
        text: "Menu, réservation et WhatsApp au même endroit.",
        service: "creation-site-web-maroc",
        linkLabel: "Création de site web",
      },
      {
        icon: ShoppingBag, title: "Boutiques et marques",
        text: "Boutique en ligne simple à gérer.",
        service: "ecommerce-maroc",
        linkLabel: "E-commerce",
      },
    ],
  },
  en: {
    kicker: "SOLUTIONS BY INDUSTRY",
    title: "A solution designed for your business.",
    items: [
      {
        icon: CarFront, title: "Car rental",
        text: "Online fleet and organised booking requests.",
        service: "application-web-sur-mesure",
        linkLabel: "Custom web application",
      },
      {
        icon: Utensils, title: "Restaurants & cafés",
        text: "Menu, reservations and WhatsApp in one place.",
        service: "creation-site-web-maroc",
        linkLabel: "Website creation",
      },
      {
        icon: ShoppingBag, title: "Shops & brands",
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
      <div className="container nm-directory">
        <div className="nm-directory__intro">
          <p className="nm-label"><span className="nm-index" aria-hidden="true">02</span>{copy.kicker}</p>
          <h2 id={`solutions-title-${lang}`}>{copy.title}</h2>
        </div>
        <div className="nm-solutions__grid">
          {copy.items.map(({ service, icon: Icon, title, text, linkLabel }) => (
            <article className="nm-solutions__item" key={service}>
              <Icon aria-hidden="true" />
              <div>
                <h3>{title}</h3>
                <p>{text}</p>
                <Link href={`/${lang}/services/${service}`}>{linkLabel}</Link>
              </div>
              <ArrowUpRight aria-hidden="true" />
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
