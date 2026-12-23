import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import Navbar from "../components/navbar"
import Footer from "../components/footer"

export const metadata = {
  title: "Page introuvable — Page not found",
  robots: { index: false, follow: true },
}

export default function NotFound() {
  return (
    <div lang="fr">
      <Navbar lang="fr" />
      <main id="main-content" tabIndex={-1} className="nm-not-found">
        <div className="container nm-not-found__box">
          <div className="nm-not-found__mark" aria-hidden="true">
            <svg viewBox="0 0 110 100" fill="currentColor">
              <path d="M0 34C0 15 14 0 32 0V68L0 84Z" />
              <path d="M39 0C57 0 71 15 71 34V84L39 100Z" />
              <path d="M78 16 110 0V66C110 85 96 100 78 100Z" />
            </svg>
          </div>
          <div>
            <p className="nm-not-found__code">404 / Page introuvable — Page not found</p>
            <h1>Cette page n’existe plus.</h1>
            <p>Le lien est peut-être ancien ou mal orthographié. Retrouvez le studio et ses expertises ci-dessous. <span lang="en">This page could not be found — explore our expertise or get in touch.</span></p>
            <div className="nm-not-found__actions">
              <Link className="nm-button nm-button--primary" href="/fr">Retour à l’accueil<ArrowUpRight aria-hidden="true" /></Link>
              <Link className="nm-button nm-button--text" href="/fr/services">Voir les expertises</Link>
              <Link className="nm-button nm-button--text" href="/fr/devis">Demander un devis</Link>
              <Link className="nm-button nm-button--text" href="/en" lang="en">English home</Link>
            </div>
          </div>
        </div>
      </main>
      <Footer lang="fr" />
    </div>
  )
}
