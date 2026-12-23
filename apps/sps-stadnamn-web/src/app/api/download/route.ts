
import { preferLookupFormInFields, registrationNameSource } from '@/lib/registration'
import { onlyRegistrations } from '@/lib/registration-search'
import { extractFacets } from '../_utils/facets';
import { postQuery } from '../_utils/post';
import { getQueryString } from '../_utils/query-string';
export async function GET(request: Request) {
  const { termFilters, reservedParams } = extractFacets(request)
  const registrations = onlyRegistrations(new URL(request.url).searchParams)
  const dataset = reservedParams.perspective || 'all'
  const { simple_query_string } = getQueryString(reservedParams)

  const query: Record<string, any> = {
    "size": reservedParams.size || 10000,
    "from": reservedParams.from || 0,
    "fields": reservedParams.fields?.split(',') || [],
    "_source": registrationNameSource,
    ...(registrations ? {
      sort: [{ uuid: 'asc' }],
      track_total_hits: true,
      ...(reservedParams.downloadAfter ? { search_after: [reservedParams.downloadAfter] } : {}),
    } : {})
  }

  if (simple_query_string && termFilters.length) {
    query.query = {
      "bool": {
        "must": simple_query_string,
        "filter": termFilters
      }
    }
  }
  else if (simple_query_string) {
    query.query = simple_query_string
  }
  else if (termFilters.length) {
    query.query = {
      "bool": {
        "filter": termFilters
      }
    }
  }

  const [data, status] = await postQuery(dataset, query, undefined, registrations ? null : ['all'])
  preferLookupFormInFields(data.hits?.hits)

  return Response.json(data, { status, headers: registrations ? { 'Cache-Control': 'private, no-store' } : undefined })

}