"use client"

import { useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react"
import styles from "./hero.module.css"

const slides = [
  {
    image: "/nemsi-enseigne.webp", slug: "branding-identite-marque",
    fr: ["Identité visuelle", "Enseigne violette et jaune de Nemsi Media sur une façade ensoleillée"],
    en: ["Visual identity", "Purple and yellow Nemsi Media sign on a sunlit façade"],
  },
  {
    image: "/services/corporate-sites.webp", slug: "creation-site-web-maroc",
    fr: ["Création de sites web", "Maquette de site sur ordinateur et planche de direction artistique"],
    en: ["Website design", "Website mockup on a laptop with a mood board"],
  },
  {
    image: "/services/digital-content.webp", slug: "production-photo-video-maroc",
    fr: ["Production de contenu", "Appareil photo et visuels pour les réseaux sociaux"],
    en: ["Content production", "Camera and social media visuals"],
  },
]

export function StudioShowcase({ lang }) {
  // Keep the last decoded frame behind the new one. Only fetch on demand.
  const [gallery, setGallery] = useState({ index: 0, previous: null, pending: null, direction: 0 })
  const { index, pending, previous, direction } = gallery
  const touch = useRef(null)
  const english = lang === "en"
  const slide = slides[index]

  function move(step, animate = true) {
    setGallery((state) => {
      const target = ((state.pending ?? state.index) + step + slides.length) % slides.length
      if (target === state.index) return { ...state, pending: null }
      const direction = animate ? step : 0
      if (target === state.previous) {
        return { index: target, previous: state.index, pending: null, direction }
      }
      return { ...state, pending: target, pendingDirection: direction }
    })
  }

  function finishLoading(target, failed = false) {
    setGallery((state) => {
      if (state.pending !== target) return state
      if (failed) return { ...state, pending: null }
      return { index: target, previous: state.index, pending: null, direction: state.pendingDirection }
    })
  }

  function endSwipe(event) {
    const start = touch.current
    touch.current = null
    if (!start) return
    const end = event.changedTouches[0]
    const dx = end.clientX - start.clientX
    if (Math.abs(dx) > Math.max(45, Math.abs(end.clientY - start.clientY) * 2)) move(dx < 0 ? 1 : -1)
  }

  return (
    <figure className={styles.showcase} aria-label={english ? "Studio expertise" : "Savoir-faire du studio"}>
      <div
        className={styles.frame}
        onTouchStart={(event) => { touch.current = event.touches.length === 1 ? event.touches[0] : null }}
        onTouchCancel={() => { touch.current = null }}
        onTouchEnd={endSwipe}
      >
        {slides.map((item, i) => {
          if (i !== index && i !== pending && i !== previous) return null
          const active = i === index
          return (
            <Image
              key={item.image}
              src={item.image}
              alt={active ? item[lang][1] : ""}
              aria-hidden={!active || undefined}
              data-layer={active ? "current" : i === pending ? "pending" : "previous"}
              data-enter={active && previous !== null ? direction : undefined}
              width={i === 0 ? 1536 : 1122}
              height={i === 0 ? 1024 : 1402}
              sizes="(max-width: 800px) 94vw, (max-width: 1500px) 43vw, 640px"
              priority={i === 0}
              quality={82}
              onLoad={i === pending ? () => finishLoading(i) : undefined}
              onError={i === pending ? () => finishLoading(i, true) : undefined}
            />
          )
        })}
      </div>
      <figcaption className={styles.caption}>
        <div aria-live="polite" aria-atomic="true" aria-busy={pending !== null}>
          <span className={styles.count}>0{index + 1} / 0{slides.length}</span>
          <Link href={`/${lang}/services/${slide.slug}`}>{slide[lang][0]}<ArrowUpRight aria-hidden="true" /></Link>
        </div>
        <button type="button" onClick={(event) => move(-1, event.detail !== 0)} aria-label={english ? "Previous image" : "Image précédente"}><ArrowLeft /></button>
        <button type="button" onClick={(event) => move(1, event.detail !== 0)} aria-label={english ? "Next image" : "Image suivante"}><ArrowRight /></button>
      </figcaption>
    </figure>
  )
}
