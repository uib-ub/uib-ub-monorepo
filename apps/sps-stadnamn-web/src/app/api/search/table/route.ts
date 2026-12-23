
import { preferLookupForm } from '@/lib/registration';
import { getSortArray } from '@/config/server-config';
import { extractFacets } from '../../_utils/facets';
import { postQuery } from '../../_utils/post';
import { getQueryString } from '../../_utils/query-string';


export async function GET(request: Request) {
  const { termFilters, reservedParams } = extractFacets(request)
  const dataset = reservedParams.perspective || 'all'  // == 'search' ? '*' : reservedParams.dataset;
  const { highlight, simple_query_string } = getQueryString(reservedParams)

  let sortArray: (string | object)[] = []

  // Convert field names with double underscores to nested field paths
  const convertToNestedPath = (field: string) => {
    if (field.includes('__')) {
      const [parent, child] = field.split('__');
      return {
        [`${parent}.${child}`]: { order: 'asc', nested: { path: parent } }
      };
    }
    // REG-only columns can also be sorted in the combined search.
    if (field === 'teamName.keyword' || field === 'sprakradetSupportYears') {
      return { [field]: { order: 'asc', unmapped_type: field === 'teamName.keyword' ? 'keyword' : 'integer' } }
    }
    return { [field]: { order: 'asc' } };
  };

  // Add sorting from explicit column sort parameters (table mode)
  if (reservedParams.asc) {
    sortArray = reservedParams.asc.split(',').map(field => convertToNestedPath(field));
  } else if (reservedParams.desc) {
    sortArray = reservedParams.desc.split(',').map(field => ({
      ...convertToNestedPath(field),
      [Object.keys(convertToNestedPath(field))[0]]: {
        ...Object.values(convertToNestedPath(field))[0],
        order: 'desc'
      }
    }));
  } else {
    // searchSort-based sorting (distance is the default)
    const sortPreference = reservedParams.searchSort === 'similarity' ? 'similarity' : 'distance'
    const point = reservedParams.point
      ? reservedParams.point.split(',').map(parseFloat).reverse() as [number, number]
      : null

    if (sortPreference === 'similarity') {
      if (reservedParams.q) {
        sortArray.push({ _score: 'desc' })
      }
      sortArray.push({ boost: { order: 'desc', missing: '_last', unmapped_type: 'double' } })
    } else {
      if (point) {
        sortArray.push({ _geo_distance: { location: point, order: 'asc' } })
      }
      sortArray.push({ boost: { order: 'desc', missing: '_last', unmapped_type: 'double' } })
      if (reservedParams.q) {
        sortArray.push({ _score: 'desc' })
      }
    }

    // Fallback to default dataset sorting if nothing was added
    if (!sortArray.length) {
      sortArray = getSortArray(dataset)
    }
  }


  const query: Record<string, any> = {
    "size": parseInt(reservedParams.size || "10"),
    "from": parseInt(reservedParams.from || "0"),
    ...highlight ? { highlight } : {},
    "sort": [...sortArray, { uuid: { order: 'asc' } }],
    "_source": true
  }

  // termFilters from extractFacets includes suppressed/noname exclusion unless includeSuppressed=1 or tree view
  if (simple_query_string && termFilters.length) {
    query.query = {
      "bool": {
        "must": simple_query_string,
        "filter": termFilters
      }
    }
  }
  else if (simple_query_string) {
    query.query = {
      "bool": {
        "must": simple_query_string
      }
    }
  }
  else if (termFilters.length) {
    query.query = {
      "bool": {
        "filter": termFilters
      }
    }
  }
  else {
    query.query = {
      "bool": {
        "must": { "match_all": {} }
      }
    }
  }

  // For cadastral child lookups (within=...), exclude parent garden docs from results.
  if (reservedParams.within) {
    const excludeGardFilter = {
      bool: {
        must_not: [
          {
            bool: {
              should: [
                { terms: { "sosi.keyword": ["gard"] } },
                { terms: { sosi: ["gard"] } }
              ],
              minimum_should_match: 1
            }
          }
        ]
      }
    }
    const boolQuery = (query.query as any)?.bool
    if (boolQuery) {
      if (Array.isArray(boolQuery.filter)) {
        boolQuery.filter.push(excludeGardFilter)
      } else if (boolQuery.filter) {
        boolQuery.filter = [boolQuery.filter, excludeGardFilter]
      } else {
        boolQuery.filter = [excludeGardFilter]
      }
    }
  }


  const [data, status] = await postQuery(dataset, query)
  preferLookupForm(data.hits?.hits)

  return Response.json(data, { status: status })

}
