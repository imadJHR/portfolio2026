"use client"

import { useEffect, useRef, useState } from "react"
import { usePathname } from "next/navigation"
import Link from "next/link"
import { ArrowUpRight, ChevronDown, Menu, X } from "lucide-react"
import { LogoMark } from "./logo/logo-mark"
import { navServices } from "../lib/service-nav"

const navigation = {
  fr: [{ label: "Accueil", href: "/fr" }, { label: "Solutions", href: "/fr#solutions" }, { label: "Studio", href: "/fr/a-propos" }, { label: "Insights", href: "/fr/insights" }],
  en: [{ label: "Home", href: "/en" }, { label: "Solutions", href: "/en#solutions" }, { label: "Studio", href: "/en/a-propos" }, { label: "Insights", href: "/en/insights" }],
}

function localePath(pathname, locale) {
  const suffix = pathname?.replace(/^\/(fr|en)(?=\/|$)/, "") || ""
  return `/${locale}${suffix}`
}

function isCurrentPath(pathname, href) {
  if (href.includes("#")) return false
  return pathname === href || pathname?.startsWith(`${href}/`)
}

export default function Navbar({ lang, availableLocales = ["fr", "en"] }) {
  const [isOpen, setIsOpen] = useState(false)
  const [servicesOpen, setServicesOpen] = useState(false)
  const headerRef = useRef(null)
  const pathname = usePathname()
  const locale = lang === "en" ? "en" : "fr"
  const isEnglish = locale === "en"
  const items = navigation[locale]
  const clusters = navServices(locale)
  const copy = isEnglish
    ? { skip: "Skip to content", nav: "Main navigation", cta: "New project", open: "Open menu", close: "Close menu", mobile: "Mobile navigation", language: "Language", start: "Start a project", services: "Services", allServices: "All services" }
    : { skip: "Aller au contenu", nav: "Navigation principale", cta: "Nouveau projet", open: "Ouvrir le menu", close: "Fermer le menu", mobile: "Navigation mobile", language: "Langue", start: "Démarrer un projet", services: "Services", allServices: "Tous les services" }

  const isServicesArea = pathname?.startsWith(`/${locale}/services`)

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : ""
    return () => { document.body.style.overflow = "" }
  }, [isOpen])

  // Fermer les deux menus lors d’un changement de page ou de mode de navigation.
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1101px)")
    const closeMenus = () => {
      setIsOpen(false)
      setServicesOpen(false)
    }
    closeMenus()
    desktop.addEventListener("change", closeMenus)
    return () => desktop.removeEventListener("change", closeMenus)
  }, [pathname])

  useEffect(() => {
    if (!servicesOpen && !isOpen) return
    const onKeyDown = (event) => {
      if (event.key !== "Escape") return
      if (servicesOpen) {
        setServicesOpen(false)
        headerRef.current?.querySelector(isOpen ? ".nm-mobile-group__btn" : ".nm-nav__trigger")?.focus()
      } else {
        setIsOpen(false)
        headerRef.current?.querySelector(".nm-menu-button")?.focus()
      }
    }
    const closeOutside = (event) => {
      if (!isOpen && !event.target.closest?.(".nm-mega, .nm-nav__trigger")) {
        setServicesOpen(false)
      } else if (!headerRef.current?.contains(event.target)) {
        setIsOpen(false)
        setServicesOpen(false)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    document.addEventListener("focusin", closeOutside)
    document.addEventListener("pointerdown", closeOutside)
    return () => {
      window.removeEventListener("keydown", onKeyDown)
      document.removeEventListener("focusin", closeOutside)
      document.removeEventListener("pointerdown", closeOutside)
    }
  }, [servicesOpen, isOpen])

  const languageSwitcher = (mobile = false) => availableLocales.length > 1 ? (
    <div className={mobile ? "nm-mobile-language" : "nm-lang"} role="group" aria-label={copy.language}>
      <Link href={localePath(pathname, "fr")} aria-current={locale === "fr" ? "page" : undefined} onClick={mobile ? () => setIsOpen(false) : undefined}>FR</Link>
      <span aria-hidden="true">/</span>
      <Link href={localePath(pathname, "en")} aria-current={locale === "en" ? "page" : undefined} onClick={mobile ? () => setIsOpen(false) : undefined}>EN</Link>
    </div>
  ) : null

  const closeMobile = () => {
    setIsOpen(false)
    setServicesOpen(false)
  }

  return (
    <header className="nm-header" id="top" ref={headerRef}>
      <a href="#main-content" className="nm-skip">{copy.skip}</a>
      <div className="container nm-nav" data-nosnippet="">
        <Link href={`/${locale}`} className="nm-brand" aria-label="Nemsi Media" onClick={closeMobile}>
          <LogoMark />
        </Link>
        <nav className="nm-nav__desktop" aria-label={copy.nav}>
          <button
            type="button"
            className={`nm-nav__trigger${isServicesArea ? " nm-nav__trigger--active" : ""}`}
            aria-expanded={servicesOpen}
            aria-controls="services-menu"
            aria-current={isServicesArea ? "page" : undefined}
            onClick={() => setServicesOpen((value) => !value)}
          >
            <span>{copy.services}</span>
            <ChevronDown aria-hidden="true" className="nm-nav__chevron" data-open={servicesOpen ? "" : undefined} />
          </button>
          <div id="services-menu" className="nm-mega" data-open={servicesOpen ? "" : undefined} hidden={!servicesOpen}>
            <div className="container nm-mega__inner">
              <div className="nm-mega__head">
                <Link className="nm-mega__hub" href={`/${locale}/services`} onClick={() => setServicesOpen(false)}>{copy.allServices}<ArrowUpRight aria-hidden="true" /></Link>
              </div>
              <div className="nm-mega__grid">
                {clusters.map((cluster) => (
                  <div key={cluster.id} className="nm-mega__group">
                    <p className="nm-mega__label">{cluster.label}</p>
                    <ul className="nm-mega__list">
                      {cluster.items.map((item) => (
                        <li key={item.slug}>
                          <Link
                            href={`/${locale}/services/${item.slug}`}
                            aria-current={pathname === `/${locale}/services/${item.slug}` ? "page" : undefined}
                            onClick={() => setServicesOpen(false)}
                          >
                            {item.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
          {items.slice(1).map((item) => (
            <Link key={item.href} href={item.href} aria-current={isCurrentPath(pathname, item.href) ? "page" : undefined}>{item.label}</Link>
          ))}
        </nav>
        <div className="nm-nav__actions">
          {languageSwitcher()}
          <Link className="nm-nav__cta" href={`/${locale}/devis`}>{copy.cta}<ArrowUpRight aria-hidden="true" /></Link>
          <button
            className="nm-menu-button"
            type="button"
            onClick={() => (isOpen ? closeMobile() : setIsOpen(true))}
            aria-expanded={isOpen}
            aria-controls="mobile-navigation"
            aria-label={isOpen ? copy.close : copy.open}
          >
            {isOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
      </div>

      <div id="mobile-navigation" data-nosnippet="" className="nm-mobile-nav" data-open={isOpen ? "" : undefined} hidden={!isOpen}>
        <nav className="container" aria-label={copy.mobile}>
          <Link href={`/${locale}`} aria-current={isCurrentPath(pathname, `/${locale}`) ? "page" : undefined} onClick={closeMobile}><small>00</small><span>{items[0].label}</span></Link>
          <div className="nm-mobile-group">
            <button
              type="button"
              className="nm-mobile-group__btn"
              aria-expanded={servicesOpen}
              aria-controls="mobile-services"
              onClick={() => setServicesOpen((value) => !value)}
            >
              <small>01</small>
              <span>{copy.services}</span>
              <ChevronDown aria-hidden="true" className="nm-mobile-group__chevron" data-open={servicesOpen ? "" : undefined} />
            </button>
            <div id="mobile-services" className="nm-mobile-sub" data-open={servicesOpen ? "" : undefined} hidden={!servicesOpen}>
              <Link className="nm-mobile-sub__hub" href={`/${locale}/services`} onClick={closeMobile}>{copy.allServices}</Link>
              {clusters.map((cluster) => (
                <div key={cluster.id} className="nm-mobile-sub__group">
                  <p className="nm-mobile-sub__label">{cluster.label}</p>
                  <ul className="nm-mobile-sub__list">
                    {cluster.items.map((item) => (
                      <li key={item.slug}>
                        <Link
                          href={`/${locale}/services/${item.slug}`}
                          aria-current={pathname === `/${locale}/services/${item.slug}` ? "page" : undefined}
                          onClick={closeMobile}
                        >
                          {item.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
          {items.slice(1).map((item, index) => (
            <Link key={item.href} href={item.href} aria-current={isCurrentPath(pathname, item.href) ? "page" : undefined} onClick={closeMobile}>
              <small>0{index + 2}</small><span>{item.label}</span>
            </Link>
          ))}
          <Link href={`/${locale}/devis`} onClick={closeMobile}><small>{String(items.length + 1).padStart(2, "0")}</small><span>{copy.start}</span></Link>
          {languageSwitcher(true)}
        </nav>
      </div>
    </header>
  )
}
