import { Source_Sans_3 } from 'next/font/google'
import Link from 'next/link'
import { PiCaretRight } from 'react-icons/pi'
import { helpLinks } from '@/config/navigation'

const navLabel = Source_Sans_3({ weight: '500', subsets: ['latin'], display: 'swap' })

const linkClass = 'flex min-h-11 items-center tracking-[-0.015em] no-underline transition-colors hover:text-primary-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-800'

export function HomeHelpNav() {
  return (
    <nav aria-label="Hjelp og informasjon" className="flex flex-wrap gap-x-3 text-sm text-neutral-950 min-[360px]:text-base sm:gap-x-5">
      {helpLinks.map(({ href, label }) => (
        <Link key={href} href={href} className={`${linkClass} group`}>
          <span className={`underline decoration-1 decoration-neutral-500 underline-offset-4 group-hover:decoration-primary-700 ${href.startsWith('https://') ? 'external-link' : ''}`}>
            {label}
          </span>
        </Link>
      ))}
    </nav>
  )
}

type Counts = { datasetCount: number, mapCount?: number, archiveCount?: number | null }

export default function HomeNav({ datasetCount, mapCount, archiveCount }: Counts) {
  const links = [
    { href: '/info/datasets', label: 'Datasett', count: datasetCount },
    { href: '/innsamlingskart', label: 'Innsamlingskart', count: mapCount },
    { href: '/iiif', label: 'Arkiv', count: archiveCount },
  ]

  return (
    <nav aria-label="Samlingar" className={`${navLabel.className} mt-5 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:gap-3 md:mt-8 md:gap-4 md:text-lg lg:text-[1.3125rem]`}>
      {links.map(({ href, label, count }) => (
        <Link key={href} href={href}
          className={`${linkClass} group rounded-lg border border-neutral-200/60 bg-white px-3 py-1 hover:border-neutral-400 hover:bg-neutral-50 focus-visible:text-primary-800 md:px-4`}>
          <span className="flex flex-1 items-center justify-between gap-2">
            <span className="underline-offset-4 group-hover:underline group-focus-visible:underline">
              {label}
            </span>{' '}
            {count != null && Number.isFinite(count) && (
              <span className="text-sm tabular-nums tracking-normal text-neutral-800 md:text-base">{count.toLocaleString('nb-NO')}</span>
            )}
          </span>
          <PiCaretRight aria-hidden="true" className="ml-2 shrink-0 text-base text-primary-700" />
        </Link>
      ))}
    </nav>
  )
}
