"use client"

import { Children, useState } from "react"

export function ArticleFilter({ lang, categories, children }) {
  const [selected, setSelected] = useState("")
  const topics = [...new Set(categories)].sort((a, b) => a.localeCompare(b, lang))
  const visible = Children.toArray(children).filter((_, index) => !selected || categories[index] === selected)

  return (
    <>
      <div className="nm-filter">
        <h2 aria-live="polite" aria-atomic="true">{visible.length} article{visible.length === 1 ? "" : "s"}</h2>
        <select aria-label={lang === "en" ? "Filter by topic" : "Filtrer par thème"} value={selected} onChange={(event) => setSelected(event.target.value)}>
          <option value="">{lang === "en" ? "All topics" : "Tous les thèmes"}</option>
          {topics.map((topic) => <option key={topic}>{topic}</option>)}
        </select>
      </div>
      <div className="nm-insights__grid">{visible}</div>
    </>
  )
}
