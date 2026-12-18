import { mediaArchiveLabel } from '@/config/navigation'
import { cookies } from 'next/headers'
import { display, languages } from '../etymologi/language'
import { param, type Params } from './catalogue'

const nn = {
  title: 'Innsamlingskart', arkiv: 'Arkivnamn', kartnamn: 'Kartnamn', karttype: 'Karttype',
  fylke: 'Fylke', herad: 'Herad', kommentar: 'Kommentar', id: 'Kart-ID',
  reset: 'Nullstill', full: 'Full storleik', archive: mediaArchiveLabel, empty: 'Ingen treff.',
  pattern: 'Bruk % for fleire teikn og _ for eitt teikn.',
}
const labels = {
  NNO: nn,
  NOR: { ...nn, archive: 'Bilde- og lydarkiv', arkiv: 'Arkivnavn', kartnamn: 'Kartnavn', full: 'Full størrelse', pattern: 'Bruk % for flere tegn og _ for ett tegn.' },
  ENG: {
    title: 'Fieldwork maps', arkiv: 'Archive name', kartnamn: 'Map name', karttype: 'Map type',
    fylke: 'County', herad: 'Municipality', kommentar: 'Comment', id: 'Map ID',
    reset: 'Reset', full: 'Full size', archive: 'Image and audio archive', empty: 'No matches.',
    pattern: 'Use % for multiple characters and _ for one character.',
  },
}

export function mapLanguage(requested: string, saved?: string) {
  const code = requested.toUpperCase()
  if (code === 'NNO' || code === 'NOR' || code === 'ENG') return code
  return saved === 'NOR' || saved === 'ENG' ? saved : 'NNO'
}

export async function labelsFor(params: Params) {
  const lang = mapLanguage(param(params, 'lang'), (await cookies()).get('innsamlingskart-lang')?.value)
  return { ...display(lang), ...labels[lang], lang, tag: languages[lang].tag } as const
}
export type Labels = Awaited<ReturnType<typeof labelsFor>>
