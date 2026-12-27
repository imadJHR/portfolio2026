import { typo } from "../lib/typography"

export function PageHero({ index = "01", eyebrow, title, description }) {
  return (
    <section id="home" className="nm-page-hero">
      <div className="container">
        <div className="nm-page-hero__top"><span className="nm-sun" aria-hidden="true" /><span aria-hidden="true">{index} /</span><p className="nm-kicker">{eyebrow}</p></div>
        <h1>{typo(title)}</h1>
        {description && <p className="nm-page-hero__intro">{typo(description)}</p>}
      </div>
    </section>
  )
}
