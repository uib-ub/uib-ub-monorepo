import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: process.env.VERCEL_ENV === 'production' ? {
      userAgent: '*',
      allow: '/',
      // Keep canonical records discoverable while avoiding combinations of
      // filters, sort orders, pagination and return links.
      disallow: [
        '/search', '/api', '/presentasjon',
        '/innsamlingskart?', '/innsamlingskart/*?',
        '/etymologi?', '/etymologi/*?',
        '/info/datasets?', '/iiif?', '/iiif/*?',
      ],
    } : {
      userAgent: '*',
      disallow: '/',
    },
    sitemap: process.env.VERCEL_ENV === 'production'
      ? 'https://stadnamn.no/sitemap-index.xml'
      : undefined,
  }
}