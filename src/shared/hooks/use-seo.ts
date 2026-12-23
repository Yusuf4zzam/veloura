import { useEffect } from 'react'

const SITE_NAME = 'Veloura'

interface SeoOptions {
  title?: string
  description?: string
  /** Path (with optional query) used to build the canonical URL. Defaults to the current path without query. */
  canonicalPath?: string
  image?: string
  noindex?: boolean
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attr, key)
    document.head.appendChild(element)
  }
  element.setAttribute('content', content)
}

function upsertCanonical(href: string): void {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!link) {
    link = document.createElement('link')
    link.setAttribute('rel', 'canonical')
    document.head.appendChild(link)
  }
  link.setAttribute('href', href)
}

const DEFAULT_DESCRIPTION =
  'Veloura is a contemporary fashion house for considered wardrobes: tailored outerwear, fine knitwear, linen and leather accessories.'

/** Per-route title, description, Open Graph and canonical metadata. */
export function useSeo({ title, description = DEFAULT_DESCRIPTION, canonicalPath, image = '/og-image.jpg', noindex }: SeoOptions): void {
  useEffect(() => {
    const fullTitle = title ? `${title} — ${SITE_NAME}` : `${SITE_NAME} — Considered fashion, made to last`
    document.title = fullTitle
    const origin = window.location.origin
    const canonical = `${origin}${canonicalPath ?? window.location.pathname}`
    upsertMeta('name', 'description', description)
    upsertMeta('property', 'og:title', fullTitle)
    upsertMeta('property', 'og:description', description)
    upsertMeta('property', 'og:url', canonical)
    upsertMeta('property', 'og:image', image.startsWith('http') ? image : `${origin}${image}`)
    upsertMeta('name', 'twitter:card', 'summary_large_image')
    upsertMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow')
    upsertCanonical(canonical)
  }, [title, description, canonicalPath, image, noindex])
}
