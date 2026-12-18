import Link from 'next/link'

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
          className="relative flex min-h-13 items-center gap-3 border-t border-neutral-200 no-underline transition-colors hover:text-primary-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-800 md:min-h-11 md:gap-2.5 md:border-0 md:not-first:before:absolute md:not-first:before:-left-5 md:not-first:before:h-5 md:not-first:before:w-px md:not-first:before:bg-neutral-200 lg:not-first:before:-left-8">
          <span className="text-lg font-semibold tracking-[-0.015em] md:text-[1.3125rem]">{title}</span>
          {count != null && Number.isFinite(count) && (
            <span className="ml-auto rounded-full bg-neutral-100 px-2 text-[0.8125rem] leading-[1.3125rem] tabular-nums text-neutral-700 md:text-sm">
              {count.toLocaleString('nb-NO')}
            </span>
          )}
        </Link>
      ))}
    </nav>
  )
}
