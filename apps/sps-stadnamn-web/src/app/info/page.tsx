import SubpageNav from '@/components/layout/subpage-nav'
import { infoPages } from './info-pages'

export const metadata = { title: 'Info' }

export default function InfoPage() {
  return (
    <div className="prose max-w-none">
      <h1>Om stadnamn.no</h1>

      <p>
        Stadnamn.no er Språksamlingane si nasjonale søketeneste for stadnamn.
        Universitetsbiblioteket i Bergen har utvikla tenesta.
      </p>

      <p>
        Språksamlingane omfattar både fysiske og digitale vitskaplege ressursar som vart overførte
        frå Universitetet i Oslo til Universitetet i Bergen i 2016. Dei inneheld materiale for
        norske ordbøker, dialektforsking, namnegransking og terminologi.
      </p>

      <p>
        Dei fleste av dei digitale og digitaliserte ressursane i Språksamlingane som gjeld stadnamn,
        er no tilgjengelege på stadnamn.no. Universitetsbiblioteket i Bergen har òg samla inn
        stadnamn frå andre kjelder. Vi ynskjer så langt det er mogleg å samle alle stadnamn i Noreg i eitt søk.
      </p>

      <p>
        Vi har òg utvikla eit nytt registreringsverktøy for stadnamn. Det er inspirert av verktøyet
        som Christian-Emil Smith Ore ved Universitetet i Oslo drifta fram til sommaren 2026.
        Med dette overtok vi òg det tekniske ansvaret for innsamlingsarbeidet gjennom
        tilskottsordninga til Språkrådet for innsamling av stadnamn.
      </p>

      <p>
        Søketenesta har resultatvising og kartvising for alle kartfesta namn. I fleire datasett
        har vi henta inn koordinatar for namn som ikkje var kartfesta. Koordinatane kjem frå
        Sentralt stadnamnregister eller den digitale matrikkelen til Statens kartverk.
      </p>

      <p>
        Sidan det ikkje alltid er mogleg å kartfeste stader heilt presist, viser vi kor presis
        kartfestinga er. Dei mest presise lokaliseringane er merkte som lokalitetspunkt,
        adressepunkt eller bygningspunkt, medan dei minst presise er merkte som
        hovudteigssentroide eller gardsnummersentroide.
      </p>

      <p>
        Vi legg til nye datasett med jamne mellomrom etter kvart som dei vert ferdige.
      </p>

      <h2>Les meir</h2>
      <ul>
        <li>
          <a href="https://www.uib.no/universitetsbiblioteket/spesialsamlingene/spraksamlingane">
            Språksamlingane ved Universitetet i Bergen
          </a>
        </li>
        <li>
          <a href="https://sprakradet.no/stedsnavn-og-navn-pa-statsorgan/tilskottsordning-for-innsamling-av-stadnamn/">
            Tilskottsordninga til Språkrådet for innsamling av stadnamn
          </a>
        </li>
      </ul>

      <SubpageNav items={infoPages} />
    </div>
  )
}
