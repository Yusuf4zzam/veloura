/**
 * Image pipeline.
 *
 * 1. Downloads the original Unsplash photos listed in images.manifest.json
 *    into .cache/originals (skipped when already present).
 * 2. Produces responsive WebP renditions in public/images/<kind>/.
 *    Every rendition is a 4:5 crop so cards, galleries and the hero never shift layout.
 *    Product photos get two extra "detail" crops (zoomed regions of the same photograph)
 *    so the gallery always shows the same garment.
 * 3. Writes src/shared/assets/image-meta.json with intrinsic sizes and a dominant
 *    "tone" colour that is used as the image background while it loads.
 *
 * Usage: npm run images
 */
import { mkdir, readFile, writeFile, access } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const manifest = JSON.parse(await readFile(join(root, 'scripts/images.manifest.json'), 'utf8'))
const cache = join(root, '.cache/originals')
const WIDTHS = [480, 800, 1200]
const RATIO = 5 / 4 // height / width

const exists = (p) => access(p).then(() => true, () => false)

async function download(photo) {
  const file = join(cache, `${photo}.jpg`)
  if (await exists(file)) return file
  const url = `https://images.unsplash.com/photo-${photo}?w=1600&q=85&fm=jpg&fit=max`
  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(90_000) })
      if (res.ok) {
        await writeFile(file, Buffer.from(await res.arrayBuffer()))
        return file
      }
    } catch {
      // timeout or network error: retry below
    }
  }
  throw new Error(`Download failed for ${photo}`)
}

/** Runs `worker` over `items` with a fixed number of concurrent workers. */
async function pool(items, size, worker) {
  const queue = [...items]
  await Promise.all(
    Array.from({ length: size }, async () => {
      for (let item = queue.shift(); item; item = queue.shift()) await worker(item)
    }),
  )
}

/** Region of the original to crop for each gallery view (fractions of width/height). */
const VIEWS = [
  { suffix: '1', region: null },
  { suffix: '2', region: { zoom: 0.68, cx: 0.5, cy: 0.42 } },
  { suffix: '3', region: { zoom: 0.58, cx: 0.5, cy: 0.7 } },
]

async function render(inputPath, outDir, outKey, region) {
  const img = sharp(inputPath).rotate()
  const { width, height } = await img.metadata()
  let pipeline = img
  if (region) {
    const w = Math.round(width * region.zoom)
    const h = Math.round(height * region.zoom)
    const left = Math.min(width - w, Math.max(0, Math.round(width * region.cx - w / 2)))
    const top = Math.min(height - h, Math.max(0, Math.round(height * region.cy - h / 2)))
    pipeline = sharp(await img.extract({ left, top, width: w, height: h }).toBuffer())
  }
  let tone = '#d8ccbc'
  for (const w of WIDTHS) {
    const h = Math.round(w * RATIO)
    const buf = await pipeline
      .clone()
      .resize(w, h, { fit: 'cover', position: region ? 'centre' : sharp.strategy.attention })
      .webp({ quality: 78, effort: 5 })
      .toBuffer()
    await writeFile(join(outDir, `${outKey}-${w}.webp`), buf)
    if (w === WIDTHS[0]) {
      const { dominant } = await sharp(buf).stats()
      tone = `#${[dominant.r, dominant.g, dominant.b].map((c) => c.toString(16).padStart(2, '0')).join('')}`
    }
  }
  return tone
}

await mkdir(cache, { recursive: true })
await pool([...manifest.products, ...manifest.editorial], 4, (item) => download(item.photo))
const meta = {}
const credits = []

for (const [kind, items] of [['products', manifest.products], ['editorial', manifest.editorial]]) {
  const outDir = join(root, 'public/images', kind)
  await mkdir(outDir, { recursive: true })
  for (const item of items) {
    const original = await download(item.photo)
    const views = kind === 'products' ? VIEWS : [VIEWS[0]]
    for (const view of views) {
      const outKey = kind === 'products' ? `${item.key}-${view.suffix}` : item.key
      const tone = await render(original, outDir, outKey, view.region)
      meta[`${kind}/${outKey}`] = { tone }
    }
    credits.push({ key: item.key, kind, by: item.by, url: `https://unsplash.com/photos/${item.photo.split('-').slice(-1)[0]}` })
    console.log('✓', kind, item.key)
  }
}

await mkdir(join(root, 'src/shared/assets'), { recursive: true })
await writeFile(join(root, 'src/shared/assets/image-meta.json'), JSON.stringify({ widths: WIDTHS, ratio: RATIO, images: meta }, null, 2))
await writeFile(join(root, 'public/images/CREDITS.json'), JSON.stringify({ license: manifest.license, credits }, null, 2))
console.log(`Done: ${Object.keys(meta).length} images`)
