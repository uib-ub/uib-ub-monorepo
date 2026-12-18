'use client'

import { useState } from 'react'
import { PiCaretDownBold, PiMagnifyingGlassBold, PiPencilSimple } from 'react-icons/pi'
import { basic, books, branches, dates, Field, fullFields, fullTree, numeric, param, Params, years } from './query'
import { display, fieldLabel, Language } from './language'

const control = 'w-full rounded-md border border-neutral-400 bg-white px-3 py-2 text-base focus:outline-2 focus:outline-accent-700 focus:outline-offset-1'

export default function SearchForm({ params, isBook, hasHits, lang }: {
  params: Params, isBook: boolean, hasHits: boolean, lang: Language
}) {
  const t = display(lang)
  const [editing, setEditing] = useState(!hasHits)
  const [full, setFull] = useState(fullTree(params))
  const [expanded, setExpanded] = useState(full || !!param(params, 'oppsett'))
  const [values, setValues] = useState<Params>(params)
  const summary = (isBook ? books : fullTree(params) ? fullFields : basic).filter(f => param(params, f))

  function input(field: Field) {
    const number = numeric.has(field) || years.has(field)
    const value = values[field]
    return <label key={field} className="flex min-w-0 flex-col gap-1">
      <span className="font-semibold">{fieldLabel(t, field, full)}{!number && !dates.has(field) && ' (%)'}</span>
      <input className={control} name={field} type="text" inputMode={number ? 'numeric' : 'text'}
        pattern={number ? '[0-9]{1,12}' : undefined} maxLength={number ? 12 : 500}
        value={typeof value === 'string' ? value : ''}
        onChange={e => setValues({ ...values, [field]: e.target.value })}/>
    </label>
  }

  const grid = 'grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3'
  function branch(title: string, fields: readonly Field[], children?: React.ReactNode) {
    return <fieldset className="mt-6 min-w-0 border-l-2 border-neutral-300 pl-4 sm:pl-6">
      <legend className="mb-3 font-serif text-xl text-primary-900">{title}</legend>
      <div className={fields.length === 4 ? 'grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-4' : grid}>
        {fields.map(input)}
      </div>
      {children}
    </fieldset>
  }
  const tree = full && <>
    <div className={grid}>{branches.root.map(input)}</div>
    {branch(t.sources, branches.sources, <>
      {branch(t.person, branches.sourcePerson)}
      {branch(t.work, branches.work)}
    </>)}
    {branch(t.locality, branches.locality)}
    {branch(t.namn, branches.headword, branch(t.old, branches.old))}
    {branch(t.person, branches.person)}
    {branch(t.reference, branches.reference)}
    {branch(t.place, branches.place, branch(t.other, branches.other))}
  </>
  const submit = <button className="btn btn-primary gap-2 !px-7 !py-2.5 !text-base" type="submit">
    <PiMagnifyingGlassBold aria-hidden className="text-xl" />{t.search}
  </button>
  return <>
    {hasHits && <div className="flex flex-wrap items-center gap-4 border-b border-neutral-300 pb-5">
      <p className="mr-auto flex flex-wrap gap-x-5 gap-y-1 [overflow-wrap:anywhere]">
        {summary.map(field => <span key={field}>
          <b className="mr-2 font-semibold">{fieldLabel(t, field, fullTree(params))}</b>{param(params, field)}
        </span>)}
      </p>
      <button type="button" className="btn btn-outline gap-2" aria-controls="sokeskjema"
        aria-expanded={editing} onClick={() => setEditing(!editing)}>
        <PiPencilSimple aria-hidden className="text-lg"/>{t.form}
      </button>
    </div>}
    <form id="sokeskjema" hidden={!editing} action="/etymologi" method="get" role="search"
      aria-label={isBook ? t.literature : t.register}
      className="mt-1 rounded-lg border border-neutral-200 bg-white p-5 shadow-sm sm:p-7">
      <input type="hidden" name="sok" value="1" />
      <input type="hidden" name="lang" value={lang} />
      {isBook && <input type="hidden" name="vis" value="litteratur" />}
      {!full && <div className={isBook ? 'grid gap-x-6 gap-y-4 sm:grid-cols-2' : grid}>
        {(isBook ? books : basic).map(input)}
      </div>}
      <div className={full ? 'mb-5 border-b border-neutral-200 pb-4' : 'mt-5 border-t border-neutral-200 pt-4'}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button type="button" onClick={() => setExpanded(!expanded)} aria-controls="innstillingar" aria-expanded={expanded}
            className="flex items-center gap-2 py-2 font-semibold hover:underline">
            <PiCaretDownBold aria-hidden className={expanded ? 'rotate-180' : ''} />
            {t.settings}
          </button>
          {submit}
        </div>
        <div id="innstillingar" hidden={!expanded}>
          <div className={grid + ' mt-4 items-end'}>
            {!isBook && <label className="flex flex-col gap-1">
              <span className="font-semibold">{t.tree}</span>
              <select name="tre" className={control} value={full ? 'full' : ''} onChange={e => setFull(e.target.value === 'full')}>
                <option value="">{t.defaultTree}</option>
                <option value="full">{t.fullTree}</option>
              </select>
            </label>}
            <label className="flex flex-col gap-1">
              <span className="font-semibold">{t.layout}</span>
              <select className={control} name="oppsett" defaultValue={param(params, 'oppsett')}>
                <option value={isBook ? 'standard' : 'kjelder'}>{t.standard}</option>
                <option value="">{t.same}</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-semibold">{t.size}</span>
              <input type="number" className={control} name="tal" min="1" max="100" defaultValue={param(params, 'tal') || '20'}/>
            </label>
          </div>
        </div>
      </div>
      {full && <>
        {tree}
        <div className="mt-6 flex justify-end border-t border-neutral-200 pt-4">{submit}</div>
      </>}
    </form>
  </>
}
