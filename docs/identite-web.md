# Nemsi Media — Identité web Plein jour

Le site reprend les contrastes des façades de Casablanca. Les fonds clairs laissent de la place aux photos, le violet signale les actions et le jaune marque les points d’attention.

## Signatures

| Contexte | Fichier |
| --- | --- |
| En-tête sur fond clair | [Logo horizontal](../public/logo/plein-jour/Principal-Couleur.svg) |
| Écran de 540 px ou moins | [Logo compact](../public/logo/plein-jour/Compact-Couleur.svg) |
| Pied de page sur fond encre | [Version nuit](../public/logo/plein-jour/Principal-Nuit.svg) |

Les signatures sont en SVG. Conserver leur rapport largeur/hauteur. Le signe seul apparaît sur [l’enseigne](../public/nemsi-enseigne.webp) qui ouvre la galerie du studio.

## Couleurs et caractères

| Couleur | Variable | Valeur | Usage |
| --- | --- | --- | --- |
| Chaux | `--bg` | `#F6F4EE` | Fond de lecture |
| Encre | `--text` | `#17141D` | Titres, navigation, fond des solutions |
| Violet | `--brand` | `#5724E9` | Action principale, liens, mot final du titre |
| Soleil | `--sun` | `#FFE9A6` | Accents sur fond sombre, premier article, bouton de contact |
| Pierre | `--bg-alt` | `#EDEAE3` | FAQ et fond des formulaires |

**Inter** porte les textes et les titres. **JetBrains Mono** sert aux repères courts, aux numéros et aux catégories. Les fichiers sont embarqués dans le projet. Les variables communes se trouvent dans [globals.css](../app/globals.css), les proportions de l’accueil dans [hero.module.css](../app/components/hero.module.css).

## Parcours

- **Accueil** — Le bouton principal ouvre la demande de devis. Le second mène aux trois domaines d’expertise. Les flèches et le geste horizontal changent la photo. Le libellé sous la photo ouvre la fiche correspondante. Aucun défilement automatique.
- **Services** — Les visiteurs peuvent parcourir le catalogue par domaine ou ouvrir un groupe sur la page d’accueil. [service-nav.js](../app/lib/service-nav.js) détermine l’ordre et les groupes. [service-images.js](../app/lib/service-images.js) associe les visuels aux services.
- **Solutions** — Un visiteur peut aussi partir de son activité. Chaque ligne mène à la prestation adaptée.
- **Insights** — Les articles sont classés du plus récent au plus ancien. Le filtre par thème actualise le nombre de résultats. Toutes les fiches figurent dans le HTML initial.
- **Devis** — Les erreurs de choix apparaissent dans le groupe concerné. Le message préparé reste consultable et modifiable. Le visiteur confirme lui-même l’envoi dans WhatsApp.

## Vérification avant publication

Vérifier les versions française et anglaise, les ancres, la navigation au clavier et le retour au formulaire. Comparer les H1, liens canoniques, langues alternatives et données structurées au rendu précédent. Tester les formulaires avec interception de WhatsApp pour éviter un envoi réel.
