import Link from 'next/link'
import { PiArchive, PiArrowRight, PiDatabase } from 'react-icons/pi'

export default function HomeNav({ datasetCount, archiveCount }: { datasetCount?: number, archiveCount?: number | null }) {
  const links = [
    { href: '/info/datasets', icon: PiDatabase, title: 'Datasett', count: datasetCount },
    { href: '/iiif', icon: PiArchive, title: 'Arkiv', count: archiveCount },
  ]

  return (
    <nav aria-label="Stadnamnsøk" className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-4 lg:mt-10 lg:gap-6">
      {links.map(({ href, icon: Icon, title, count }) => (
        <Link key={href} href={href}
          className="group flex min-h-20 items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 py-3 font-semibold no-underline shadow-sm hover:border-primary-700 hover:text-primary-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-800 sm:gap-3 sm:px-5 sm:text-lg md:min-h-24 lg:gap-4 lg:px-7 lg:text-xl">
          <Icon aria-hidden="true" className="shrink-0 text-2xl text-primary-800 sm:text-3xl lg:text-4xl" />
          {title}
          {count != null && Number.isFinite(count) && <span className="hidden text-sm font-normal text-neutral-800 sm:inline lg:text-base">({count.toLocaleString('nb-NO')})</span>}
          <PiArrowRight aria-hidden="true" className="ml-auto shrink-0 text-neutral-800 group-hover:text-primary-800 sm:text-xl motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
        </Link>
      ))}
    </nav>
  )
}
