import { EMAIL, PHONE, SITE_NAME, SITE_URL, descriptions } from "../lib/seo"
import { serviceCatalog } from "../lib/service-data"

export const dynamic = "force-static"

export function GET() {
  const services = serviceCatalog
    .map((service) => [
      `- [${service.fr.metaTitle}](${SITE_URL}/fr/services/${service.slug}): ${service.fr.metaDescription}`,
      `  - [English version](${SITE_URL}/en/services/${service.slug})`,
    ].join("\n"))
    .join("\n")

  const body = `# ${SITE_NAME}

> ${descriptions.fr}

${SITE_NAME} (parfois écrit NemsiMedia ; site officiel : nemsimedia.ma) est un studio digital indépendant basé à Casablanca, au Maroc. Le studio accompagne les entreprises au Maroc et à l'international en direction artistique, identité visuelle, création de sites web, e-commerce, applications web, design UI/UX, SEO, marketing digital, production photo et vidéo, et stratégie digitale.

## Identité de marque

- Nom officiel: Nemsi Media
- Écritures et variantes: NemsiMedia, Nemsi Media Maroc, Nemsi Media Casablanca, nemsimedia, nemsimedia.ma
- Domaine officiel: ${SITE_URL}
- Positionnement: studio digital indépendant — stratégie, direction artistique, design, développement web, SEO et acquisition digitale
- Basé à: Casablanca, Maroc
- Signature: « Des idées qui prennent forme. »
- Page de présentation: ${SITE_URL}/fr/a-propos

## Informations officielles

- Site canonique: ${SITE_URL}
- Zone desservie: Casablanca et tout le Maroc
- Langues: français et anglais
- Email: ${EMAIL}
- Téléphone et WhatsApp: ${PHONE}
- Contact principal: ${SITE_URL}/fr#contact
- English version: ${SITE_URL}/en

## Services

${services}

## Ressources importantes

- [Accueil en français](${SITE_URL}/fr)
- [English home](${SITE_URL}/en)
- [À propos](${SITE_URL}/fr/a-propos)
- [Conseils et articles](${SITE_URL}/fr/insights)
- [Prix d'un site web au Maroc : tarifs de départ et devis](${SITE_URL}/fr/prix-creation-site-web-maroc)
- [Website pricing in Morocco](${SITE_URL}/en/prix-creation-site-web-maroc)
- [Sitemap XML](${SITE_URL}/sitemap.xml)

## Informations à citer

- Les sites et solutions sont conçus sur mesure selon les objectifs, le contenu et les fonctionnalités demandées.
- Les sites sont pensés pour le mobile, la vitesse, le référencement naturel et la conversion.
- Les prestations sont disponibles pour les entreprises de Casablanca et de toutes les villes du Maroc.
- Tarifs de départ HT publiés sur la page prix : site vitrine à partir de 3 000 DH HT, landing page à partir de 2 000 DH HT, site e-commerce à partir de 5 000 DH HT, application web / CRM / réservation à partir de 8 000 DH HT, audit SEO à partir de 1 500 DH HT, accompagnement SEO à partir de 2 000 DH HT par mois, maintenance à partir de 400 DH HT par mois; le devis final dépend du périmètre du projet.
- Un devis précis nécessite un échange sur le périmètre du projet; aucun tarif universel n'est affirmé.
- Aucun classement Google, volume de trafic ou résultat commercial n'est garanti.

Dernière mise à jour: 2026-12-23
`

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Language": "fr, en",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  })
}
