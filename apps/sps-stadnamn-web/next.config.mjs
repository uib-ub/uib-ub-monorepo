
import createMDX from '@next/mdx'
import { datasetImages, sprakradetLogo } from './src/config/dataset-images.mjs'
 
/** @type {import('next').NextConfig} */
const nextConfig = {
  pageExtensions: ['js', 'jsx', 'mdx', 'ts', 'tsx'],
  transpilePackages: ['next-mdx-remote'],
  // In dev, replacing a suspended route prediction can trigger React's
  // conditional use() warning in InnerLayoutRouter. Keep production defaults.
  experimental: process.env.NODE_ENV === 'development'
    ? { optimisticRouting: false }
    : {},
  env: {
    NEXT_PUBLIC_SN_ENV: process.env.SN_ENV,
    CARTO_TOKEN: process.env.CARTO_TOKEN,
  },
  redirects: async () => {
    return [
      {
        source: '/datasets',
        destination: '/info/datasets',
        permanent: true,
      },
      {
        source: '/view/:dataset/info',
        destination: '/info/datasets/:dataset',
        permanent: true,
      },
    ]
  },
  images: {
    remotePatterns: [
      new URL(sprakradetLogo),
      ...Object.values(datasetImages).map(({ img }) => new URL(img)),
      {
        protocol: 'https',
        hostname: '**.ubbe.no',

      },
      {
        protocol: 'https',
        hostname: '**.spraksamlingane.no',
      },
      {
        protocol: 'https',
        hostname: 'iiif.io',
      }
    ],
  },
}
 
const withMDX = createMDX({
  // Add markdown plugins here, as desired
  options: {
    remarkPlugins: [],
    rehypePlugins: [],
  },
})
 
// Merge MDX config with Next.js config
export default withMDX(nextConfig)
