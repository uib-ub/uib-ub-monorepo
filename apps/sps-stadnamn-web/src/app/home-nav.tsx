import { Source_Sans_3 } from 'next/font/google'
import Link from 'next/link'

const navLabel = Source_Sans_3({ weight: '500', subsets: ['latin'], display: 'swap' })

type Counts = { datasetCount?: number, mapCount?: number, archiveCount?: number | null }

export default function HomeNav({ datasetCount, mapCount, archiveCount }: Counts) {
  const links = [
    { href: '/info/datasets', title: 'Datasett', count: datasetCount },
    { href: '/innsamlingskart', title: 'Innsamlingskart', count: mapCount },
    { href: '/iiif', title: 'Arkiv', count: archiveCount },
  ]

  return (
    <nav aria-label="Stadnamnsøk" className="mt-6 flex flex-col md:mt-9 md:flex-row md:items-center md:gap-x-10 lg:gap-x-16">
      {links.map(({ href, title, count }) => (
        <Link key={href} href={href}
          className="flex min-h-13 items-center gap-3 border-t border-neutral-200 no-underline transition-colors hover:text-primary-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-800 md:min-h-11 md:gap-2.5 md:border-0">
          <span className={`${navLabel.className} text-lg tracking-[-0.015em] md:text-[1.3125rem]`}>{title}</span>
          {count != null && Number.isFinite(count) && (
            <span className="ml-auto rounded-full bg-white px-2 text-[0.8125rem] leading-[1.3125rem] tabular-nums text-neutral-700 md:text-sm">
              {count.toLocaleString('nb-NO')}
            </span>
          )}
        </Link>
      ))}
    </nav>
  )
}
