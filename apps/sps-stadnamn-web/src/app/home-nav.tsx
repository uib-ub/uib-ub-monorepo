import Link from 'next/link'
import { PiArrowSquareOut, PiCaretRight } from 'react-icons/pi'
import { helpLinks, mediaArchiveLabel } from '@/config/navigation'

const linkClass = 'flex items-center tracking-[-0.015em] no-underline transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-800'

export function HomeHelpNav() {
  return (
    <nav aria-label="Hjelp og informasjon" className="flex flex-col text-neutral-950 sm:flex-row sm:flex-wrap sm:gap-x-5">
      {helpLinks.map(({ href, label }) => {
        const external = href.startsWith('https://')
        const Icon = external ? PiArrowSquareOut : PiCaretRight
        return (
          <Link key={href} href={href} prefetch={false}
            className={`${linkClass} group min-h-13 justify-between hover:text-primary-800 max-sm:border-t max-sm:border-neutral-200 max-sm:active:bg-neutral-100 sm:min-h-11`}>
            <span className="decoration-1 decoration-neutral-500 underline-offset-4 group-hover:decoration-primary-700 sm:underline">
              {label}
            </span>
            <Icon aria-hidden="true" className={`shrink-0 text-xl text-primary-700 ${external ? 'sm:ml-1 sm:text-sm sm:text-current' : 'sm:hidden'}`} />
          </Link>
        )
      })}
    </nav>
  )
}

export type CollectionCounts = { datasetCount: number, mapCount?: number, archiveCount?: number | null }

export default function HomeNav({ datasetCount, mapCount, archiveCount }: CollectionCounts) {
  const links = [
    { href: '/info/datasets', label: 'Alle datasett', count: datasetCount, unit: 'datasett' },
    { href: '/innsamlingskart', label: 'Innsamlingskart', count: mapCount, unit: 'kart' },
    { href: '/iiif', label: mediaArchiveLabel, count: archiveCount, unit: 'bilete og lydopptak' },
  ]

  return (
    <nav aria-label="Samlingar" className="grid gap-3 lg:grid-cols-3 lg:gap-4">
      {links.map(({ href, label, count, unit }) => (
        <Link key={href} href={href} prefetch={false}
          className={`${linkClass} min-h-16 gap-3 rounded-lg border border-neutral-200 bg-neutral-50 p-4 hover:border-primary-700 hover:bg-primary-50 active:bg-primary-100 lg:min-h-20 xl:px-6`}>
          <span className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <span className="text-lg font-semibold leading-tight [overflow-wrap:anywhere] xl:text-xl">{label}</span>{' '}
            {count != null && Number.isFinite(count) && (
              <span className="tabular-nums text-neutral-800">
                {count.toLocaleString('nb-NO')}<span className="sr-only"> {unit}</span>
              </span>
            )}
          </span>
          <PiCaretRight aria-hidden="true" className="shrink-0 text-xl text-primary-700" />
        </Link>
      ))}
    </nav>
  )
}
