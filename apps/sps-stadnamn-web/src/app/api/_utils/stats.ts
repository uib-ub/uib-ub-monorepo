import { datasetTitles } from '@/config/metadata-config';
import { postQuery } from '../_utils/post';

export async function fetchIIIFStats() {
  'use server'
  const [stats, status] = await postQuery('iiif_*', {
    size: 0, query: {
      bool: {
        must_not: [
          { exists: { field: "partOf" } }
        ]
      }
    },
    aggs: {
      total_manifests: {
        sum: {
          field: "childCount.manifests"
        }
      },
      total_images: {
        sum: {
          field: "childCount.images"
        }
      },
      total_reused_images: {
        sum: {
          field: "childCount.reusedImages"
        }
      },
      total_audio: {
        sum: {
          field: "childCount.audio"
        }
      }
    }
  }, undefined, ['all', 'iiif']);

  if (status !== 200 || stats?.timed_out || stats?._shards?.failed) {
    return null
  }

  return {
    manifests: stats?.aggregations?.total_manifests?.value,
    images: stats?.aggregations?.total_images?.value,
    reusedImages: stats?.aggregations?.total_reused_images?.value,
    audio: stats?.aggregations?.total_audio?.value
  }
}


export async function fetchStats() {
  'use server'
  const searchableDatasets = Object.keys(datasetTitles).filter(d => !d.startsWith("_core"))
  const baseWordDatasets = searchableDatasets.filter(d => d.endsWith("_g"))
  const query = {
    "size": 0,
    "track_total_hits": true,
    "query": {
      "bool": {
        "must_not": [
          { "terms": { "group.id": ["suppressed", "noname"] } }
        ]
      }
    },
    "aggs": {
      "fundedRegistrations": {
        filter: { bool: { filter: [
          { term: { _index: `search-stadnamn-${process.env.SN_ENV}-reg` } },
          { exists: { field: 'sprakradetSupportYears' } },
        ] } }
      },
      "datasets": {
        "terms": {
          "field": "_index",
          "size": 100
        },
      },
      "groups": {
        "filter": {
          "bool": {
            "must": [
              { "exists": { "field": "group.id" } },
              
            ],
            "must_not": [
              { "terms": { "_index": baseWordDatasets.map((dataset) => `search-stadnamn-${process.env.SN_ENV}-${dataset}`) } },
              { "terms": { "group.id": ["suppressed", "noname"] } }
            ]
          }
        },
        "aggs": {
          "unique_group_ids": {
            "cardinality": {
              "field": "group.id"
            }
          }
        }
      }
    }
  }

  // Fetch stats and IIIF stats in parallel
  const [[res, status], iiifStats] = await Promise.all([
    postQuery("all", query, undefined, ['all', 'stats']),
    fetchIIIFStats()
  ]);

  const buckets = res?.aggregations?.datasets?.buckets
  if (status !== 200 || res?.timed_out || res?._shards?.failed || !Array.isArray(buckets) ||
      res?.aggregations?.groups?.unique_group_ids?.value == null || res?.hits?.total?.value == null) {
    return { error: "Failed to fetch stats", status: status === 200 ? 502 : status }
  }

  // Split the datasets into datasets and subdatasets (the latter contain underscores)
  const datasets = buckets.reduce((acc: any, bucket: any) => {
    if (!bucket.key.includes('_')) {
      const [code, timestamp] = bucket.key.split('-').slice(2)
      acc[code] = { doc_count: bucket.doc_count, timestamp: timestamp }
    }
    return acc
  }, {})

  const fundedCount = res.aggregations.fundedRegistrations?.doc_count

  const subdatasets = buckets.reduce((acc: any, bucket: any) => {
    if (bucket.key.includes('_')) {
      acc[bucket.key] = bucket.doc_count
    }
    return acc
  }, {})

  const groupCount = res.aggregations.groups.unique_group_ids.value

  return { groupCount, datasets, subdatasets, iiifStats, totalHits: res.hits.total.value, fundedCount }
}


