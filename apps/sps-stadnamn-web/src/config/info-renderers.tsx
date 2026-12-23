import { registrationText, sourceLinks, textValues } from '@/lib/registration'
import SourceLink from '@/components/results/card/source-link';
import InfoPopover from '@/components/ui/info-popover';
import LegacyChildren from '@/components/results/doc/legacy-children';
import parse from 'html-react-parser';
import Link from 'next/link';
import { ReactElement } from 'react';
import { PiInfoFill, PiWarningFill } from 'react-icons/pi';

const getUniqueAltLabels = (source: any, prefLabel: string, altLabelKeys: string[]) => {
  const altLabels = altLabelKeys.map((key) => source[key]).filter((label: string) => label !== prefLabel && label);
  return [...new Set(altLabels)].join(', ')
}



export const infoPageRenderers: Record<string, null | ((source: any) => ReactElement | null)> = {
  reg: (source) => {
    const raw = source.rawData ?? {}
    const text = registrationText(raw.locationTypeFreetext, source.content?.note, source.content?.text)
    const names = textValues(source.altLabels).filter(name => name !== source.label).join(', ')
    const links = sourceLinks([source.links, raw.url])
    const kinds: Record<string, string> = {
      oral: 'Munnleg kjelde', collected: 'Innsamling', publication: 'Publikasjon',
      self: 'Eigen kunnskap', archive: 'Arkiv',
    }
    const informants = (Array.isArray(raw.informants) ? raw.informants : []).flatMap(
      (person: { name?: string, birthYear?: number }) => textValues(person?.name).map(name =>
        Number.isInteger(person.birthYear) ? `${name} (f. ${person.birthYear})` : name)
    )
    const details = [
      ['Uttale', raw.pronunciations ?? source.phonetic],
      ['Preposisjon', raw.preposition],
      ['Dativ', raw.dative],
      ['År', Number.isInteger(source.year) ? String(source.year) : undefined],
      ['Kjeldetype', kinds[raw.sourceKind] ?? raw.sourceKind],
      ['Kjelde', raw.literatureReference],
      ['Registrert av', raw.creatorName],
      ['Innsamlarar', raw.collectors],
      ['Tittel', raw.collectorTitle],
      ['Tilleggsopplysningar', raw.collectorAdditionalInfo],
      ['Informantar', informants],
    ].map(([label, value]) => [label, textValues(value).join(', ')]).filter(([, value]) => value)
    if (!text && !details.length && !names && !links.length) return null
    return <div className="min-w-0 space-y-3 [overflow-wrap:anywhere]">
      {names && <div><strong>Andre namn</strong><div>{names}</div></div>}
      {text && <p className="whitespace-pre-wrap">{text}</p>}
      {details.length > 0 && <dl className="flex flex-wrap gap-x-8 gap-y-3">
        {details.map(([label, value]) => <div key={label} className="min-w-0">
          <dt className="font-semibold">{label}</dt>
          <dd className="whitespace-pre-wrap">{value}</dd>
        </div>)}
      </dl>}
      {links.length > 0 && <div className="flex flex-wrap gap-x-4 gap-y-1">
        {links.map(link => <SourceLink key={link} url={link} />)}
      </div>}
    </div>
  },
  search: null,
  sof: null,
  rygh: (source: any) => {

    return <>
      {source.content?.html && <div className="inline-flex flex-col inner-slate">
        <div className='border-b border-neutral-200 p-4 flex gap-2'>Bind {source.misc.Bind}, s. {source.misc.Side}{source.links?.map((link: any) => <div key={link}><SourceLink url={link} /></div>)}
          {false && source.content.html.includes("font-phonetic") && <span className='text-sm'><PiWarningFill className='inline mr-1 text-primary-700' aria-hidden="true" />Transkriberinga kan innehalde feil teikn, særleg i lydskrift</span>}</div>
        <div className='space-y-2 inline p-4'>{parse(source.content.html)}</div>

      </div>
      }

    </>
  },
  leks_etymology: (html: string) => { // Replace when the new encyclopedia is ready
    return <>{parse(html.replace("/view/leks/doc/", "/uuid/"))}</>
  },
  leks: (source: any) => {
    /*
    <InfoBox dataset={'leks'} items={[
      {title: 'Oppslagsform', value: source.label},
      {title: 'Lokalitetstype', value: source.rawData.Lokalitetstype},
      {title: 'Kommune', value: source.rawData.Kommune},
      {title: 'Kommunenummer', value: source.rawData.Kommunenr},
      {title: 'Fylke', value: source.rawData.Fylke},
      {title: 'Førsteledd', value: source.rawData.Førsteledd},
      {title: 'Sisteledd', value: source.rawData.Sisteledd},
      {title: 'StedsnavnID', 
        items: [{value: source.rawData.SNID, href: `/view/leks?rawData.snid=${encodeURIComponent(source.rawData.SNID)}`}]},
      {title: 'GNIDu', 
        items: [{value: source.rawData.GNIDu, href: `/view/leks?rawData.gnidu=${encodeURIComponent(source.rawData.GNIDu)}`}]},
      {title: 'N50 Kartid', value: source.rawData.N50_kartid}
    ]}/>

    */
    return <>
      {source.content?.html && <div className="inline-flex flex-col gap-4 inner-slate">
        <div className='border-b border-neutral-200 p-4'><Link href="https://urn.nb.no/URN:NBN:no-nb_digibok_2008121704022" className='whitespace-nowrap inline'>norskstadnamnleksikon.no</Link></div>
        <div className='space-y-2 inline px-4 pb-4'>{parse(source.content.html.replace("/view/leks/doc/", "/uuid/"))}</div>

      </div>
      }
    </>
  },
  leks_g: (source: any) => {
    return <>
      {source["note"] && <span className='flex items-center gap-1'><PiInfoFill className='inline mr-1 text-neutral-700' aria-hidden="true" />{source["note"]}</span>}
      {source.content?.html && <div className='space-y-2'>{parse(source.content?.html)}</div>}
    </>
  },
  rygh_g: (source: any) => {
    return <>

      {source.content?.html && <div className='space-y-2'>{parse(source.content?.html)}</div>}
    </>
  },

  bsn: (source: any) => {
    return <>
      <div className='space-y-2'>
        {source.rawData?.original?.stnavn?.komm ?
          <div><strong className="text-neutral-900">Merknad: </strong>{source.rawData.stnavn?.komm}</div>
          : source.rawData?.supplemented?.merknad && <div><strong className="text-neutral-900">Merknad: </strong>{source.rawData?.supplemented?.merknad}</div>
        }
      </div>
    </>
  },
  hord: (source: any) => {
    const altLabels = getUniqueAltLabels(source.rawData, source.label, ['namn', 'oppslagsForm', 'normertForm', 'uttale'])
    /*
    <InfoBox dataset={'hord'} items={[
      {title: 'Kommune', value: source.rawData.kommuneNamn}, 
      {title: 'Kommunenummer', value: source.rawData.kommuneNr}, 
      {title: "StedsnavnID", value: source.snid, href: `/view/hord?rawData.stadnamnID=${encodeURIComponent(source.snid)}`},
      {
        title: 'Gardsnummer', 
        items: [...new Set(source.cadastre?.map((item: any) => item.gnr.toString()) as string[])].map((gnr: string) => ({
          value: gnr, 
          href: `/view/hord?rawData.kommuneNr=${encodeURIComponent(source.rawData.kommuneNr)}&cadastre__gnr=${encodeURIComponent(gnr)}`
        })),
      },
      {
        title: 'Bruksnummer', 
        items: source.cadastre?.map((item: any) => ({
          value: item.bnr?.toString(), 
          href: `/view/hord?rawData.kommuneNr=${encodeURIComponent(source.rawData.kommuneNr)}&cadastre__gnr=${encodeURIComponent(item.gnr)}&cadastre__bnr=${encodeURIComponent(item.bnr)}`
        })),
      },
      
      {title: 'Oppskrivar', value: source.rawData.oppskrivar},
      {title: 'Oppskrivingstid', value: source.rawData.oppskrivingsTid},
    ]}/>
    */
    return <>
      <div className='space-y-2'>
        {altLabels && <div><strong className="text-neutral-900">Andre namneformer</strong><InfoPopover>Felta for fonemisk skrift (uttale) og namneformer var samanblanda i den opphavlege databasen. Vi har derfor slått dei saman under fellesnemninga «andre namneformer».</InfoPopover> {altLabels}</div>}
        {source.rawData.merknader && <div><strong className="text-neutral-900">Merknader: </strong>{source.rawData.merknader}</div>}

      </div>
      {source.audio && <audio  aria-label={"Lydopptak: " + source.audio.file} controls src={`https://iiif.spraksamlingane.no/iiif/audio/hord/${source.audio.file}`}></audio>}
    </>
  },
  nbas: null,
  nbas_reykjavik: (source: any) => {
    return <>
      <p lang="en">Legacy data from the Nordic Spatial Humanities project, and a preliminary transformation of the <Link href="/search?dataset=nbas">National Place Name Database</Link>.</p>
    </>
  },
  m1838: (source: any) => {
    return <>
      {source.misc?.merknad && <><strong className="text-neutral-900">Merknad: </strong>{source.misc?.merknad}</>}
      <div className="flex flex-wrap mt-3 gap-2">
        <Link href={source.link} className='rectangular-external-link'>Skanna</Link>
        <Link href={source.misc.Lenke_til_digital_matrikkel} className='rectangular-external-link'>Transkribert</Link>
      </div>

    </>

  },
  mu1950: (source: any) => <></>,
  m1886: (source: any) => {
    return <>
      {source.misc?.merknader && <><strong className="text-neutral-900">Merknad: </strong>{source.misc?.merknader}</>}

      {source.misc?.lenke_til_digital_matrikkel && <div className="flex flex-wrap mt-3 gap-4">
        <Link href={source.misc.lenke_til_digital_matrikkel} className='rectangular-external-link'>Digital matrikkel</Link>
      </div>}


    </>
  },
  ostf: (source: any) => {
    /*
    <InfoBox dataset={'ostf'} 
                items={[
        {title: 'Oppslagsform', value: source.rawData['Oppslagsform/skriftform']},
        {title: 'Kommune', value: source.rawData["Herred for lokalitet"]},
        {title: 'Fylke', value: source.rawData.Fylke},
        {title: 'Matrikkelnummer', value: source.rawData.GNID},
        {title: 'Bind', value: source.rawData.Bind},
        {title: 'Sidetall', value: source.rawData["Sidetall/henvisning"]},
        {title: 'Koordinatar', value: [source.rawData.X, source.rawData.Y].filter(Boolean).join(", ")},
        {title: 'Presisjon', value: source.rawData.Koordinattype},
        {title: 'StedsnavnID', value: source.rawData.SNID},
        {title: 'Unikt matrikkelnummer', items: source.gnidu?.map((gnidu: string) => ({value: gnidu, href: `/view/ostf?gnidu=${encodeURIComponent(gnidu)}`}))},
      ]}/>
    */
    return <>
      {source.links?.length &&
        <div>
          <h3>Lenker</h3>
          <ul className='!mt-0 !list-none !pl-0 !pt-0'>
            {source.links.map((link: any, index: number) => (
              <li key={index}><Link href={link} className=''>{link}</Link></li>
            ))}

          </ul>
        </div>
      }
    </>
  },
  tot: (source: any) => {
    return <>
      {source.misc?.merknader && <><strong className="text-neutral-900">Merknad: </strong>{source.misc?.Kommentar}</>}
    </>
  },
  ssr2016: null,
  ssr: (source: any) => {
    return <><div><PiWarningFill className="inline-block mr-1 text-neutral-700 text-lg" aria-hidden="true" />Sjå normeringsstatus på kartverket.no</div>
      {source.ssr && <div className="flex flex-wrap gap-2"><Link className="rectangular-external-link" href={`https://stadnamn.kartverket.no/fakta/${source.ssr}`}>kartverket.no</Link>
        <Link className="rectangular-external-link" href={`http://wfs.geonorge.no/skwms1/wfs.stedsnavn50?service=WFS&version=2.0.0&request=GetFeature&STOREDQUERY_ID=urn:ogc:def:storedQuery:OGC-WFS::Stedsnummer&stedsnummer=${source.ssr}`}>Rådata (WFS)</Link>
      </div>}


    </>
  },
  nrk: (source: any) => {
    return <>
      {(source.rawData.Uttale2 || source.rawData.Uttale1) &&
        <div>
          <h3 className='!m-0 !p-0'>Uttale</h3>
          {source.rawData.Uttale2 && <div>{parse(source.rawData.Uttale2)}</div>}
          {source.rawData.Uttale1 && <div>{parse(source.rawData.Uttale1)}</div>}
          {source.rawData.UttaleNy && <div>{parse(source.rawData.UttaleNy)} (Ny uttale)</div>}
          {source.rawData.Uttalemerknad && <div><strong>Uttalemerknad:</strong> {parse(source.rawData.Uttalemerknad)}</div>}
        </div>
      }



    </>
  },
  ft1900: null,
  ft1910: null,
  m2010: (source: any) => {
    return <>
      <div className='space-y-2'>
        <strong>Opphavleg:</strong><InfoPopover>Oppslagsorda i GAB-registeret hadde berre store bokstavar, og fleire av dei inneheldt romartal. Det kan førekoma feil i tilpassingane Språksamlingane har gjort for å vise dei utan romartal og med både store og små bokstavar.</InfoPopover>&nbsp;&nbsp;
        {source.sosi == 'gard' ? source.misc.Gardsnamn : source.misc.Bruksnamn}
      </div>
    </>
  },
  frogn: (source: any) => {
    return <>
      {source.rawData.KOMMENTAR && <><strong className="text-neutral-900">Kommentar: </strong>{source.rawData.KOMMENTAR}</>}
    </>
  },
  gjerd: (source: any) => {
    return <>
      {source.rawData.KOMMENTAR && <><strong className="text-neutral-900">Kommentar: </strong>{source.rawData.KOMMENTAR}</>}
    </>
  },
  sorum: (source: any) => {
    return <>
      {source.rawData.KOMMENTAR && <><strong className="text-neutral-900">Kommentar: </strong>{source.rawData.KOMMENTAR}</>}
    </>
  },
  legacy_search: (source: any) => {
    return <>
      <LegacyChildren source={source} />
    </>
  },
  etym: (source: { misc?: { setelId?: number } }) => {
    const id = source.misc?.setelId
    return <>{id && <Link href={`/etymologi/${id}`} prefetch={false} className="decoration-primary-800">Oppslag i Etymologiregisteret</Link>}</>
  }

}