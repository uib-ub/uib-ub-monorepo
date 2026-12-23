import { extractFacets } from '../_utils/facets'
import { getQueryString } from '../_utils/query-string';
import { postQuery } from '../_utils/post';
import { baseAllConfig, facetField as resolveFacetField } from '@/config/search-config';
export async function GET(request: Request) {
  const params = Object.fromEntries(new URLSearchParams(new URL(request.url).search));
  const { termFilters, reservedParams } = extractFacets(request)
  const perspective = params.perspective || 'all'// == 'search' ? '*' : params.dataset;
  const facets = params.facets?.split(',')
  const { simple_query_string } = getQueryString(reservedParams)

  let aggs: Record<string, any> = {}
  const singleFacet = facets?.length === 1 ? facets[0] : undefined
  const numeric = singleFacet && baseAllConfig[singleFacet]?.type === 'integer'
  if (facets) {
    for (let i = facets.length - 1; i >= 0; i--) {
      const facetField = facets[i].split('__');
      const isNestedQuery = facetField.length > 1;

      aggs = isNestedQuery
        ? {
          [facetField[0]]: {
            nested: {
              path: facetField[0],
            },
            aggs: {
              [facetField[1]]: {
                terms: {
                  field: `${facetField.join('.')}`,
                  missing: "_false",
                  size: params.facetSearch ? 10 : 50,
                  ...params.facetSort ? { order: { _key: params.facetSort } } : {},
                },
              },
            },
          },
          ...(i < facets.length - 1 ? { aggs } : {})
        }
        : {
          [facets[i]]: {
            terms: {
              field: facets[i] === 'dataset' ? '_index' : resolveFacetField(facets[i]),
              ...(baseAllConfig[facets[i]]?.type === 'integer' ? {} : { missing: "_false" }),
              size: facets[i] === 'teamId' ? 10000 : params.facetSearch ? 10 : 100,
              ...params.facetSort ? { order: { _key: params.facetSort } } : {},
            },
            ...(i < facets.length - 1 ? { aggs } : {})
          }
        };
    }
  }



  // A string sentinel cannot be used as the missing value of an integer field.
  if (numeric && singleFacet) aggs.missingValues = { missing: { field: singleFacet } }

  const query = {
    size: 0,
    ...(numeric ? { track_total_hits: true } : {}),
    aggs,
    query: { // todo:same filters as in search, except the active facet
      bool: {
        must: [
          ...params.facetSearch ? [{
            simple_query_string: {
              query: params.facetSearch,
              fields: facets
            }
          }] : [{ match_all: {} }],
          ...params.q ? [simple_query_string] : [],
        ],
        ...termFilters.length ? { filter: termFilters } : {}
      }
    }
  }

  const [data, status] = await postQuery(perspective, query)

  if (numeric && singleFacet && data.aggregations?.[singleFacet]?.buckets) {
    const buckets = data.aggregations[singleFacet].buckets
    const missing = data.aggregations.missingValues.doc_count
    // A team can have multiple years. Count each registration only once.
    if (singleFacet === 'sprakradetSupportYears') {
      const supported = data.hits.total.value - missing
      if (supported > 0) buckets.unshift({ key: '_true', doc_count: supported })
    }
    if (missing) buckets.push({ key: '_false', doc_count: missing })
  }
  return Response.json(data, { status: status })
}