import Link from 'next/link'
import { PiCaretRight } from 'react-icons/pi'
import { helpLinks, mediaArchiveLabel } from '@/config/navigation'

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

export type CollectionCounts = { datasetCount: number, mapCount?: number, archiveCount?: number | null }

export default function HomeNav({ datasetCount, mapCount, archiveCount }: CollectionCounts) {
  const links = [
    { href: '/info/datasets', label: 'Alle datasett', count: datasetCount },
    { href: '/innsamlingskart', label: 'Innsamlingskart', count: mapCount },
    { href: '/iiif', label: mediaArchiveLabel, count: archiveCount },
  ]

  return (
    <nav aria-label="Samlingar" className="grid gap-3 lg:grid-cols-3 lg:gap-5">
      {links.map(({ href, label, count }) => (
        <Link key={href} href={href}
          className={`${linkClass} group justify-between gap-3 rounded-lg border border-neutral-200/60 bg-neutral-50 p-5 hover:border-neutral-400 hover:bg-neutral-100 focus-visible:text-primary-800 sm:p-6 lg:py-8 xl:px-8`}>
          <span className="flex min-w-0 flex-col items-start gap-2 self-stretch sm:gap-3">
            <span className="text-2xl font-semibold leading-tight decoration-primary-600 decoration-2 underline-offset-4 [overflow-wrap:anywhere] group-hover:underline group-focus-visible:underline sm:text-[1.625rem] xl:text-3xl">
              {label}
            </span>{' '}
            {count != null && Number.isFinite(count) && (
              <span className="mt-auto font-serif text-4xl leading-none tracking-tight tabular-nums text-neutral-800 sm:text-5xl">{count.toLocaleString('nb-NO')}</span>
            )}
          </span>
          <PiCaretRight aria-hidden="true" className="shrink-0 text-xl text-primary-700 xl:text-2xl" />
        </Link>
      ))}
    </nav>
  )
}
