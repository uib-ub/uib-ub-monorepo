import { registrationSearchHref } from '@/lib/registration-search'
import type { NextRequest } from 'next/server'

function getBaseUrlFromRequest(request: NextRequest): string {
    // Prefer the absolute request URL origin; this avoids any env var dependency
    try {
        const { origin } = new URL(request.url)
        if (origin) return origin
    } catch { }
    // Fallback to forwarded headers if origin parsing ever fails
    const proto = request.headers.get('x-forwarded-proto') || 'https'
    const host = request.headers.get('x-forwarded-host') || request.headers.get('host')
    if (host) return `${proto}://${host}`
    // Last-resort default
    return 'http://stadnamn.no'
}

// Generic function to handle API calls with redirect or not found
async function handleApiRedirect(apiUrl: string, baseUrl: string, redirectPathFn?: (data: any) => string) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

    try {
        const response = await fetch(apiUrl, { signal: controller.signal, cache: redirectPathFn ? 'force-cache' : 'no-store' });
        clearTimeout(timeoutId);

        // A file may appear, disappear and reappear at the same URL.
        if (!redirectPathFn) {
            return new Response(response.body, {
                status: response.status,
                headers: {
                    'Content-Type': response.headers.get('Content-Type') || 'application/json',
                    'Cache-Control': 'private, no-store',
                },
            })
        }

        if (!response.ok) {
            return new Response('Not found', { status: 404 });
        }

        const data = await response.json();

        return Response.redirect(baseUrl + redirectPathFn(data), 302);
    } catch (error: any) {
        clearTimeout(timeoutId);
        if (error.name === 'AbortError') {
            return new Response('Request timeout', { status: 408 });
        }
        throw error;
    }
}

export async function proxy(request: NextRequest) {
    const url = new URL(request.url)
    const path = url.pathname.split('/')
    const baseUrl = getBaseUrlFromRequest(request)

    if (url.pathname === '/info/datasets/snor' || url.pathname === '/info/datasets/snor/') {
        return Response.redirect(baseUrl + '/info/datasets/reg' + url.search, 302)
    }

    if (path[1] == 'iiif' && path.length == 4) {
        const iiifRoute = path[2]
        const idOrIndex = path[3]
        // Redirect canvas, annotationPage, annotation to manifest
        if (["canvas", "annotationPage", "annotation"].includes(iiifRoute)) {
            const lookupUrl = `${baseUrl}/api/iiif/redirect-suppage?suppageType=${encodeURIComponent(iiifRoute)}&suppageId=${encodeURIComponent(idOrIndex)}`
            const res = await fetch(lookupUrl, { cache: 'force-cache' })
            if (!res.ok) return new Response('Not found', { status: 404 })
            const data = await res.json()
            if (data?.uuid) {
                return Response.redirect(baseUrl + `/iiif/manifest/${data.uuid}`, 302)
            }
            return new Response('Not found', { status: 404 })
        }
    }

    if (path[1] == 'view') {
        
        const dataset = path[2]
        if (path.length == 5 && path[3] == 'doc') {
            return Response.redirect(baseUrl + "/uuid/" + path[4].slice(0, 36), 302)
        }
        if (path.length == 5 && path[3] == 'iiif') {
            return Response.redirect(baseUrl + "/iiif/" + path[4].slice(0, 36), 302)
        }

        const newSearchParams = new URLSearchParams()

        const oldParams = new URLSearchParams(url.search)
        if (oldParams.get('q')) {
            newSearchParams.set('q', oldParams.get('q')!)
        }
        if (dataset === 'snor') {
            for (const key of ['teamId', 'sprakradetSupportYears']) {
                for (const value of oldParams.getAll(key)) newSearchParams.append(key, value)
            }
            return Response.redirect(baseUrl + registrationSearchHref(newSearchParams), 302)
        }
        newSearchParams.set('dataset', dataset)

        return Response.redirect(baseUrl + "/search?" + newSearchParams.toString(), 302)
    }

    if (path[1] == 'snid') {
        const snid = path[2]
        //const apiUrl = `${baseUrl}/api/snid?snid=${snid}`;
        const apiUrl = `${baseUrl}/search?snid=${snid}`;
        return Response.redirect(apiUrl, 302)
        //return handleApiRedirect(apiUrl, baseUrl, (data) => "/uuid/" + data.hits.hits[0].fields.uuid[0]);
    }

    if (path[1] == 'find-snid') {
        const uuid = path[2]
        const apiUrl = `${baseUrl}/api/snid?uuid=${uuid}`;
        return handleApiRedirect(apiUrl, baseUrl, (data) => "/uuid/" + data.hits.hits[0].fields.uuid[0]);
    }

    if (["uuid", "iiif"].includes(path[1]) && path.length > 2 && path[2].includes('.')) {
        const filename = path[2]
        const apiUrl = `${baseUrl}/api/uuid/${filename}`;
        return handleApiRedirect(apiUrl, baseUrl);
    }
}

export const config = {
    matcher: [
        '/info/datasets/snor',
        '/uuid/:file([^/]*[.][^/]*)/:path*',
        '/snid/:snid*',
        '/find-snid/:uuid*',
        '/view/:path*',
        '/iiif/:file([^/]*[.][^/]*)/:path*',
        '/iiif/:type(canvas|annotationPage|annotation)/:id',
    ],
}


