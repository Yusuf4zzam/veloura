// Generates public/og-image.jpg (1200x630) from the local hero photograph.
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = new URL('../', import.meta.url)
const hero = fileURLToPath(new URL('public/images/editorial/hero-1200.webp', root))
const out = fileURLToPath(new URL('public/og-image.jpg', root))

const wordmark = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
    <rect width="1200" height="630" fill="#171717" opacity="0.38"/>
    <text x="72" y="520" fill="#f7f5f0" font-family="Georgia, 'Times New Roman', serif" font-size="84" letter-spacing="22">VELOURA</text>
    <text x="76" y="570" fill="#f7f5f0" font-family="Helvetica, Arial, sans-serif" font-size="26" letter-spacing="5">CONSIDERED FASHION, MADE TO LAST</text>
  </svg>`,
)

await sharp(hero)
  .resize(1200, 630, { fit: 'cover', position: 'attention' })
  .composite([{ input: wordmark }])
  .jpeg({ quality: 82, mozjpeg: true })
  .toFile(out)
console.log('wrote', out)
