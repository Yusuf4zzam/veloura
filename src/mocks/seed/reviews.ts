import type { CategorySlug, Review } from '@/features/catalog/types'

const AUTHORS = ['Amelia R.', 'Noor K.', 'Julien M.', 'Sofia L.', 'Hana T.', 'Marcus B.', 'Elena V.', 'Priya S.', 'Tomás G.', 'Claire D.', 'Yara A.', 'Oliver W.']

const TITLES = ['Exactly what I hoped for', 'Beautifully made', 'Worth every penny', 'My new favourite', 'Lovely quality', 'Fits perfectly', 'A little loose, but lovely', 'Elegant and easy to wear']

const BODIES: Record<CategorySlug, string[]> = {
  outerwear: [
    'The cut is excellent and it layers well over knitwear. The fabric feels substantial without being heavy.',
    'Great shoulders and a flattering length. I have worn it nearly every day since it arrived.',
    'The finishing is far better than I expected at this price. Buttons, lining and seams are all neat.',
  ],
  knitwear: [
    'Incredibly soft and it has not pilled after several wears. The shape is relaxed but not sloppy.',
    'Lovely weight for layering. The colour is true to the photos and it washes well by hand.',
    'The knit feels luxurious. I sized up for a slouchier fit and it is perfect.',
  ],
  dresses: [
    'It moves beautifully and the fabric is lovely against the skin. I received compliments the first time I wore it.',
    'Lightweight and comfortable, easy to dress up or down. The length is just right.',
    'Pretty detailing and a flattering shape. The lining is a thoughtful touch.',
  ],
  tops: [
    'A wardrobe staple. The fabric has a lovely crispness and the fit is exactly as described.',
    'Clean lines and a good weight. It has not lost its shape in the wash.',
    'Versatile and well cut. I bought a second one in another colour.',
  ],
  trousers: [
    'So comfortable and the drape is wonderful. They look polished without trying too hard.',
    'The linen softens beautifully. The waist is easy and the leg is flattering.',
    'Great length and a lovely colour. They crease a little, as linen does, and I love that.',
  ],
  bags: [
    'The leather is gorgeous and the hardware feels solid. It holds a surprising amount.',
    'Beautifully constructed and it smells wonderful. I expect it to age very well.',
    'Perfect size for everyday. The interior is well organised and the strap is comfortable.',
  ],
  eyewear: [
    'Light on the face and the lenses are crisp. The case is a nice touch.',
    'Flattering shape and a quality feel. They have not slipped once while walking.',
    'Looks far more expensive than it is. Comfortable for all-day wear.',
  ],
  footwear: [
    'Comfortable straight out of the box and the leather feels premium. Sizing is accurate.',
    'A beautiful shape that goes with everything. The sole feels durable and well made.',
    'Elegant and surprisingly easy to walk in. I would happily buy another pair.',
  ],
}

/** Deterministic, seed-based review generator so catalogue data is stable between reloads. */
export function buildReviews(productId: string, category: CategorySlug, index: number): Review[] {
  const count = 3 + (index % 3)
  const bodies = BODIES[category]
  return Array.from({ length: count }, (_, i) => {
    const seed = index * 7 + i * 3
    const rating = [5, 5, 4, 5, 4, 3, 5, 4][seed % 8] ?? 5
    const month = 1 + ((seed + 2) % 11)
    const day = 1 + ((seed * 5) % 27)
    return {
      id: `${productId}-r${i + 1}`,
      productId,
      author: AUTHORS[(seed + i) % AUTHORS.length] ?? 'Verified buyer',
      rating,
      title: TITLES[(seed + 1) % TITLES.length] ?? 'Lovely',
      body: bodies[(seed + i) % bodies.length] ?? bodies[0] ?? '',
      date: `2026-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}T10:00:00Z`,
      verified: seed % 5 !== 0,
    }
  })
}
