import Link from 'next/link'
import { PiArchive, PiDatabase, PiMapTrifold } from 'react-icons/pi'

export default function HomeNav({ datasetCount, archiveCount }: { datasetCount?: number, archiveCount?: number | null }) {
  const links = [
    { href: '/search', icon: PiMapTrifold, title: 'Kart' },
    { href: '/info/datasets', icon: PiDatabase, title: 'Datasett', count: datasetCount },
    { href: '/iiif', icon: PiArchive, title: 'Arkiv', count: archiveCount },
  ]

  return (
    <nav aria-label="Stadnamnsøk" className="mt-5 flex flex-wrap gap-x-5 sm:mt-7 sm:gap-x-10">
      {links.map(({ href, icon: Icon, title, count }) => (
        <Link key={href} href={href}
          className="flex items-center gap-1.5 border-b-4 border-transparent py-3 font-semibold no-underline hover:border-primary-800 hover:text-primary-900 focus-visible:border-primary-800 sm:gap-2 sm:text-lg">
          <Icon aria-hidden="true" className="text-xl sm:text-2xl" />
          {title}
          {count != null && Number.isFinite(count) && <span className="hidden text-sm font-normal text-neutral-800 sm:inline">({count.toLocaleString('nb-NO')})</span>}
        </Link>
      ))}
    </nav>
  )
}
