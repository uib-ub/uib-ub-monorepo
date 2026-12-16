import Link from 'next/link'
import { href } from './query'
import { display, Language } from './language'

type Name = { namn?: string, sprak?: string, aar?: string, former?: { namn?: string, aar?: string, verk?: string, tekst?: string }[] }
type Place = { stadfesting?: string, omrade: string[], alternativ: Name[] }
type Source = {
  biblId?: number, forfattar?: string, tittel?: string, side?: string, etymologi?: boolean,
  kontekst?: string, kommentar?: string, signatur?: string
}
export type Slip = {
  setelId: number, arkiv?: string, kategori?: string,
  detaljar: {
    oppslag?: Name[], stader?: Place[], kjelder?: Source[], signatur?: string,
    lokalitetar?: { type?: string, kode?: string, tekst?: string, historie?: string }[], referansar?: string[]
  }
}

export default function SlipContents({ slip, lang }: { slip: Slip, lang: Language }) {
  const t = display(lang)
  const d = slip.detaljar
  return <>
    <p className="text-right text-sm italic text-neutral-800">{[slip.arkiv, slip.kategori].filter(Boolean).join('/')}</p>
    {d.lokalitetar?.map((l, i) => <p key={i} className="mt-2">
      {l.type || l.tekst} {l.kode && <i>({l.kode})</i>}{l.historie && <b> /{l.historie}</b>}
    </p>)}
    {d.stader?.map((place, i) => <div key={i} className="mt-3">
      <p className="font-semibold">{[place.stadfesting, ...place.omrade.slice().reverse()].filter(Boolean).join(', ')}</p>
      {place.alternativ.map((a, j) => <p key={j}>{[a.namn, a.sprak].filter(Boolean).join(', ')}</p>)}
    </div>)}
    {!!d.kjelder?.length && <ul className="mt-5 divide-y divide-neutral-200 border-t border-neutral-300">
      {d.kjelder.map((k, i) => <li className="py-4" key={i}>
        {k.forfattar && <p className="font-semibold">{k.forfattar}</p>}
        {k.biblId ? <Link href={href({}, { lang, vis: 'litteratur', biblId: k.biblId })} prefetch={false} className="italic">
          {k.tittel || k.biblId}
        </Link> : <em>{k.tittel}</em>}
        {k.etymologi && <p className="font-semibold text-primary-800">{t.etymologi}</p>}
        {k.side && <p>{k.side}</p>}
        {k.kontekst && <blockquote className="my-2 border-l-2 border-neutral-400 pl-3 italic">&quot;{k.kontekst}&quot;</blockquote>}
        {k.kommentar && <p>[{k.kommentar}]</p>}
        {k.signatur && <p className="text-right text-sm italic text-neutral-800">{k.signatur}</p>}
      </li>)}
    </ul>}
    {d.oppslag?.map((name, i) => <div key={i} className="mt-3">
      <h3 className="font-serif text-2xl">{name.namn}</h3>
      <p className="italic">{[name.sprak, name.aar].filter(Boolean).join(', ')}</p>
      {name.former?.map((old, j) => <p key={j}>{[old.namn, old.aar, old.verk, old.tekst].filter(Boolean).join(' ')}</p>)}
    </div>)}
    {d.referansar?.map((r, i) => <p key={i} className="text-right font-semibold"><Link href={href({}, { lang, namn: r })}>{r}</Link></p>)}
    {d.signatur && <p className="text-right text-sm italic text-neutral-800">{d.signatur}</p>}
  </>
}
