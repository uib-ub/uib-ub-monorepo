import 'server-only'
import { postQuery } from './post'

type Lookup = { uuid: string | string[], dataset?: string }

// Unscoped readers also see non-place aliases. Exclude retired SNOR generations
// and team metadata both in the query and when accepting the returned hits.
export async function fetchDocumentSearch({ uuid, dataset = '*' }: Lookup) {
    if (dataset === 'snor' || dataset === 'reg_t' ||
        (!/^[a-z0-9_]+$/.test(dataset) && dataset !== '*' && dataset !== 'iiif_*')) {
        return { error: 'INVALID_DATASET', status: 400 }
    }
    const query = {
        size: Array.isArray(uuid) ? uuid.length : 2,
        query: {
            bool: {
                should: [
                    Array.isArray(uuid) ? { terms: { uuid } } : { term: { uuid } },
                    Array.isArray(uuid) ? { terms: { redirects: uuid } } : { term: { redirects: uuid } }
                ],
                minimum_should_match: 1,
                must_not: [
                    { prefix: { _index: 'search-stadnamn-snor-' } },
                    { prefix: { _index: 'search-stadnamn-reg_t-' } },
                    // A wildcard reader must only resolve the currently published generation.
                    { bool: {
                        filter: { prefix: { _index: 'search-stadnamn-reg-' } },
                        must_not: { term: { _index: `search-stadnamn-${process.env.SN_ENV}-reg` } },
                    } },
                ]
            }
        }
    }

    const endpoint = process.env.STADNAMN_ES_ENDPOINT
    const fresh = dataset === '*' || dataset === 'reg' || dataset === 'all'
    const res = await fetch(`${endpoint}search-stadnamn-${process.env.SN_ENV}-${dataset}/_search`, {
        ...(fresh ? { cache: 'no-store' as const } : { cache: 'force-cache' as const, next: { tags: ['all'] } }),
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `ApiKey ${process.env.STADNAMN_ES_TOKEN}`,
        },
        body: JSON.stringify(query)
    })

    const data = await res.json()
    if (!res.ok || data.timed_out || data._shards?.failed || !Array.isArray(data.hits?.hits)) {
        return { error: data.error?.type?.toUpperCase() || 'SEARCH_FAILED', status: res.ok ? 502 : res.status }
    }

    const candidates = data.hits.hits.filter((hit: any) => {
        const code = hit._index?.split('-')[2]
        if (!code || !hit._source || code === 'snor' || code === 'reg_t') return false
        if (code !== 'reg') return true
        const { uuid: canonical, redirects } = hit._source
        if (typeof canonical !== 'string' || !canonical) return false
        const ids = Array.isArray(uuid) ? uuid : [uuid]
        return ids.includes(canonical) || (Array.isArray(redirects) && redirects.some(id => ids.includes(id)))
    })
    // Never guess between conflicting registrations. Other collections may
    // refer to an existing UUID via redirects, in which case prefer the UUID.
    let hits = candidates
    if (!Array.isArray(uuid) && candidates.length > 1) {
        const exact = candidates.filter((hit: any) => hit._source.uuid === uuid)
        hits = candidates.some((hit: any) => hit._index.split('-')[2] === 'reg') || exact.length !== 1 ? [] : exact
    }
    return { ...data, hits: { ...data.hits, total: { value: hits.length, relation: 'eq' }, hits } }
}

export async function fetchDoc(params: Lookup) {
    const data = await fetchDocumentSearch(params)
    if (data.error) return data
    return Array.isArray(params.uuid) ? data.hits.hits : data.hits.hits[0]
}

export async function fetchIIFSuppage(params: { suppageType: string, suppageId: string }) {
    const { suppageType, suppageId } = params

    // Determine the correct field to query based on suppageType
    let field;
    if (suppageType === 'canvas') {
        field = "images.canvasUuid";
    } else if (suppageType === 'annotation') {
        field = "images.annotationUuid";
    } else if (suppageType === 'annotationPage') {
        field = "images.annotationPageUuid";
    } else {
        throw new Error("Unknown suppageType: " + suppageType)
    }

    const query = {
        size: 1,
        fields: ['uuid'],
        _source: false,
        query: {
            term: { [`${field}`]: suppageId }
        }
    };

    // Query against the iiif* index pattern
    const [res, status] = await postQuery("iiif_*", query)
    if (status !== 200) {
        return { error: "Failed to fetch IIIF suppage", status }
    }
    return res.hits.hits[0]
}

export async function fetchIIFDocByIndex(params: { partOf: string, order: string }) {
    const { partOf, order } = params
    const query = {
        size: 1,
        fields: ['uuid'],
        _source: false,
        query: {
            bool: {
                must: [
                    { term: { partOf: partOf } },
                    { term: { order: parseInt(order) } }
                ]
            }
        }
    }
    const [res, status] = await postQuery("iiif_*", query)
    if (status !== 200) {
        return { error: "Failed to fetch IIIF document", status: status }
    }

    return res.hits.hits[0]
}

export async function fetchSOSI(params: { sosiCode: string }) {
    const { sosiCode } = params

    const query = {
        query: {
            term: {
                "sosiCode": sosiCode
            }
        }
    }

    const [res, status] = await postQuery('vocab_sosi', query)
    if (status !== 200) {
        return { error: "Failed to fetch sosi", status: status }
    }

    return res.hits.hits[0]  // Return the first match
}

export async function fetchVocab() {
    const query = {
        query: {
            match_all: {}
        },
        _source: true,
        size: 10000 // Adjust size as needed
    }

    const [res, status] = await postQuery('vocab_*', query)
    if (status !== 200) {
        return { error: "Failed to fetch vocab", status: status }
    }

    const coordinateVocab: Record<string, any> = {}
    const sosiVocab: Record<string, any> = {}
    res.hits.hits.forEach((hit: any) => {
        if (hit._source.sosiCode) {
            sosiVocab[hit._source.sosiCode] = hit._source
        }
        else {
            coordinateVocab[hit._source.uuid] = hit._source
        }
    })

    return { coordinateVocab, sosiVocab }
}

// Fetch children of a document in the same index (documents that have the uuid as the value in "within" field)
export async function fetchCadastralSubunits(dataset: string, uuid: string, fields: string[], sortFields: string[]) {
    const toEsField = (field: string) => field.replaceAll("__", ".")

    const esFields = (fields || []).map(toEsField)
    const esSortFields = (sortFields || []).map(toEsField)

    const query = {
        size: 1000,
        query: {
            term: {
                "within.keyword": uuid
            }
        },
        fields: esFields,
        sort: esSortFields.map((field: string) => {
            if (field.startsWith("cadastre.")) {
                return {
                    [field]: {
                        order: "asc",
                        nested: {
                            path: field.split('.')[0] // Assuming the field is in the format "cadastre.bnr"
                        }
                    }
                };
            } else {
                return { [field]: "asc" };
            }
        }),
        _source: false

    }
    const [res, status] = await postQuery(dataset, query)
    if (status != 200) {
        return { error: "Failed to fetch children", status: status }
    }
    return res

}

