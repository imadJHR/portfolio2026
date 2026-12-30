// Contenu de la page « Prix d'un site web au Maroc » (FR/EN).
//
// Règle éditoriale : Nemsi Media ne publie AUCUN tarif qui ne serait pas validé
// par l'entreprise. La page explique les facteurs de prix, cite des repères de
// marché publics (sources datées) et renvoie vers le devis gratuit sous 24 h.
// Les tranches de budget citées sont celles du formulaire de devis existant
// (app/lib/quote-options.js).

export const frenchPricingOffers = {
  siteVitrine: ["Site vitrine", "à partir de 3 000 DH HT", "Cadrage et arborescence, wireframes et direction visuelle, design responsive, développement Next.js, SEO technique de mise en ligne, formulaires et mesure, 2 séries de retouches.", "Nombre de pages, design sur mesure, contenus à produire, langues et intégrations."],
  siteEcommerce: ["Site e-commerce", "à partir de 5 000 DH HT", "Catalogue et catégories, fiches produit, panier et commande, paiement adapté, gestion des commandes, analytics e-commerce, 2 séries de retouches.", "Nombre de produits et variantes, design, contenus, paiement, livraison, zones desservies et intégrations de gestion."],
  auditSeo: ["Audit SEO (mission ponctuelle)", "à partir de 1 500 DH HT", "Audit technique, mots-clés, plan d'action.", "Périmètre détaillé dans le devis."],
  seoMensuel: ["Accompagnement SEO (mensuel)", "à partir de 2 000 DH HT / mois", "Corrections, optimisation des pages, 2 contenus, rapport mensuel.", "Périmètre détaillé dans le devis."],
}

export const frenchWebsiteDelivery = {
  siteVitrine: "3 à 5 jours",
  siteEcommerce: "1 à 2 semaines",
  start: "Les délais démarrent à la réception de l’acompte et de tous les contenus.",
}

export const pricingContent = {
  fr: {
    metaTitle: "Prix d’un site web au Maroc | Nemsi Media",
    metaDescription: "Site vitrine dès 3 000 DH HT, boutique en ligne dès 5 000 DH HT. Comparez les prestations incluses et les options qui font varier votre devis.",
    breadcrumb: "Tarifs",
    eyebrow: "PRIX & DEVIS · SITE WEB AU MAROC",
    h1: "Prix d'un site web au Maroc",
    highlight: "Des tarifs de départ clairs, un périmètre écrit et un devis sous 24 h.",
    description: "Le budget d'un site web dépend du nombre de pages, du design, des contenus et des fonctionnalités. Voici nos tarifs de départ par type de projet, ce qui est inclus, ce qui fait varier le prix et notre méthode pour un devis précis.",
    ctaWhatsapp: "Demander un devis sur WhatsApp",
    ctaWhatsappMessage: "Bonjour, je souhaite un devis pour un site web.",
    ctaQuote: "Préparer ma demande de devis",
    home: "Accueil",
    labels: {
      notes: "À savoir",
      check: "Inclus",
    },
    sections: {
      short: {
        index: "01",
        kicker: "LA RÉPONSE COURTE",
        title: "Il n'existe pas un prix unique pour un site web au Maroc",
        paragraphs: [
          "Deux sites avec le même nombre de pages peuvent demander un travail très différent : contenus à rédiger ou déjà prêts, design sur mesure ou adaptation d'un thème, formulaire simple ou connexion à un outil métier, une langue ou deux, site neuf ou refonte à préparer sans perdre ce qui fonctionne déjà.",
          "Chez Nemsi Media, chaque format a un tarif de départ : site vitrine à partir de 3 000 DH HT, site e-commerce à partir de 5 000 DH HT, application web, CRM ou réservation à partir de 8 000 DH HT. Le montant final dépend du périmètre réel du projet, détaillé dans un devis écrit transmis sous 24 h après l'échange de cadrage.",
        ],
        checklistTitle: "Dans notre devis",
        checklist: [
          "Le périmètre, page par page",
          "Ce qui est fourni par vous et ce que nous produisons",
          "Les fonctionnalités et intégrations incluses",
          "Ce qui reste à la charge de tiers (domaine, hébergement, licences)",
        ],
      },
      factors: {
        index: "02",
        kicker: "CE QUI FAIT VARIER LE PRIX",
        title: "Six décisions qui pèsent sur le budget",
        items: [
          { title: "Nombre de pages", text: "Une landing page, un site vitrine de 5 pages et un site corporate multi-services n'ont pas le même travail de cadrage, de structure et de navigation." },
          { title: "Design sur mesure ou thème", text: "Adapter un thème coûte moins cher qu'une direction visuelle créée pour votre marque. L'écart de personnalisation, de performance et de cohérence doit être évalué avant de choisir." },
          { title: "Contenus", text: "Rédaction, traduction, photos, vidéos : si les textes et médias sont fournis et validés, cette part sort du devis. Sinon, il faut la budgéter." },
          { title: "Fonctionnalités", text: "Formulaire simple, paiement en ligne, réservation, catalogue avec variantes, connexion à un CRM ou à un outil métier : chaque brique ajoute du développement et des tests." },
          { title: "Langues et évolutivité", text: "Un site bilingue double les contenus et les contrôles SEO. Un site pensé pour évoluer (nouvelles pages, blog, catalogue) demande une base plus structurée." },
          { title: "Refonte et migration", text: "Reprendre un site existant implique de relever les pages, URLs et contenus, de préparer les redirections et de vérifier l'indexation après la mise en ligne." },
        ],
      },
      offers: {
        index: "03",
        kicker: "NOS TARIFS",
        title: "Nos tarifs de départ, par format de projet",
        intro: "Un tarif de départ clair pour chaque format. Le devis final suit le périmètre réel de votre projet et détaille page par page ce qui est inclus.",
        columns: ["Offre", "Tarif de départ", "Ce qui est inclus", "Ce qui fait varier le prix"],
        rows: [
          frenchPricingOffers.siteVitrine,
          frenchPricingOffers.siteEcommerce,
          ["Application web, CRM ou réservation", "à partir de 8 000 DH HT", "Cadrage fonctionnel, UX de l'application, authentification et rôles, dashboard, documentation, développement, tests et mise en ligne.", "Périmètre de base : jusqu'à 2 modules métier et 2 rôles utilisateurs. Modules ou rôles supplémentaires, intégrations et migration de données : sur devis."],
          ["Landing page", "à partir de 2 000 DH HT", "1 page, design responsive, formulaire et bouton WhatsApp, SEO de base, 1 série de retouches.", "Périmètre détaillé dans le devis."],
          frenchPricingOffers.auditSeo,
          frenchPricingOffers.seoMensuel,
          ["Maintenance web", "à partir de 400 DH HT / mois", "Mises à jour, sauvegardes, surveillance, jusqu'à 1 h de petites modifications.", "Nouvelles fonctionnalités : sur devis."],
        ],
        notes: [
          "Les tarifs de départ sont exprimés hors taxes (HT) et correspondent au périmètre décrit pour chaque format. Le devis final détaille page par page ce que vous fournissez, ce que nous produisons et les étapes de réalisation.",
          "Le nom de domaine et l'hébergement ne sont pas inclus dans les tarifs de développement : ils sont facturés séparément.",
          "Notre formulaire de devis utilise cinq tranches indicatives — moins de 5 000, 5 000 à 10 000, 10 000 à 30 000, 30 000 à 60 000 et plus de 60 000 MAD — pour préparer une première estimation.",
          "Aucune garantie de position sur Google n'est associée à ces prestations.",
        ],
        terms: {
          label: "Délais et paiement",
          items: [
            `Délais indicatifs : site vitrine ${frenchWebsiteDelivery.siteVitrine} ; landing page 5 à 7 jours ; site e-commerce ${frenchWebsiteDelivery.siteEcommerce} ; application web sur devis.`,
            frenchWebsiteDelivery.start,
            "Paiement : 50 % à la commande, 50 % à la livraison.",
            "Corrections de bugs gratuites pendant 30 jours après la mise en ligne.",
          ],
        },
      },
      types: {
        index: "04",
        kicker: "SELON LE TYPE DE PROJET",
        title: "Le format change le périmètre et le budget",
        description: "Chaque format répond à un objectif différent. La page service correspondante précise les livrables et ce qui fait varier le devis.",
        items: [
          { slug: "creation-site-web-maroc", title: "Site vitrine ou corporate", text: "Présenter l'entreprise, ses services et ses réalisations, puis faciliter la prise de contact.", linkLabel: "Voir la création de sites web" },
          { slug: "ecommerce-maroc", title: "Site e-commerce", text: "Catalogue, panier, paiement et livraison : le budget suit le nombre de produits, les variantes et les opérations.", linkLabel: "Voir la création e-commerce" },
          { slug: "landing-page-maroc", title: "Landing page", text: "Une seule offre, une seule action : le format le plus court pour une campagne publicitaire.", linkLabel: "Voir la création de landing pages" },
          { slug: "application-web-sur-mesure", title: "Application ou logiciel", text: "Outil métier, espace client, automatisation : chiffré comme un projet logiciel, par modules et cas d'usage.", linkLabel: "Voir les applications web" },
          { slug: "seo-maroc", title: "Référencement SEO", text: "Audit, priorités et suivi : un budget distinct du site, souvent mensuel ou par mission.", linkLabel: "Voir l’accompagnement SEO" },
          { slug: "maintenance-site-web", title: "Maintenance et évolutions", text: "Mises à jour, sauvegardes, sécurité et améliorations continues après la mise en ligne.", linkLabel: "Voir la maintenance web" },
        ],
      },
      included: {
        index: "05",
        kicker: "INCLUS DANS UN DEVIS NEMSI MEDIA",
        title: "Ce que comprennent nos propositions",
        items: [
          "Cadrage : objectifs, audiences, arborescence et périmètre écrit",
          "Design responsive, vérifié sur mobile et ordinateur",
          "Développement Next.js sur mesure, sans licence propriétaire",
          "Fondations SEO : structure sémantique, métadonnées, sitemap, canonicals, hreflang si bilingue",
          "Données structurées adaptées au type de page (Service, FAQ, fil d’Ariane)",
          "Formulaires et parcours de contact, dont WhatsApp",
          "Mesure : Google Analytics 4 et suivi des actions clés",
          "Mise en ligne, contrôles techniques et prise en main",
        ],
      },
      recurring: {
        index: "06",
        kicker: "APRÈS LA MISE EN LIGNE",
        title: "Les coûts récurrents à prévoir",
        paragraphs: [
          "Un site ne s'arrête pas au jour de la mise en ligne. Certains frais reviennent chaque année ou chaque mois, selon la formule et les outils choisis.",
          "Nous les listons dans le devis lorsqu'ils sont connus, et nous distinguons ce que vous payez à des tiers de ce que nous facturons.",
        ],
        items: [
          "Nom de domaine, à renouveler chaque année",
          "Hébergement ou plateforme d'hébergement",
          "Licences éventuelles (CMS, plugins, polices)",
          "Maintenance, sauvegardes et mises à jour de sécurité",
          "Outils tiers : emailing, WhatsApp, analytics, paiement en ligne",
          "Production de contenus : photos, vidéos, rédaction continue",
          "Publicité en ligne si vous ajoutez des campagnes payantes",
        ],
      },
      process: {
        index: "07",
        kicker: "MÉTHODE",
        title: "Du premier échange au devis écrit",
        steps: [
          { title: "Échange de 20 minutes", text: "Vous décrivez votre activité, l'objectif du site, les pages ou services importants, la date souhaitée et votre budget indicatif." },
          { title: "Cadrage écrit", text: "Nous reformulons le besoin, listons ce qui existe déjà (contenus, site actuel, outils) et identifions les points à clarifier avant de chiffrer." },
          { title: "Devis sous 24 h", text: "Vous recevez un devis écrit avec le périmètre, les livrables, les étapes et ce qui n'est pas inclus." },
          { title: "Décision et planning", text: "Si le périmètre vous convient, nous planifions les étapes et les validations. Sinon, nous ajustons le périmètre plutôt que le niveau de qualité." },
        ],
      },
      faq: {
        index: "08",
        kicker: "QUESTIONS",
        title: "Questions fréquentes sur les prix",
        items: [
          { q: "Quel est le prix d'un site web au Maroc ?", a: "Il dépend du nombre de pages, du design, des contenus et des fonctionnalités. Nos tarifs de départ, hors taxes : site vitrine à partir de 3 000 DH HT, site e-commerce à partir de 5 000 DH HT, application web, CRM ou réservation à partir de 8 000 DH HT, landing page à partir de 2 000 DH HT. Le montant exact est fixé après un cadrage gratuit et écrit dans un devis détaillé." },
          { q: "Pourquoi deux devis pour le même site sont-ils si différents ?", a: "Parce que le périmètre réel diffère : contenus fournis ou rédigés, design sur mesure ou thème adapté, performance et SEO technique, propriété du code, formation, maintenance incluse ou non. Un devis moins cher se compare toujours ligne par ligne avant de comparer le total." },
          { q: "Combien coûte un site e-commerce au Maroc ?", a: "À partir de 5 000 DH HT. Le devis dépend ensuite du nombre de produits et de variantes, du design, des contenus à préparer et des intégrations de paiement, de livraison ou de gestion. Une boutique simple n'a pas le même coût qu'un catalogue multi-variantes connecté à un outil de gestion : nous chiffrons après avoir listé produits, variantes et opérations." },
          { q: "Combien coûte une landing page au Maroc ?", a: "À partir de 2 000 DH HT. Elle comprend une page, un design responsive, un formulaire et un bouton WhatsApp, un SEO de base et une série de retouches. Le délai indicatif est de 5 à 7 jours." },
          { q: "Combien coûte le SEO au Maroc ?", a: "Deux formules : un audit ponctuel à partir de 1 500 DH HT (audit technique, mots-clés, plan d'action) et un accompagnement mensuel à partir de 2 000 DH HT par mois (corrections, optimisation des pages, 2 contenus, rapport mensuel). Aucune garantie de position sur Google n'est associée à ces prestations." },
          { q: "Combien coûte la maintenance d'un site web ?", a: "À partir de 400 DH HT par mois : mises à jour, sauvegardes, surveillance et jusqu'à 1 heure de petites modifications. Les nouvelles fonctionnalités font l'objet d'un devis séparé." },
          { q: "Le référencement (SEO) est-il inclus dans le prix ?", a: "Les fondations techniques sont incluses dans nos sites : structure sémantique, métadonnées, sitemap, vitesse et mobile. Une stratégie SEO continue (audit, contenus, suivi) est un accompagnement distinct, chiffré séparément." },
          { q: "Combien coûte la refonte d'un site existant ?", a: "Cela dépend de ce que l'on conserve et de ce que l'on prépare : URLs, redirections, contenus, architecture. Une refonte est chiffrée comme un projet avec un volet migration et contrôle SEO, jamais comme un simple changement de design." },
          { q: "Puis-je fournir les contenus pour réduire le budget ?", a: "Oui. Si vos textes, pages et images sont prêts et validés, une partie de la production disparaît du devis. Nous indiquons toujours ce que vous fournissez et ce que nous produisons." },
          { q: "Quels sont les coûts après la mise en ligne ?", a: "Nom de domaine, hébergement, licences éventuelles, maintenance et sauvegardes, outils tiers (emailing, WhatsApp, paiement) et production de contenus. La publicité en ligne s'ajoute seulement si vous lancez des campagnes payantes." },
          { q: "Comment obtenir un devis précis pour mon projet ?", a: "Décrivez votre activité, l'objectif du site, les pages ou services à présenter, les langues, les fonctionnalités attendues (contact, paiement, réservation, intégration), la date souhaitée et votre budget indicatif. Nous répondons sous 24 h, par WhatsApp ou via le formulaire de devis." },
        ],
      },
      related: {
        kicker: "POUR ALLER PLUS LOIN",
        items: [
          { type: "insight", id: "prix-creation-site-web-maroc", title: "Budget d'un site web au Maroc : comment estimer le coût", description: "Les postes d'un devis web, les coûts récurrents et les décisions qui font varier le budget." },
          { type: "insight", id: "site-sur-mesure-ou-template", title: "Template ou site sur mesure : que choisir ?", description: "Comparer coût total, autonomie, SEO, maintenance et évolutions futures." },
          { type: "insight", id: "agence-web-premium-maroc", title: "Agence web premium au Maroc : ce qui distingue un site haut de gamme", description: "Ce que le budget d'un site premium finance réellement." },
        ],
      },
      cta: {
        title: "Un projet en tête ? Obtenons un chiffrage utile.",
        text: "Décrivez votre contexte en quelques lignes : nous revenons avec une première direction et un devis clair sous 24 h.",
      },
    },
  },

  en: {
    metaTitle: "Website prices in Morocco | Nemsi Media",
    metaDescription: "Business websites start at 3,000 MAD and online stores at 5,000 MAD, excluding VAT. Compare what’s included and see how we estimate your project.",
    breadcrumb: "Pricing",
    eyebrow: "PRICING & QUOTES · WEBSITES IN MOROCCO",
    h1: "Website pricing in Morocco",
    highlight: "Clear starting prices, a written scope and a quote within 24 hours.",
    description: "A website budget depends on the number of pages, design, content and features. Here are our starting prices by project type, what is included, what drives the price and our method for a precise quote.",
    ctaWhatsapp: "Request a quote on WhatsApp",
    ctaWhatsappMessage: "Hello, I would like a quote for a website.",
    ctaQuote: "Prepare my quote request",
    home: "Home",
    labels: {
      notes: "Good to know",
      check: "Included",
    },
    sections: {
      short: {
        index: "01",
        kicker: "THE SHORT ANSWER",
        title: "There is no single price for a website in Morocco",
        paragraphs: [
          "Two websites with the same number of pages can require very different work: content to write or already prepared, custom design or an adapted theme, a simple form or a connection to a business tool, one language or two, a new site or a redesign that keeps what already works.",
          "At Nemsi Media, every format has a starting price: business website from 3,000 MAD excl. VAT, e-commerce website from 5,000 MAD excl. VAT, web application, CRM or booking from 8,000 MAD excl. VAT. The final amount depends on the real scope of the project, detailed in a written quote sent within 24 hours after the scoping call.",
        ],
        checklistTitle: "In our quote",
        checklist: [
          "The scope, page by page",
          "What you provide and what we produce",
          "The features and integrations included",
          "What remains payable to third parties (domain, hosting, licences)",
        ],
      },
      factors: {
        index: "02",
        kicker: "WHAT DRIVES THE PRICE",
        title: "Six decisions that weigh on the budget",
        items: [
          { title: "Number of pages", text: "A landing page, a five-page business website and a multi-service corporate site do not require the same scoping, structure and navigation work." },
          { title: "Custom design or theme", text: "Adapting a theme costs less than a visual direction created for your brand. The gap in customisation, performance and consistency should be assessed before choosing." },
          { title: "Content", text: "Copywriting, translation, photos, video: if texts and media are provided and approved, that part leaves the quote. Otherwise it has to be budgeted." },
          { title: "Features", text: "A simple form, online payment, booking, a catalogue with variants, a CRM or business-tool connection: each component adds development and testing." },
          { title: "Languages and growth", text: "A bilingual website doubles content and SEO checks. A website designed to grow (new pages, blog, catalogue) needs a more structured foundation." },
          { title: "Redesign and migration", text: "Taking over an existing website means mapping pages, URLs and content, preparing redirects and checking indexing after launch." },
        ],
      },
      offers: {
        index: "03",
        kicker: "OUR PRICES",
        title: "Our starting prices, by project format",
        intro: "A clear starting price for each format. The final quote follows the real scope of your project and details, page by page, what is included.",
        columns: ["Offer", "Starting price", "What is included", "What makes the price vary"],
        rows: [
          ["Business website", "from 3,000 MAD excl. VAT", "Scoping and page structure, wireframes and visual direction, responsive design, Next.js development, launch technical SEO, forms and measurement, 2 rounds of revisions.", "Number of pages, custom design, content to produce, languages and integrations."],
          ["E-commerce website", "from 5,000 MAD excl. VAT", "Catalogue and categories, product pages, cart and checkout, suitable payment, order management, e-commerce analytics, 2 rounds of revisions.", "Number of products and variants, design, content, payment, delivery, areas served and management integrations."],
          ["Web application, CRM or booking", "from 8,000 MAD excl. VAT", "Functional scoping, application UX, authentication and roles, dashboard, documentation, development, testing and launch.", "Base scope: up to 2 business modules and 2 user roles. Additional modules or roles, integrations and data migration: on quote."],
          ["Landing page", "from 2,000 MAD excl. VAT", "One page, responsive design, form and WhatsApp button, basic SEO, one round of revisions.", "Scope detailed in the quote."],
          ["SEO audit (one-off assignment)", "from 1,500 MAD excl. VAT", "Technical audit, keywords, action plan.", "Scope detailed in the quote."],
          ["SEO support (monthly)", "from 2,000 MAD excl. VAT / month", "Fixes, page optimisation, 2 content pieces, monthly report.", "Scope detailed in the quote."],
          ["Website maintenance", "from 400 MAD excl. VAT / month", "Updates, backups, monitoring, up to 1 hour of small changes.", "New features: on quote."],
        ],
        notes: [
          "Starting prices are excluding VAT and match the scope described for each format. The final quote details, page by page, what you provide, what we produce and the delivery stages.",
          "Domain name and hosting are not included in the development prices: they are billed separately.",
          "Our quote form uses five indicative budget brackets — under 5,000, 5,000 to 10,000, 10,000 to 30,000, 30,000 to 60,000 and over 60,000 MAD — to prepare a first estimate.",
          "No guarantee of Google rankings is attached to these services.",
        ],
        terms: {
          label: "Timelines and payment",
          items: [
            "Indicative timelines: business website 3 to 5 days; landing page 5 to 7 days; e-commerce website 1 to 2 weeks; web application on quote.",
            "Timelines start once the deposit and all content have been received.",
            "Payment: 50% on order, 50% on delivery.",
            "Free bug fixes for 30 days after launch.",
          ],
        },
      },
      types: {
        index: "04",
        kicker: "BY PROJECT TYPE",
        title: "The format changes the scope and the budget",
        description: "Each format serves a different goal. The matching service page details the deliverables and what makes the quote vary.",
        items: [
          { slug: "creation-site-web-maroc", title: "Business or corporate website", text: "Present the company, its services and its work, then make contact easy.", linkLabel: "See website design" },
          { slug: "ecommerce-maroc", title: "E-commerce website", text: "Catalogue, cart, payment and delivery: the budget follows the number of products, variants and operations.", linkLabel: "See e-commerce development" },
          { slug: "landing-page-maroc", title: "Landing page", text: "One offer, one action: the shortest format for an advertising campaign.", linkLabel: "See landing page design" },
          { slug: "application-web-sur-mesure", title: "Application or software", text: "Business tool, client portal, automation: priced like a software project, by modules and use cases.", linkLabel: "See web applications" },
          { slug: "seo-maroc", title: "SEO", text: "Audit, priorities and monitoring: a budget separate from the website, often monthly or per assignment.", linkLabel: "See SEO services" },
          { slug: "maintenance-site-web", title: "Maintenance and improvements", text: "Updates, backups, security and continuous improvements after launch.", linkLabel: "See website maintenance" },
        ],
      },
      included: {
        index: "05",
        kicker: "INCLUDED IN A NEMSI MEDIA QUOTE",
        title: "What our proposals cover",
        items: [
          "Scoping: goals, audiences, page structure and written scope",
          "Responsive design, checked on mobile and desktop",
          "Custom Next.js development, with no proprietary licence",
          "SEO foundations: semantic structure, metadata, sitemap, canonicals, hreflang when bilingual",
          "Structured data suited to the page type (Service, FAQ, breadcrumb)",
          "Forms and contact journeys, including WhatsApp",
          "Measurement: Google Analytics 4 and key action tracking",
          "Launch, technical checks and handover",
        ],
      },
      recurring: {
        index: "06",
        kicker: "AFTER LAUNCH",
        title: "Recurring costs to plan for",
        paragraphs: [
          "A website does not stop on launch day. Some costs return every year or every month, depending on the setup and tools you choose.",
          "We list them in the quote when known, and separate what you pay to third parties from what we invoice.",
        ],
        items: [
          "Domain name, renewed every year",
          "Hosting or hosting platform",
          "Possible licences (CMS, plugins, fonts)",
          "Maintenance, backups and security updates",
          "Third-party tools: email, WhatsApp, analytics, online payment",
          "Content production: photos, video, ongoing copywriting",
          "Online advertising if you add paid campaigns",
        ],
      },
      process: {
        index: "07",
        kicker: "METHOD",
        title: "From the first call to a written quote",
        steps: [
          { title: "20-minute call", text: "You describe your business, the website goal, key pages or services, your target date and an indicative budget." },
          { title: "Written scoping", text: "We rephrase the need, list what already exists (content, current site, tools) and identify points to clarify before pricing." },
          { title: "Quote within 24 hours", text: "You receive a written quote with the scope, deliverables, stages and what is not included." },
          { title: "Decision and planning", text: "If the scope fits, we plan the stages and approvals. If not, we adjust the scope rather than the quality level." },
        ],
      },
      faq: {
        index: "08",
        kicker: "QUESTIONS",
        title: "Frequently asked questions about pricing",
        items: [
          { q: "How much does a website cost in Morocco?", a: "It depends on the number of pages, design, content and features. Our starting prices, excluding VAT: business website from 3,000 MAD excl. VAT, e-commerce website from 5,000 MAD excl. VAT, web application, CRM or booking from 8,000 MAD excl. VAT, landing page from 2,000 MAD excl. VAT. The exact amount is set after free scoping and written into a detailed quote." },
          { q: "Why are two quotes for the same website so different?", a: "Because the real scope differs: content provided or written, custom design or adapted theme, performance and technical SEO, code ownership, training, maintenance included or not. Always compare the line-by-line detail before comparing totals." },
          { q: "How much does an e-commerce website cost in Morocco?", a: "From 5,000 MAD excl. VAT. The quote then depends on the number of products and variants, the design, the content to prepare and the payment, delivery or management integrations. A simple store does not cost the same as a multi-variant catalogue connected to a management tool: we price after listing products, variants and operations." },
          { q: "How much does a landing page cost in Morocco?", a: "From 2,000 MAD excl. VAT. It includes one page, a responsive design, a form and a WhatsApp button, basic SEO and one round of revisions. The indicative timeline is 5 to 7 days." },
          { q: "How much does SEO cost in Morocco?", a: "Two formulas: a one-off audit from 1,500 MAD excl. VAT (technical audit, keywords, action plan) and monthly support from 2,000 MAD excl. VAT per month (fixes, page optimisation, 2 content pieces, monthly report). No guarantee of Google rankings is attached to these services." },
          { q: "How much does website maintenance cost?", a: "From 400 MAD excl. VAT per month: updates, backups, monitoring and up to 1 hour of small changes. New features are quoted separately." },
          { q: "Is SEO included in the price?", a: "Technical foundations are included in our websites: semantic structure, metadata, sitemap, speed and mobile. An ongoing SEO strategy (audit, content, tracking) is a separate engagement, priced separately." },
          { q: "How much does redesigning an existing website cost?", a: "It depends on what is kept and what is prepared: URLs, redirects, content, architecture. A redesign is priced as a project with a migration and SEO-check workstream, never as a simple design change." },
          { q: "Can I provide the content to reduce the budget?", a: "Yes. If your copy, pages and images are ready and approved, part of the production leaves the quote. We always state what you provide and what we produce." },
          { q: "What costs remain after launch?", a: "Domain name, hosting, possible licences, maintenance and backups, third-party tools (email, WhatsApp, payment) and content production. Online advertising is added only if you run paid campaigns." },
          { q: "How do I get a precise quote for my project?", a: "Describe your business, the website goal, the pages or services to present, languages, expected features (contact, payment, booking, integration), your target date and indicative budget. We reply within 24 hours, by WhatsApp or through the quote form." },
        ],
      },
      related: {
        kicker: "GO FURTHER",
        items: [
          { type: "service", id: "creation-site-web-maroc", title: "Website design in Morocco", description: "Scope, deliverables and what makes a website project vary." },
          { type: "service", id: "ecommerce-maroc", title: "E-commerce website development", description: "Catalogue, payment, delivery and operations for online stores." },
          { type: "insight", id: "landing-page-ou-site-vitrine", title: "Landing page vs business website", description: "Choose the right format for your goal and budget." },
        ],
      },
      cta: {
        title: "Have a project in mind? Let’s get a useful quote.",
        text: "Describe your context in a few lines: we come back with an initial direction and a clear quote within 24 hours.",
      },
    },
  },
}
