import { notFound } from "next/navigation"
import { PricingPage } from "../../components/pricing-page"
import { buildPricingMetadata, buildPricingSchemas } from "../../lib/pricing-seo"

const publicLocales = ["fr", "en"]
const isPublicLocale = (locale) => publicLocales.includes(locale)

export const dynamicParams = false
export function generateStaticParams() { return publicLocales.map((locale) => ({ locale })) }
export async function generateMetadata({ params }) { const { locale } = await params; return isPublicLocale(locale) ? buildPricingMetadata(locale) : {} }
export default async function PricingRoute({ params }) {
  const { locale } = await params
  if (!isPublicLocale(locale)) notFound()
  const schemas = buildPricingSchemas(locale)
  return <>
    <PricingPage lang={locale} />
    {schemas.map((schema, index) => <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />)}
  </>
}
