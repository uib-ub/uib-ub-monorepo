import Link from 'next/link'
import { PiArchive, PiDatabase, PiMapTrifold } from 'react-icons/pi'

export default function HomeNav({ datasetCount, archiveCount }: { datasetCount?: number, archiveCount?: number | null }) {
  const links = [
    { href: '/search', icon: PiMapTrifold, title: 'Kart' },
    { href: '/info/datasets', icon: PiDatabase, title: 'Datasett', count: datasetCount },
    { href: '/iiif', icon: PiArchive, title: 'Arkiv', count: archiveCount },
  ]

  return (
    <nav aria-label="Stadnamnsøk" className="mt-3 flex flex-wrap gap-x-5 pb-4 sm:mt-5 sm:gap-x-8 sm:pb-6">
      {links.map(({ href, icon: Icon, title, count }) => (
        <Link key={href} href={href}
          className="group inline-flex min-h-11 items-center gap-1.5 font-semibold no-underline hover:text-primary-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-800 sm:gap-2 sm:text-lg">
          <Icon aria-hidden="true" className="text-xl sm:text-2xl" />
          <span className="underline decoration-primary-600 decoration-2 underline-offset-4 group-hover:decoration-primary-800">{title}</span>
          {count != null && Number.isFinite(count) && <span className="hidden text-sm font-normal text-neutral-800 sm:inline">({count.toLocaleString('nb-NO')})</span>}
        </Link>
      ))}
    </nav>
  )
}
