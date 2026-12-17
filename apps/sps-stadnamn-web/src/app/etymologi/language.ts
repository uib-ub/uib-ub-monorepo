import type { Field } from './query'

// Inger used these three-letter language codes. Only interface strings are translated.
export const languages = {
  NOR: { name: 'Bokmål', tag: 'nb' },
  NNO: { name: 'Nynorsk', tag: 'nn' },
  ENG: { name: 'English', tag: 'en' },
  SWE: { name: 'Svenska', tag: 'sv' },
} as const
export type Language = keyof typeof languages

export function language(value: string): Language {
  const code = value.toUpperCase()
  return Object.hasOwn(languages, code) ? code as Language : 'NOR'
}

// The original form used the same archival field names in both Norwegian modes.
const norwegian = {
  namn: 'Oppslag', forfattar: 'Forfattar', tittel: 'Tittel', stadfesting: 'Stadnamn',
  alternativ: 'Alternativt namn', omrade: 'Områdenamn', verk: 'Forfattar/tittel',
  work: 'Verk', biblId: 'Id', setelId: 'Id', arkiv: 'Arkiv', kategori: 'Kategori',
  sprak: 'Språk', aar: 'År', side: 'Side', etymologi: 'Etymologi',
  tree: 'Søkeoppsett', fullTree: 'Fullt søketre', defaultTree: '[Standardoppsett, Etymologiregisteret]',
  sources: 'Litteratur', person: 'Person', locality: 'Lokalitetstype', old: 'Gammel form',
  reference: 'Referanse', place: 'Stad', other: 'Andre namn',
  dato: 'Dato', signatur: 'Signatur', kjeldePersonId: 'Person_Id', etternamn: 'Etternamn',
  fornamn: 'Førenamn', fritekst: 'Fritekst', historie: 'Historie', kode: 'Kode', nemning: 'Nemning',
  litteraturtekst: 'Litteraturtekst', tekst: 'Tekst',
  resultName: 'Namn', localization: 'Stadfesting',
  register: 'Etymologiregisteret', literature: 'Litteraturliste', search: 'Søk',
  form: 'Søkeskjema', settings: 'Innstillinger', layout: 'Resultatoppsett',
  standard: '[Standard]', same: 'Som søkeoppsett', size: 'Antall rader pr resultatside',
  prev: 'Forrige', next: 'Neste', first: 'Første', results: 'Søkeresultat',
  sort: 'Sorter etter', from: 'Viser resultat', to: 'til', of: 'av',
  unavailable: 'Registeret er ikke tilgjengelig.', invalid: 'Ugyldig søk.',
  missing: 'Fant ikke oppslaget.', language: 'Språkvalg',
}
const strings: Record<Language, typeof norwegian> = {
  NOR: norwegian,
  NNO: {
    ...norwegian, tree: 'Søkjeoppsett', fullTree: 'Fullt søkjetre', form: 'Søkjeskjema', settings: 'Innstillingar', same: 'Som søkjeoppsett',
    size: 'Rader per resultatside', results: 'Søkjeresultat', prev: 'Førre', of: 'av', from: 'Viser resultat',
    unavailable: 'Registeret er ikkje tilgjengeleg.', missing: 'Fann ikkje oppslaget.', language: 'Språkval',
  },
  ENG: {
    namn: 'Headword', forfattar: 'Author', tittel: 'Title', stadfesting: 'Place name',
    alternativ: 'Alternative name', omrade: 'Area name', verk: 'Author/title',
    work: 'Work', biblId: 'ID', setelId: 'ID', arkiv: 'Archive', kategori: 'Category',
    sprak: 'Language', aar: 'Year', side: 'Page', etymologi: 'Etymology',
    tree: 'Search settings', fullTree: 'Full search tree', defaultTree: '[Default, Etymology register]',
    sources: 'Literature', person: 'Person', locality: 'Locality type', old: 'Old form',
    reference: 'Reference', place: 'Place', other: 'Other names',
    dato: 'Date', signatur: 'Signature', kjeldePersonId: 'Person ID', etternamn: 'Surname',
    fornamn: 'First name', fritekst: 'Free text', historie: 'History', kode: 'Code', nemning: 'Designation',
    litteraturtekst: 'Literature text', tekst: 'Text',
    resultName: 'Name', localization: 'Location',
    register: 'Etymology register', literature: 'Bibliography', search: 'Search',
    form: 'Search form', settings: 'Settings', layout: 'Result settings',
    standard: '[Standard]', same: 'Same as search form', size: 'Rows per page',
    prev: 'Previous', next: 'Next', first: 'First', results: 'Search results',
    sort: 'Sort by', from: 'Showing results', to: 'to', of: 'of',
    unavailable: 'Register unavailable.', invalid: 'Invalid search.',
    missing: 'Entry not found.', language: 'Display language',
  },
  SWE: {
    namn: 'Uppslagsord', forfattar: 'Författare', tittel: 'Titel', stadfesting: 'Ortnamn',
    alternativ: 'Alternativt namn', omrade: 'Områdesnamn', verk: 'Författare/titel',
    work: 'Verk', biblId: 'Id', setelId: 'Id', arkiv: 'Arkiv', kategori: 'Kategori',
    sprak: 'Språk', aar: 'År', side: 'Sida', etymologi: 'Etymologi',
    tree: 'Sökinställningar', fullTree: 'Fullständigt sökträd', defaultTree: '[Standard, Etymologiregistret]',
    sources: 'Litteratur', person: 'Person', locality: 'Lokalitetstyp', old: 'Äldre form',
    reference: 'Referens', place: 'Plats', other: 'Andra namn',
    dato: 'Datum', signatur: 'Signatur', kjeldePersonId: 'Person-id', etternamn: 'Efternamn',
    fornamn: 'Förnamn', fritekst: 'Fritext', historie: 'Historia', kode: 'Kod', nemning: 'Benämning',
    litteraturtekst: 'Litteraturtext', tekst: 'Text',
    resultName: 'Namn', localization: 'Lokalisering',
    register: 'Etymologiregistret', literature: 'Litteraturlista', search: 'Sök',
    form: 'Sökformulär', settings: 'Inställningar', layout: 'Resultatvisning',
    standard: '[Standard]', same: 'Som sökformuläret', size: 'Rader per sida',
    prev: 'Föregående', next: 'Nästa', first: 'Första', results: 'Sökresultat',
    sort: 'Sortera efter', from: 'Visar resultat', to: 'till', of: 'av',
    unavailable: 'Registret är inte tillgängligt.', invalid: 'Ogiltig sökning.',
    missing: 'Hittade inte uppslaget.', language: 'Visningsspråk',
  },
}

export function display(code: Language) {
  return strings[code]
}

// The legacy form repeats labels on separate branches. The underlying keys stay distinct.
export function fieldLabel(t: typeof norwegian, field: Field, treeOrResult: boolean) {
  switch (field) {
    case 'namn':
    case 'alternativ': return treeOrResult ? t.resultName : t[field]
    case 'referanse':
    case 'gammaltNamn': return t.resultName
    case 'stadfesting': return treeOrResult ? t.localization : t.stadfesting
    case 'personId':
    case 'kjeldeSignatur': return t.signatur
    case 'kjeldeEtternamn': return t.etternamn
    case 'kjeldeFornamn': return t.fornamn
    case 'kjeldeDato': return t.dato
    case 'annaSprak': return t.sprak
    case 'gammaltAar': return t.aar
    default: return t[field]
  }
}
