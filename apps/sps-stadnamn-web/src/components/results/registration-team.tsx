import { datasetTitles } from '@/config/metadata-config'
import { textValues } from '@/lib/registration'
import Link from 'next/link'

type TeamProps = {
  teamName?: unknown
  sprakradetSupportYears?: unknown
  teamId?: string
}

export default function RegistrationTeam({ teamName, sprakradetSupportYears, teamId }: TeamProps) {
  const name = textValues(teamName)[0]
  const years = Array.isArray(sprakradetSupportYears) ? sprakradetSupportYears.filter(Number.isInteger) : []

  return <span className="inline-flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-sm text-neutral-800">
    <span className="min-w-0 font-semibold [overflow-wrap:anywhere]">
      {teamId && name
        ? <Link href={`/search?dataset=reg&sourceView=on&teamId=${encodeURIComponent(teamId)}`}>{name}</Link>
        : name || datasetTitles.reg}
    </span>
    {years.length > 0 && <span className="rounded-md bg-primary-100 px-2 py-0.5 text-xs font-medium text-primary-900">
      Støtte frå Språkrådet{teamId && ` · ${years.join(', ')}`}
    </span>}
  </span>
}
