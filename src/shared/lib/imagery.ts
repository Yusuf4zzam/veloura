import meta from '@/shared/assets/image-meta.json'

export type ImageKind = 'products' | 'editorial'

interface ImageMeta {
  widths: number[]
  ratio: number
  images: Record<string, { tone: string }>
}
const imageMeta = meta as ImageMeta

export interface ResponsiveImage {
  src: string
  srcSet: string
  tone: string
  width: number
  height: number
}

/**
 * Builds the responsive attributes for an optimised rendition produced by `npm run images`.
 * All renditions share a 4:5 ratio, so the aspect box can be reserved before load.
 */
export function responsiveImage(kind: ImageKind, key: string): ResponsiveImage {
  const widths = imageMeta.widths
  const largest = widths[widths.length - 1] ?? 1200
  const base = `/images/${kind}/${key}`
  return {
    src: `${base}-${largest}.webp`,
    srcSet: widths.map((w) => `${base}-${w}.webp ${w}w`).join(', '),
    tone: imageMeta.images[`${kind}/${key}`]?.tone ?? '#d8ccbc',
    width: largest,
    height: Math.round(largest * imageMeta.ratio),
  }
}
