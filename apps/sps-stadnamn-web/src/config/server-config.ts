export interface ContentSettingsItem {
  display: string;
  adm?: number; // Deepest level of adm
  cadastre?: boolean; // If the dataset contains standardized cadastral data
  sort?: any[]; // Custom sort array
  fields?: string[]; // Custom fields to include in the search
}

export interface TreeSettingsItem {
  subunit: string,
  subunitLabel?: string,
  sort: string[], // Sort cadastral units
  filter?: any,
  showNumber?: boolean,
  leaf: string,
  parentName: string,
  geoSort?: string
}

export const treeSettings: Record<string, TreeSettingsItem> = {
  m1838: {
    subunit: "misc.MNR",
    subunitLabel: "Matrikkelnummer",
    parentName: "misc.gardLabel",
    leaf: "misc.LNR",
    sort: ["cadastralIndex"],
    geoSort: "lnr.keyword"
  },
  m1886: {
    subunit: "cadastre__gnr",
    parentName: "misc.Gardsnamn",
    leaf: "cadastre__bnr",
    sort: ["cadastralIndex"],
    // Tree aggregation above farm-level should sort by municipality code.
    geoSort: "bnr.keyword"
  },
  mu1950: {
    subunit: "cadastre__gnr",
    parentName: "misc.Gardsnamn",
    leaf: "cadastre__bnr",
    sort: ["cadastralIndex"],
    showNumber: true,
    geoSort: "bnr.keyword"
  },
  m2010: {
    subunit: "cadastre__gnr",
    parentName: "misc.gardLabel",
    leaf: "cadastre__bnr",
    sort: ["cadastralIndex"],
    geoSort: "bnr.keyword"
  },
  /*
  rygh: {
    subunit: "rawData.Gnr",
    parentName: "label",
    leaf: "rawData.Bnr",
    sort: ["rawData.Gnr", "rawData.Bnr"],
    aggSort: "rawData.KNR.keyword",
    showNumber: true
  }
    */
}


export const contentSettings: Record<string, ContentSettingsItem> = {
  search: {
    display: 'map',
    adm: 3,
    sort: ["_score", "label.keyword"]
    //adm: 3,
    //sort: ["_score", "ranking", "adm1.keyword", "adm2.keyword"] //  "ranking" added in order to favor results with snid and multiple attestations
  },
  core_gnidu: {
    display: 'map',
    adm: 0,
    cadastre: false,
    sort: ["_score", "label.keyword"]
  },
  all: {
    display: 'map',
    adm: 3,
    cadastre: false,
    sort: ["_score"]
  },
  bsn: {
    display: 'map',
    adm: 2,
    cadastre: true
  },
  hord: {
    display: 'map',
    adm: 3,
    cadastre: true
  },
  leks: {
    display: 'map',
    adm: 2,
    sort: ["_score", "label.keyword"],
  },
  leks_g: {
    display: 'table',
    sort: ["_score", "label.keyword"],
  },
  m1838: {
    display: 'map',
    adm: 2,
    cadastre: false, // Old cadastral system and messy data
    sort: ["_score", "cadastralIndex"],
  },
  m1886: {
    display: 'map',
    adm: 2,
    cadastre: true,
  },
  m1904: {
    display: 'map',
    adm: 3,
    cadastre: true,
    sort: ["_score", "label.keyword"]
  },
  n50: {
    display: 'map',
    adm: 2,
    cadastre: false,
    sort: ["_score", "label.keyword"]
  },
  sf1972: {
    display: 'map',
    adm: 2,
    cadastre: false,
    sort: ["_score", "label.keyword"]
  },
  mu1950: {
    display: 'map',
    adm: 2,
    cadastre: true,
  },
  nbas: {
    display: 'map',
    adm: 2,
    cadastre: false // not cleaned yet
  },
  ostf: {
    display: 'map',
    adm: 2,
    cadastre: false
  },
  skul: {
    display: 'map',
    adm: 2,
    cadastre: false // not cleaned yet
  },
  sof: {
    display: 'map',
    adm: 2,
    cadastre: false
  },
  rygh_g: {
    display: 'table',
  },
  rygh: {
    display: 'map',
    adm: 2,
    cadastre: true
  },
  tot: {
    display: 'map',
    adm: 3,
    cadastre: true
  },
  ssr2016: {
    display: 'map',
    adm: 2,
    cadastre: false // not cleaned yet
  },
  ssr: {
    display: 'map',
    adm: 2,
    cadastre: false // not cleaned yet
  },
  nrk: {
    display: 'map',
    adm: 2,
    cadastre: false
  },
  gn2019: {
    display: 'map',
    adm: 2,
    cadastre: false,
    sort: ["_score", "label.keyword"]
  },
  geonames: {
    display: 'map',
    adm: 2,
    cadastre: false,
    sort: ["_score", "label.keyword"]
  },
  ft1900: {
    display: 'map',
    adm: 2,
    cadastre: false,
    sort: ["_score", "label.keyword"]
  },
  ft1910: {
    display: 'map',
    adm: 2,
    cadastre: false,
    sort: ["_score", "label.keyword"]
  },
  m2010: {
    display: 'map',
    adm: 2,
    cadastre: false,
    sort: ["_score", "label.keyword"]
  },
  frogn: {
    display: 'table',
    adm: 2,
    cadastre: false,
    sort: ["_score", "label.keyword"]
  },
  gjerd: {
    display: 'table',
    adm: 3,
    cadastre: false,
    sort: ["_score", "label.keyword"]
  },
  sorum: {
    display: 'table',
    adm: 2,
    cadastre: false,
    sort: ["_score", "label.keyword"]
  },
  kven: {
    display: 'map',
    adm: 2,
    cadastre: false,
    sort: ["_score", "label.keyword"]
  },
  reg: {
    display: 'map',
    adm: 2,
    cadastre: false,
    sort: ["_score", "label.keyword"]
  },
  herad: {
    display: 'map',
    adm: 2,
    cadastre: false,
    sort: ["_score", "label.keyword"]
  },
  seta: {
    display: 'map',
    adm: 2,
    cadastre: false,
    sort: ["_score", "label.keyword"]
  },
  etym: {
    display: 'table',
    adm: 3,
    cadastre: false,
    sort: ["_score", "label.keyword"]
  }


}


export const getSortArray = (dataset: string): (string | object)[] => {
  const datasetSettings = contentSettings[dataset];

  const sortArray: any[] = ["_score"]

  if (!datasetSettings) {
    return sortArray
  }

  // If overridden
  if (datasetSettings.sort?.length) {
    return datasetSettings.sort
  }


  if (datasetSettings.adm) {
    // Sort by all adm levels according to the dataset
    for (let i = 1; i <= datasetSettings.adm; i++) {
      sortArray.push(`adm${i}.keyword`)
    }
  }

  if (datasetSettings.cadastre) {
    sortArray.push("cadastralIndex")
  }

  return sortArray
}





