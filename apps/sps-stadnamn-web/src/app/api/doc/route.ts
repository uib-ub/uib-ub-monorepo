import { fetchDocumentSearch } from "../_utils/actions"

export async function GET(request: Request) {
    const params = new URL(request.url).searchParams
    const uuid = params.get('uuid')
    const dataset = params.get('dataset') === 'snor' ? 'reg' : params.get('dataset') || '*'
    const headers = { 'Cache-Control': 'private, no-store' }
    if (!uuid) return Response.json({ error: 'INVALID_QUERY' }, { status: 400, headers })

    const data = await fetchDocumentSearch({ uuid, dataset })
    return Response.json(data, { status: data.error ? data.status : data.hits.hits.length ? 200 : 404, headers })
}
