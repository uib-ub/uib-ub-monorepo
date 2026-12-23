# Stadnamn.no
Frontend and REST API for Språksamlingane's place name collections.

Leaflet implementation based on [next-leaflet-starter](https://github.com/colbyfayock/next-leaflet-starter)

Data for elasticsearch:
https://git.app.uib.no/spraksamlingane/stadnamn/datasett/stadnamn-archive


IIIF-data:
https://git.app.uib.no/spraksamlingane/stadnamn/iiif.spraksamlingane.no



## Main libraries used
* Map: [leaflet](https://leafletjs.com/) through [react-leaflet](https://react-leaflet.js.org/)
* Image viewer: [open seadragon](https://openseadragon.github.io/)
* Some of the UI components: [radix-ui](https://www.radix-ui.com/) (components copied from [shadcn](https://ui.shadcn.com/))


## Environment variables

The following environment variables are used in the application:

* SN_ENV
    - local: for the local deveopment environment
    - dev: for the more stable dev deployment
    - prod: production
* STADNAMN_ES_ENDPOINT: the elasticsearch endpoint. Find the current one in vercel. Development versions may use a different cluster.
* STADNAMN_ES_TOKEN: find it in vercel, or create a new API key in elasticsearch
* CARTO_TOKEN: API key for the CARTO raster basemap tiles

Define the variables in apps/sps-stadnamn-web/.env.local

Copy the tokens from environment variables in the [stadnamnportalen vercel project](https://vercel.com/uib-ub/stadnamnportalen/settings/environment-variabless).



## Ignore build step
Prevent vercel deployments on branches that do not match `sps/*` or `stadnamn/*`:
```bash
if [[ "$VERCEL_GIT_COMMIT_REF" =~ .*/.* ]] && ! [[ "$VERCEL_GIT_COMMIT_REF" =~ .*(sps|stadnamn)/.* ]] ; then echo "- Tag not matched, build cancelled"; exit 0; else echo "- Build can proceed, calling turbo-ignore"; npx turbo-ignore; fi
```


## REG archive publication

Run the local fixtures from this app directory with `node --import tsx --test src/app/api/registration.test.ts src/components/results/card/registration.test.tsx src/components/ui/dataset-toolbar.test.tsx`. They mock the search service.

Use the archive's offline paired validator to check both files. Match the release ID, counts and hashes against the approved export and confirm current publication eligibility before switching aliases. Validation alone does not establish consent or publication approval.

Before enabling REG, coordinate with the archive maintainer and check the following on an isolated reader.

- Include `search-stadnamn-<env>-reg` in the `all` search alias. Use `reg_t` for team metadata, including support years. Remove access to all old SNOR generations from the reader, including wildcard lookups.
- Check that `teamId` and `redirects` are keywords and `sprakradetSupportYears` is an integer field. Verify team selection, suggestions, grouped results and map points. Legacy SNOR bookmarks lead to REG without adding any support filter. A team's recorded years are copied to its posts for filtering. An empty array means no recorded support years. Historic UUID redirects work independently of funding.
- Verify that the Språkrådet logo on cards and the years on the team info page (`/info/datasets/reg/innsamlingslag/<teamId>`) agree with the registration's support years. Check `_true`, `_false` and repeated years in combination with a team. REG downloads use the published alias and page by UUID. Keep static archive snapshots out of the download menu because they can retain withdrawn records.
- Purge previously cached SNOR pages, redirects, API responses and file exports. After each publication or withdrawal, invalidate the app search cache via the existing authenticated `GET /api/invalidate-cache` and check external caches.
- Test an old SNOR UUID and its current UUID before publication, after publication, after withdrawal and after republication with empty years. Expect 404, success, 404 and success for both identifiers. Check the canonical page redirect, the document API and each file format with cold and warm caches.

## .cursorignore
Put this in .cursorignore to restrict cursor indexing to the stadnamn app
```text
/*
!/.cursorignore
!/apps/
/apps/*
!/apps/sps-stadnamn-web/
/apps-sps-stadnamn-web/next-env.d.ts
```
