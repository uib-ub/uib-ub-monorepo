
export async function postQuery(perspective: string, query: any, search_type?: string, cacheTags: string[] | null = ['all']): Promise<any[]> {

    // A perspective can come directly from the request. Only internal IIIF
    // and vocabulary queries use patterns. Team metadata has its own query.
    if (perspective === 'snor' || perspective === 'reg_t' ||
        (!/^[a-z0-9_]+$/.test(perspective) && !['iiif_*', 'vocab_*'].includes(perspective))) {
        return [{ error: 'INVALID_DATASET' }, 400]
    }

    if (perspective === 'all') {
        query = {
            ...query,
            query: {
                bool: {
                    must: query.query ?? { match_all: {} },
                    must_not: [
                        { prefix: { _index: 'search-stadnamn-reg_t-' } },
                        { prefix: { _index: 'search-stadnamn-snor-' } },
                    ],
                },
            },
        }
    }
    return requestIndex(perspective, query, search_type, cacheTags)
}

export async function registrationTeamNames(): Promise<Record<string, string>> {
    const [data, status] = await requestIndex('reg_t', {
        size: 10000,
        _source: ['teamId', 'teamName'],
        query: { range: { postCount: { gt: 0 } } },
        track_total_hits: false,
        sort: ['_doc'],
    })
    if (status !== 200) return {}
    const names: Record<string, string> = {}
    for (const { _source } of data.hits.hits) {
        if (typeof _source?.teamId === 'string' && typeof _source.teamName === 'string') {
            names[_source.teamId] = _source.teamName
        }
    }
    return names
}

type RegistrationTeam = {
    teamId: string
    teamName: string
    postCount: number
    lastEditedAt?: string
    sprakradetSupportYears?: number[]
}

export async function registrationTeam(teamId: string): Promise<RegistrationTeam | undefined> {
    const [data, status] = await requestIndex('reg_t', {
        size: 1,
        _source: ['teamId', 'teamName', 'postCount', 'lastEditedAt', 'sprakradetSupportYears'],
        query: { bool: { filter: [{ term: { teamId } }, { range: { postCount: { gt: 0 } } }] } },
    }, undefined, null)
    if (status !== 200) throw new Error('Kunne ikkje hente innsamlingslaget')
    return data.hits.hits[0]?._source
}

async function requestIndex(perspective: string, query: unknown, search_type?: string, cacheTags: string[] | null = ['all']): Promise<any[]> {
    const endpoint = process.env.STADNAMN_ES_ENDPOINT
    const token = process.env.STADNAMN_ES_TOKEN
    let res

    const url = `${endpoint}search-stadnamn-${process.env.SN_ENV}-${perspective}/_search${search_type ? `?search_type=${search_type}` : ''}`
    //console.log("URL", url)


    try {
        res = await fetch(url, {
            ...(cacheTags ? { cache: 'force-cache' as const, next: { tags: cacheTags } } : { cache: 'no-store' as const }),
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `ApiKey ${token}`,
            },
            body: JSON.stringify(query)
        });
        //console.log("RES", JSON.stringify(res, null, 2))
    }
   
    catch (e) {
        console.error(e)
        return [{ error: e }, 500]
    }

    if (!res.ok) {
        const contentType = res.headers.get('Content-Type');
        if (contentType && contentType.includes('application/json')) {
            const errorResponse = await res.json();
            console.error(errorResponse);
            return [errorResponse, res.status];

        } else {
            // Handle non-JSON responses
            const textResponse = await res.text();
            console.error(textResponse);
            return [{ error: textResponse }, res.status];
        }
    }
    else {
        const responseData = await res.json();
        return [responseData, 200]
    }
}