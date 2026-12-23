import { notFound } from "next/navigation"

// Toute URL inconnue sous /fr ou /en affiche la 404 éditoriale de la locale.
export default function CatchAll() {
  notFound()
}
