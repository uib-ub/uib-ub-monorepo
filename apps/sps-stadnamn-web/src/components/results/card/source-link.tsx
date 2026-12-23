import { sourceUrl } from '@/lib/registration'

export default function SourceLink({ url, label, suffix }: { url: string, label?: string, suffix?: string }) {
  const source = sourceUrl(url)
  if (!source) return null
  return (
    <a className="external-link [overflow-wrap:anywhere]" href={source.href}>
      {label || source.hostname.replace(/^www\./, '')}{suffix}
    </a>
  )
}
