type SkipLinkProps = { href?: `#${string}`, label?: string }

export default function SkipLink({ href = '#main', label = 'Gå til hovudinnhald' }: SkipLinkProps) {
  return (
    <a href={href} className="sr-only bg-primary-700 text-white no-underline focus:not-sr-only focus:fixed focus:left-2 focus:top-1 focus:z-[11000] focus:px-6 focus:py-3">
      {label}
    </a>
  )
}
