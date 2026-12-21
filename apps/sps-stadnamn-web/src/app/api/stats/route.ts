import { fetchStats } from '../_utils/stats';

export async function GET() {
    const { groupCount, datasets, subdatasets, iiifStats } = await fetchStats()
    const complete = groupCount != null && datasets && subdatasets && iiifStats?.images != null && iiifStats?.audio != null
    return Response.json({ groupCount, datasets, subdatasets, iiifStats }, {
        headers: complete ? { 'Vercel-CDN-Cache-Control': 'public, s-maxage=300' } : { 'Cache-Control': 'no-store' },
    })
}