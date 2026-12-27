import { notFound } from "next/navigation"
import localFont from "next/font/local"
import {
  SITE_NAME,
  SITE_URL,
  OG_IMAGE,
  descriptions,
  homeTitles,
  seoKeywords,
  organizationSchema,
  websiteSchema,
} from "../lib/seo"
import "../globals.css"

const publicLocales = ["fr", "en"]
const metaPixelId = "1709842404078440"
const isPublicLocale = (locale) => publicLocales.includes(locale)

// Sous-ensembles latins des polices officielles Plein jour (OFL conservée dans ce dossier).
const inter = localFont({
  src: [
    { path: "../fonts/plein-jour/Inter-Regular.subset.woff2", weight: "400" },
    { path: "../fonts/plein-jour/Inter-Medium.subset.woff2", weight: "500" },
    { path: "../fonts/plein-jour/Inter-SemiBold.subset.woff2", weight: "600" },
  ],
  variable: "--font-inter",
  display: "swap",
})

const mono = localFont({
  src: "../fonts/plein-jour/JetBrainsMono-Regular.subset.woff2",
  variable: "--font-label",
  display: "swap",
  preload: false,
})

export const dynamicParams = false

export function generateStaticParams() {
  return publicLocales.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }) {
  const { locale } = await params
  if (!isPublicLocale(locale)) return {}

  const isEnglish = locale === "en"
  const title = homeTitles[locale]
  const description = descriptions[locale]
  const url = `${SITE_URL}/${locale}`

  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: `%s | ${SITE_NAME}` },
    description,
    authors: [{ name: SITE_NAME, url: SITE_URL }],
    creator: SITE_NAME,
    publisher: SITE_NAME,
    applicationName: SITE_NAME,
    category: isEnglish ? "Web agency in Casablanca, SEO and e-commerce in Morocco" : "Agence web à Casablanca, SEO et e-commerce au Maroc",
    keywords: seoKeywords,
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, noimageindex: false, "max-video-preview": -1, "max-image-preview": "large", "max-snippet": -1 } },
    verification: { google: "ETtJY6sKr6Hwt5T63gjP5T3LKfdi2JHz3qBplCim6Mw" },
    alternates: { canonical: url, languages: { "fr-MA": `${SITE_URL}/fr`, en: `${SITE_URL}/en`, "x-default": `${SITE_URL}/fr` } },
    openGraph: {
      type: "website",
      locale: isEnglish ? "en_US" : "fr_MA",
      alternateLocale: [isEnglish ? "fr_MA" : "en_US"],
      url,
      siteName: SITE_NAME,
      title,
      description,
      images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: isEnglish ? "Nemsi Media — Web agency in Casablanca" : "Nemsi Media — Agence web à Casablanca" }],
    },
    twitter: { card: "summary_large_image", title, description, images: [OG_IMAGE] },
    other: { "geo.region": "MA-CAS", "geo.placename": "Casablanca" },
    // Next.js also publishes the multi-size app/favicon.ico automatically.
    icons: {
      icon: [
        { url: "/logo/icon-32.png?v=plein-jour", type: "image/png", sizes: "32x32" },
        { url: "/logo/icon-96.png?v=plein-jour", type: "image/png", sizes: "96x96" },
        { url: "/logo/icon-192.png?v=plein-jour", type: "image/png", sizes: "192x192" },
        { url: "/favicon.svg?v=plein-jour", type: "image/svg+xml", sizes: "any" },
      ],
      apple: [{ url: "/apple-touch-icon.png?v=plein-jour", type: "image/png", sizes: "180x180" }],
    },
  }
}

export const viewport = { width: "device-width", initialScale: 1, themeColor: "#F6F4EE", colorScheme: "light" }

export default async function LocaleLayout({ children, params }) {
  const { locale } = await params
  if (!isPublicLocale(locale)) notFound()

  const organization = {
    ...organizationSchema,
    description: descriptions[locale],
    inLanguage: locale === "en" ? "en" : "fr-MA",
    contactPoint: { ...organizationSchema.contactPoint, availableLanguage: ["fr", "en"] },
  }
  const website = { ...websiteSchema, description: descriptions[locale], inLanguage: locale === "en" ? ["en"] : ["fr-MA"] }

  return (
    <html lang={locale} dir="ltr" suppressHydrationWarning>
      <head>
        <link rel="manifest" href="/site.webmanifest?v=plein-jour" />
        <link rel="alternate" type="text/plain" href="/llms.txt" title="Nemsi Media — AI-readable information" />
        <script id="meta-pixel" dangerouslySetInnerHTML={{ __html: `
          !function(f,b,e,v,n,t,s)
          {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
          n.callMethod.apply(n,arguments):n.queue.push(arguments)};
          if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
          n.queue=[];t=b.createElement(e);t.async=!0;
          t.src=v;s=b.getElementsByTagName(e)[0];
          window.__nemsiLoadPixel=function(){if(!t.parentNode)s.parentNode.insertBefore(t,s);}}(window, document,'script',
          'https://connect.facebook.net/en_US/fbevents.js');
          fbq('init', '${metaPixelId}');
          fbq('track', 'PageView');
          (function(){
            var loaded = false;
            function load(){ if (loaded) return; loaded = true; window.__nemsiLoadPixel(); }
            function schedule(){
              window.setTimeout(load, 4500);
              ['pointerdown','keydown','touchstart'].forEach(function(evt){ window.addEventListener(evt, load, { once: true, passive: true }); });
            }
            if (document.readyState === 'complete') schedule(); else window.addEventListener('load', schedule, { once: true });
          })();
        ` }} />
        <script id="deferred-analytics" dangerouslySetInnerHTML={{ __html: `
          window.dataLayer = window.dataLayer || [];
          window.gtag = window.gtag || function(){window.dataLayer.push(arguments);};
          window.gtag('js', new Date());
          window.gtag('config', 'G-HHESPWMXQF');
          (function(){
            var loaded = false;
            function loadAnalytics(){ if (loaded) return; loaded = true; var script = document.createElement('script'); script.async = true; script.src = 'https://www.googletagmanager.com/gtag/js?id=G-HHESPWMXQF'; document.head.appendChild(script); }
            function schedule(){ window.setTimeout(loadAnalytics, 6000); }
            if (document.readyState === 'complete') schedule(); else window.addEventListener('load', schedule, { once: true });
            var value = [new URLSearchParams(location.search).get('utm_source') || '', new URLSearchParams(location.search).get('ref') || '', document.referrer || ''].join(' ').toLowerCase();
            var sources = [['chatgpt',['chatgpt.com','chat.openai.com','openai.com']],['perplexity',['perplexity.ai']],['copilot',['copilot.microsoft.com']],['gemini',['gemini.google.com']],['claude',['claude.ai']],['you',['you.com']],['poe',['poe.com']],['phind',['phind.com']]];
            var match = sources.find(function(item){ return item[1].some(function(domain){ return value.indexOf(domain) !== -1; }); });
            if (match) window.gtag('event', 'ai_referral', { ai_source: match[0], landing_path: location.pathname });
          })();
        ` }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(website) }} />
      </head>
      <body className={`${inter.variable} ${mono.variable} antialiased`}>
        <noscript>
          {/* eslint-disable-next-line @next/next/no-img-element -- Meta needs the browser to request the tracking URL directly. */}
          <img
            alt=""
            height="1"
            width="1"
            style={{ display: "none" }}
            src={`https://www.facebook.com/tr?id=${metaPixelId}&ev=PageView&noscript=1`}
          />
        </noscript>
        {children}
      </body>
    </html>
  )
}
