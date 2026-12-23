import { useQuery } from '@tanstack/react-query'

export function registrationFacetLabel(field: string, value: string, teams: Record<string, string>) {
  if (field === 'teamId' && Object.hasOwn(teams, value)) return teams[value]
  if (field === 'sprakradetSupportYears' && value === '_true') return 'Lag med støtte frå Språkrådet'
  if (field === 'sprakradetSupportYears' && value === '_false') return 'Utan registrert støtteår'
}

export function useRegistrationTeams(enabled: boolean) {
  const { data } = useQuery<Record<string, string>>({
    queryKey: ['registrationTeams'],
    enabled,
    queryFn: async () => {
      const response = await fetch('/api/reg-teams')
      if (!response.ok) throw new Error('Kunne ikkje hente innsamlingslaga')
      return response.json()
    },
  })
  return data ?? {}
}
