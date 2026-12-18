import { postQuery } from '../api/_utils/post'
import { Hit, prepare } from './query'
import { display, Language } from './language'

export type Search = ReturnType<typeof prepare>

export async function results(search: Search, lang: Language) {
  if (!search.submitted || search.invalid) return { hits: [], total: 0, error: search.invalid ? display(lang).invalid : '' }
  const [res, status] = await postQuery(search.index, search.query)
  if (status !== 200 || !res?.hits || res.timed_out || res._shards?.failed) {
    return { hits: [], total: 0, error: display(lang).unavailable }
  }
  const hits: Hit[] = res.hits.hits
  return { hits: search.reverse ? hits.reverse() : hits, total: Number(res.hits.total.value), error: '' }
}
