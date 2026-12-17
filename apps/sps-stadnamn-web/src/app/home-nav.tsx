import Link from 'next/link'
import { PiArchive, PiDatabase, PiMapTrifold } from 'react-icons/pi'

type Counts = { datasetCount?: number, mapCount?: number, archiveCount?: number | null }

export default function HomeNav({ datasetCount, mapCount, archiveCount }: Counts) {
  const links = [
    { href: '/info/datasets', icon: PiDatabase, title: 'Datasett', count: datasetCount },
    { href: '/innsamlingskart', icon: PiMapTrifold, title: 'Innsamlingskart', count: mapCount },
    { href: '/iiif', icon: PiArchive, title: 'Arkiv', count: archiveCount },
  ]

  return (
    <nav aria-label="Stadnamnsøk" className="mt-6 flex flex-col items-start md:mt-8 md:flex-row md:gap-x-9 lg:gap-x-14">
      {links.map(({ href, icon: Icon, title, count }) => (
        <Link key={href} href={href}
          className="flex min-h-12 items-center gap-2.5 no-underline transition-colors hover:text-primary-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-800">
          <Icon aria-hidden="true" className="shrink-0 text-[1.625rem] lg:text-3xl" />
          <span className="text-xl font-semibold lg:text-[1.375rem]">{title}</span>
          {count != null && Number.isFinite(count) && (
            <span className="rounded-full bg-neutral-100 px-2 text-[0.8125rem] leading-5 tabular-nums text-neutral-700">
              {count.toLocaleString('nb-NO')}
            </span>
          )}
        </Link>
      ))}
    </nav>
  )
}
