import { registrationTeam } from '@/app/api/_utils/post'
import Breadcrumbs from '@/components/layout/breadcrumbs'
import { datasetTitles } from '@/config/metadata-config'
import { registrationTeamSearch } from '@/lib/registration'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { cache } from 'react'
import { PiMagnifyingGlass } from 'react-icons/pi'

type Props = { params: Promise<{ teamId: string }> }

const getTeam = cache(registrationTeam)

export async function generateMetadata({ params }: Props) {
  const team = await getTeam((await params).teamId)
  return { title: team?.teamName }
}

export default async function TeamPage({ params }: Props) {
  const team = await getTeam((await params).teamId)
  if (!team) notFound()
  const years = team.sprakradetSupportYears ?? []

  return <div className="page-info">
    <Breadcrumbs parentUrl="/info/datasets/reg" parentName={['Informasjon', 'Datasett', datasetTitles.reg]} currentName={team.teamName} />
    <h1 className="mb-3 mt-6 [overflow-wrap:anywhere]">{team.teamName}</h1>
    <dl className="mb-6 flex flex-wrap gap-x-8 gap-y-4 text-neutral-900">
      <div>
        <dt className="font-semibold">Oppslag</dt>
        <dd>{team.postCount.toLocaleString('nb-NO')}</dd>
      </div>
      {team.lastEditedAt && <div>
        <dt className="font-semibold">Sist redigert</dt>
        <dd>{new Date(team.lastEditedAt).toLocaleDateString('no', { timeZone: 'UTC' })}</dd>
      </div>}
      {years.length > 0 && <div>
        <dt className="font-semibold">Tilskot frå Språkrådet</dt>
        <dd>{years.join(', ')}</dd>
      </div>}
    </dl>
    <Link href={registrationTeamSearch(team.teamId)}
      className="btn min-h-12 gap-2 bg-primary-700 px-5 py-3 text-base font-semibold hover:bg-primary-800">
      <PiMagnifyingGlass aria-hidden="true" className="text-xl" />Vis i søket
    </Link>
  </div>
}
