import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { languages } from '../etymologi/language'
import { href, type Params } from './catalogue'
import type { Labels } from './language'

export default function LanguageLinks({ params, t }: { params: Params, t: Labels }) {
  async function choose(form: FormData) {
    'use server'
    const lang = form.get('lang')
    if (lang !== 'NNO' && lang !== 'NOR' && lang !== 'ENG') return
    // Only a deliberate choice changes the preference, never a shared search URL.
    const jar = await cookies()
    jar.set('innsamlingskart-lang', lang, {
      path: '/innsamlingskart', maxAge: 31536000, sameSite: 'lax', httpOnly: true,
    })
    redirect(href(params, { lang }))
  }

  return <form action={choose} aria-label={t.language}
    className="flex w-fit flex-wrap gap-x-3 rounded-md bg-neutral-50 px-3 py-1.5 text-sm ring-1 ring-neutral-300 sm:gap-x-4">
    {(['NNO', 'NOR', 'ENG'] as const).map(code =>
      <button key={code} type="submit" name="lang" value={code} lang={languages[code].tag} aria-pressed={t.lang === code}
        className="cursor-pointer py-1 underline decoration-primary-700 decoration-2 underline-offset-4 aria-pressed:font-bold aria-pressed:no-underline">
        {languages[code].name}
      </button>
    )}
  </form>
}
