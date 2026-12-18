import Link from 'next/link'
import { PiBooks, PiNotebook } from 'react-icons/pi'
import Footer from '@/components/layout/footer'
import Header from '../header'
import LookupFocus from './lookup-focus'
import { href, Params } from './query'
import { display, languages, Language } from './language'

function navLink(active: boolean) {
  return 'flex items-center gap-2 border-b-4 px-3 py-3 font-semibold no-underline sm:px-5 ' +
    (active ? 'border-primary-800 text-primary-900' : 'border-transparent text-neutral-900 hover:border-neutral-500')
}

export default function RegisterFrame({ params, lang, isBook = false, id, children }: {
  params: Params, lang: Language, isBook?: boolean, id?: string, children: React.ReactNode
}) {
  const t = display(lang)
  return <>
    <Header/>
    <main id="main" lang={languages[lang].tag} tabIndex={-1} className="grow bg-neutral-50 text-neutral-950">
      <div className="relative border-b border-neutral-300 bg-neutral-100">
        <div aria-hidden className="absolute inset-0 bg-[url('/Carta_Marina_compressed.webp')] bg-cover bg-[center_42%] opacity-50"/>
        <div className="relative bg-linear-to-r from-neutral-50 via-neutral-50/95 to-neutral-50/40">
          <div className="mx-auto max-w-7xl px-4 pt-5 sm:px-8 sm:pt-9">
            <div className="flex flex-col-reverse gap-4 lg:flex-row lg:items-center lg:justify-between">
              <h1 className="font-serif text-[clamp(1.55rem,6vw,3.3rem)] leading-tight">{t.register}</h1>
              <nav aria-label={t.language} className="flex w-fit flex-wrap items-center gap-x-3 gap-y-1 rounded-md bg-neutral-50 px-3 py-1.5 text-sm text-neutral-950 ring-1 ring-neutral-300 sm:gap-x-4">
                {Object.entries(languages).map(([code, { name, tag }]) =>
                  <Link key={code} lang={tag} hrefLang={tag} href={href(params, { lang: code }, id)} scroll={false} prefetch={false}
                    aria-current={lang === code ? 'true' : undefined}
                    className={lang === code ? 'py-1 font-bold text-neutral-950 no-underline' : 'py-1 decoration-primary-800 hover:decoration-primary-950'}>{name}</Link>)}
              </nav>
            </div>
            <nav aria-label={t.register} className="mt-5 flex flex-wrap gap-2">
              <Link className={navLink(!isBook)} aria-current={!isBook ? 'page' : undefined} href={href({}, { lang })}>
                <PiNotebook aria-hidden className="text-xl"/>{t.namn}
              </Link>
              <Link className={navLink(isBook)} aria-current={isBook ? 'page' : undefined} href={href({}, { lang, vis: 'litteratur' })}>
                <PiBooks aria-hidden className="text-xl"/>{t.literature}
              </Link>
            </nav>
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-8 sm:py-8">
        <LookupFocus id={id}/>
        {children}
      </div>
    </main>
    <Footer/>
  </>
}
