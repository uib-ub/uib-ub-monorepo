import Link from 'next/link'
import { legalLinks } from '@/config/navigation'

export default function Footer() {
  return (
    <footer className="mt-auto w-full bg-neutral-950/90 p-6 text-center text-white">
      <nav aria-label="Botnmeny" className="flex flex-col items-center justify-center gap-2 lg:flex-row lg:gap-6">
        {legalLinks.map(({ href, label }) => (
          <Link key={href} href={href} className="w-full px-4 py-2 lg:w-auto">{label}</Link>
        ))}
      </nav>
    </footer>
  )
}
