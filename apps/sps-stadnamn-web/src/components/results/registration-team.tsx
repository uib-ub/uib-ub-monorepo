import { sprakradetLogo } from '@/config/dataset-images.mjs'
import { datasetTitles } from '@/config/metadata-config'
import { textValues } from '@/lib/registration'
import Image from 'next/image'
import Link from 'next/link'

type TeamProps = {
  teamName?: unknown
  sprakradetSupportYears?: unknown
  /** Links the name to the team's info page. Leave out inside other links. */
  teamId?: string
  className?: string
  titleClassName?: string
}

export default function RegistrationTeam({
  teamName, sprakradetSupportYears, teamId, className = 'flex text-sm', titleClassName = 'font-semibold',
}: TeamProps) {
  const name = textValues(teamName)[0]
  const supported = Array.isArray(sprakradetSupportYears) && sprakradetSupportYears.some(Number.isInteger)

  return <span className={`min-w-0 items-center justify-between gap-x-3 text-neutral-800 ${className}`}>
    <span className={`min-w-0 [overflow-wrap:anywhere] ${titleClassName}`}>
      {teamId && name
        ? <Link href={`/info/datasets/reg/innsamlingslag/${encodeURIComponent(teamId)}`} className="no-underline hover:underline">{name}</Link>
        : name || datasetTitles.reg}
    </span>
    {/* The capitals fill three quarters of the image, so 0.88em matches the capitals in the name. */}
    {supported && <Image src={sprakradetLogo} alt="Tilskot frå Språkrådet" width={78} height={14} className="h-[0.88em] w-auto shrink-0" />}
  </span>
}
