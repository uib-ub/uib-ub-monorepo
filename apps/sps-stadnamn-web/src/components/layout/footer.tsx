import Link from 'next/link'
import UiBLogo from '@/components/svg/UiBLogo'
import { legalLinks } from '@/config/navigation'

const institutionLinks = [
  {
    label: 'Universitetsbiblioteket',
    href: 'https://www.uib.no/universitetsbiblioteket',
  },
  {
    label: 'Språksamlingane',
    href: 'https://www.uib.no/universitetsbiblioteket/spesialsamlingene/spraksamlingane',
  },
]

export default function Footer() {
  return (
    <footer className="mt-auto w-full text-center text-white">
      <div className="bg-neutral-900">
        <div className="mx-auto flex w-[89%] max-w-[74rem] flex-col items-center justify-center gap-10 py-12 lg:flex-row lg:gap-16">
          <a href="https://www.uib.no" className="flex flex-col items-center gap-4 no-underline md:flex-row md:gap-6">
            <UiBLogo />
            <span className="font-serif text-lg uppercase tracking-widest">Universitetet i Bergen</span>
          </a>
          <div className="flex flex-col gap-6 md:flex-row md:gap-10 md:text-left">
            {institutionLinks.map(({ label, href }) => (
              <a key={href} href={href} className="font-semibold">{label}</a>
            ))}
          </div>
        </div>
      </div>
      <div className="bg-neutral-950/90 p-6">
        <nav aria-label="Botnmeny" className="flex flex-col items-center justify-center gap-2 lg:flex-row lg:gap-6">
          {legalLinks.map(({ href, label }) => (
            <Link key={href} href={href} prefetch={false} className="w-full px-4 py-2 lg:w-auto">{label}</Link>
          ))}
        </nav>
      </div>
    </footer>
  )
}
