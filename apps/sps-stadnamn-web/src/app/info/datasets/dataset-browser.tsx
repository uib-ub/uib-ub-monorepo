'use client'

import Image from 'next/image'
import { useSearchParams } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { PiCaretDownBold, PiMagnifyingGlass } from 'react-icons/pi'
import VirtualKeyboard from '@/components/form/virtual-keyboard'
import DatasetImageCredit from '@/components/ui/dataset-image-credit'
import DatasetToolbar from '@/components/ui/dataset-toolbar'
import { datasetPresentation, datasetShortDescriptions, datasetTitles, listedDatasets, publishDates } from '@/config/metadata-config'
import { filters, findDatasets, sortOptions, type DatasetCounts } from './dataset-search'

type Group = typeof filters[number]

function FilterOptions({ group, params, hits, toggle }: {
  group: Group, params: URLSearchParams, hits: string[], toggle: (value: string) => void
}) {
  const [showAll, setShowAll] = useState(false)
  const selected = params.getAll(group.key)
  const options = group.options.map(option => ({
    ...option,
    checked: selected.includes(option.value),
    count: hits.filter(code => option.datasets.has(code)).length,
  })).filter(option => option.checked || option.count > 0)

  return <fieldset className="mt-1 min-w-0 border-t border-neutral-200 pt-2 sm:mt-3 sm:pt-4">
    <legend className="sr-only">{group.title}</legend>
    <div className="grid gap-x-6 gap-y-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {options.map(({ value, label, checked, count }, i) => (showAll || i < 16 || checked) &&
        <label key={value} className="flex min-h-11 cursor-pointer items-center gap-2 py-1.5 sm:min-h-0">
          <input type="checkbox" name={group.key} value={value} checked={checked} onChange={() => toggle(value)}
            className="size-4 shrink-0" />
          <span className="min-w-0 [overflow-wrap:anywhere]">{label}</span>
          <span className="ml-auto text-sm tabular-nums text-neutral-700">{count}</span>
        </label>)}
    </div>
    {!options.length && <p className="pb-0">Ingen val med desse søkjevilkåra.</p>}
    {options.length > 16 && <button type="button" onClick={() => setShowAll(!showAll)}
      className="mt-2 flex items-center gap-2 py-2 font-semibold hover:underline" aria-expanded={showAll}>
      <PiCaretDownBold aria-hidden className={showAll ? 'rotate-180' : ''} />
      {showAll ? 'Vis færre felt' : `Vis alle felt (${options.length})`}
    </button>}
  </fieldset>
}

function DatasetItem({ code, count, highlighted }: { code: string, count?: number, highlighted: boolean }) {
  const info = datasetPresentation[code]
  const logo = info.img.endsWith('.svg')
  const date = publishDates[code]

  return <li className={`grid grid-cols-[clamp(4rem,17vw,5rem)_minmax(0,1fr)] items-center gap-x-3 gap-y-3 py-4
    sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-x-6 sm:py-5 lg:grid-cols-[9rem_minmax(0,1fr)_auto] lg:py-6
    ${highlighted ? 'bg-accent-50' : ''}`}>
    <Image src={info.img} alt="" width={288} height={216} style={{ objectPosition: info.imagePosition }}
      className={`aspect-[4/3] w-full rounded-md bg-neutral-100 sm:row-span-2 sm:self-start lg:row-span-1 lg:self-center ${logo ? 'object-contain p-2' : 'object-cover'}`} />
    <div className="contents min-w-0 sm:flex sm:flex-col sm:gap-2">
      <div className="min-w-0">
        <h3 className="m-0 py-0 text-xl font-semibold leading-tight text-neutral-950 [overflow-wrap:anywhere] sm:text-2xl">
          {datasetTitles[code]}
        </h3>
        <div className="mt-1 flex flex-wrap gap-x-3 text-sm text-neutral-800 sm:gap-x-5">
          {count != null && <span><strong className="font-semibold">{count.toLocaleString('nb-NO')}</strong> oppslag</span>}
          {date && <span>Lagt til <time dateTime={date}>{date.split('-').reverse().join('.')}</time></span>}
        </div>
      </div>
      {datasetShortDescriptions[code] && <p className="col-span-full max-w-[80ch] text-pretty pb-0 text-neutral-900">{datasetShortDescriptions[code]}</p>}
      {info.imageLicense
        ? <div className="col-span-full text-xs"><DatasetImageCredit dataset={code} thumbnail /></div>
        : <span className="sr-only">{info.imageAttribution}</span>}
    </div>
    <div className="col-span-full min-w-0 sm:col-start-2 lg:col-auto lg:max-w-sm">
      <DatasetToolbar itemDataset={code} />
    </div>
  </li>
}

export default function DatasetBrowser() {
  const searchParams = useSearchParams()
  const [params, setParams] = useState(() => new URLSearchParams(searchParams))
  const [counts, setCounts] = useState<DatasetCounts>({})
  const input = useRef<HTMLInputElement>(null)
  const results = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    const restore = () => setParams(new URLSearchParams(window.location.search))
    window.addEventListener('popstate', restore)
    return () => window.removeEventListener('popstate', restore)
  }, [])

  useEffect(() => {
    fetch('/api/stats').then(response => response.json())
      .then(data => setCounts(data.datasets ?? {})).catch(() => setCounts({}))
  }, [])

  const hits = findDatasets(params, counts)
  const expanded = params.get('expanded')
  const sort = params.get('sort')
  const query = params.get('search') ?? ''
  const canReset = query || sort || filters.some(group => params.has(group.key))

  function update(next: URLSearchParams) {
    setParams(next)
    // Keep live searches shareable without adding one history entry per keystroke.
    window.history.replaceState(null, '', window.location.pathname + (next.size ? '?' + next : ''))
  }

  function change(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    update(next)
  }

  function toggle(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (next.has(key, value)) next.delete(key, value)
    else next.append(key, value)
    update(next)
  }

  return <>
    <form role="search" aria-label="Søk i datasett" method="get"
      onSubmit={event => {
        event.preventDefault()
        results.current?.focus()
      }}>
      <div className="flex gap-2 sm:gap-3">
        <div className="relative flex min-h-11 min-w-0 flex-1 items-center rounded-md border border-neutral-500 bg-white pr-1 focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-accent-700">
          <input ref={input} id="titleSearch" type="search" name="search" value={query}
            aria-label="Søk i datasett" placeholder="Søk i datasett"
            onChange={event => change('search', event.target.value)}
            className="min-w-0 flex-1 self-stretch bg-transparent px-3 text-base placeholder:text-neutral-700 focus:outline-none" />
          <VirtualKeyboard inputRef={input} />
        </div>
        <button type="submit" className="btn btn-primary min-h-11 gap-2 !px-4 !text-base sm:!px-6">
          <PiMagnifyingGlass aria-hidden className="hidden text-xl min-[380px]:block" />Søk
        </button>
      </div>
      <div className="mt-1 flex flex-wrap items-center gap-x-3 text-sm min-[400px]:gap-x-5 min-[400px]:text-base sm:mt-2 sm:gap-x-8">
        {filters.map(group => {
          const open = expanded === group.id
          const count = params.getAll(group.key).length
          return <button key={group.key} type="button" aria-expanded={open} aria-controls={'dataset-' + group.id}
            className="flex min-h-11 items-center gap-1 font-semibold hover:underline aria-expanded:text-primary-800 sm:gap-2"
            onClick={() => change('expanded', open ? '' : group.id)}>
            <PiCaretDownBold aria-hidden className={open ? 'rotate-180' : ''} />
            {group.title}{count > 0 && ' (' + count + ')'}
          </button>
        })}
        {canReset && <button type="button" className="ml-auto min-h-11 underline decoration-primary-600 decoration-2 underline-offset-4"
          onClick={() => { update(new URLSearchParams()); input.current?.focus() }}>Nullstill</button>}
      </div>
      {filters.map(group => <div key={group.key} id={'dataset-' + group.id} hidden={expanded !== group.id}>
        {expanded === group.id && <FilterOptions group={group} params={params} hits={hits} toggle={value => toggle(group.key, value)} />}
      </div>)}
    </form>

    <section aria-labelledby="resultat" className="mt-3 sm:mt-6">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 sm:mb-3">
        <h2 id="resultat" ref={results} tabIndex={-1} aria-live="polite" aria-atomic="true"
          className="mt-0 scroll-mt-6 py-0 font-serif text-lg min-[400px]:text-xl sm:text-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-800">
          {hits.length === listedDatasets.length ? `${hits.length} datasett` :
            hits.length ? `${hits.length} av ${listedDatasets.length} datasett` : 'Ingen treff'}
        </h2>
        {hits.length > 0 && <label className="flex max-w-full flex-wrap items-center gap-2 text-sm">
          <span className="sr-only min-[480px]:not-sr-only">Sorter etter</span>
          <select value={sort ?? ''} onChange={event => change('sort', event.target.value)}
            className="min-h-11 max-w-full rounded-md border border-neutral-400 bg-white px-2 text-base focus:outline-2 focus:outline-accent-700 sm:min-h-10">
            <option value="">Standard</option>
            {Object.entries(sortOptions).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>}
      </div>
      {hits.length === 0 ? <p>Prøv eit anna søkjeord eller fjern eit filter.</p> :
        <ul role="list" className="list-none divide-y divide-neutral-200 border-t border-neutral-300 p-0">
          {hits.map(code => <DatasetItem key={code} code={code} count={counts[code]?.doc_count}
            highlighted={params.get('dataset') === code} />)}
        </ul>}
    </section>
  </>
}
