import html from "./boutique-html"

// Démo interactive « La boutique » — servie par le site pour garder les en-têtes
// du site (CSP, Content-Language, X-Frame-Options...) et une URL propre /boutique.
export const dynamic = "force-static"

export function GET() {
  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=0, must-revalidate",
    },
  })
}
