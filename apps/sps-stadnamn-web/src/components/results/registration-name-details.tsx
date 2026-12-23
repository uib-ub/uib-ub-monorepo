import type { RegistrationNames } from '@/lib/registration'

/** Second line of the title, as in the registration tool. */
export function RecordedForm({ names }: { names: RegistrationNames }) {
  const { lookupForm, recordedForm } = names
  if (!recordedForm || !lookupForm || recordedForm === lookupForm) return null
  return <div title="Oppskrivarform" className="text-lg text-neutral-700 [overflow-wrap:anywhere] xl:text-xl">
    <span className="sr-only">Oppskrivarform: </span>{recordedForm}
  </div>
}

export default function RegistrationNameDetails({ names, showRecordedForm }: { names: RegistrationNames, showRecordedForm?: boolean }) {
  const rows = [
    ['Oppskrivarform', showRecordedForm ? names.recordedForm : undefined],
    ['Uttale', names.pronunciations.join(' / ')],
    ['Preposisjon', names.preposition],
    ['Dativ', names.dative],
  ].filter(([, value]) => value)
  if (!rows.length) return null

  return <dl className="flex min-w-0 flex-wrap gap-x-4 gap-y-1 text-sm">
    {rows.map(([label, value]) => <div key={label} className="flex min-w-0 items-baseline gap-1.5">
      <dt className="shrink-0 font-semibold text-neutral-950">{label}:</dt>
      <dd className="min-w-0 whitespace-pre-wrap text-neutral-800 [overflow-wrap:anywhere]">{value}</dd>
    </div>)}
  </dl>
}
