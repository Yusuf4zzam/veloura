import { colorOption } from '@/features/catalog/taxonomy'
import type { CategorySlug, Product, SizeGuideKind } from '@/features/catalog/types'
import { ONE_SIZE } from '@/features/catalog/types'
import { buildReviews } from './reviews'

/** Fixed reference date so seeded "new arrivals" and ordering are deterministic. */
const ANCHOR = new Date('2026-12-15T09:00:00Z')
const NEW_WITHIN_DAYS = 30

const CLOTHING = ['XS', 'S', 'M', 'L', 'XL']
const FOOTWEAR = ['37', '38', '39', '40', '41']
const ONE = [ONE_SIZE]

const CARE: Record<CategorySlug, string> = {
  outerwear: 'Dry clean only. Steam to refresh.',
  knitwear: 'Hand wash cold or dry clean. Dry flat.',
  dresses: 'Machine wash cold on a gentle cycle. Cool iron.',
  tops: 'Machine wash cold. Cool iron.',
  trousers: 'Machine wash cold. Line dry.',
  bags: 'Wipe with a soft dry cloth. Store in the dust bag.',
  eyewear: 'Clean with the microfibre cloth provided.',
  footwear: 'Brush with a suede or leather brush. Use a protector spray.',
}

const SIZE_GUIDE: Record<CategorySlug, SizeGuideKind> = {
  outerwear: 'clothing',
  knitwear: 'clothing',
  dresses: 'clothing',
  tops: 'clothing',
  trousers: 'clothing',
  bags: 'none',
  eyewear: 'none',
  footwear: 'footwear',
}

interface Spec {
  slug: string
  name: string
  category: CategorySlug
  /** Dollars. */
  price: number
  /** Original price in dollars when discounted. */
  was?: number
  /** The first colour is the one shown in the photography. */
  colors: string[]
  sizes: string[]
  /** Units per size, aligned with `sizes`. */
  stock: number[]
  daysAgo: number
  sold: number
  featured?: boolean
  description: string
  material: string
  fit: string
  alt: string
  tags: string[]
}

const SPECS: Spec[] = [
  // — Knitwear —
  { slug: 'cloud-rib-jumper', name: 'Cloud Rib Jumper', category: 'knitwear', price: 148, colors: ['Ivory', 'Grey'], sizes: CLOTHING, stock: [6, 9, 12, 7, 3], daysAgo: 9, sold: 412, featured: true, description: 'A generous ribbed jumper with a high funnel neck and dropped shoulders. Spun from a soft cotton-wool blend that holds its shape wash after wash.', material: '60% cotton, 40% merino wool', fit: 'Relaxed, true to size', alt: 'Model pulling a chunky ivory ribbed jumper up over her face against a pale wall', tags: ['jumper', 'sweater', 'rib', 'winter'] },
  { slug: 'cocoa-merino-crewneck', name: 'Cocoa Merino Crewneck', category: 'knitwear', price: 168, colors: ['Cocoa', 'Navy', 'Olive'], sizes: CLOTHING, stock: [4, 8, 10, 6, 2], daysAgo: 52, sold: 355, description: 'Our everyday crewneck in extra-fine merino. Lightweight enough to layer under a coat, with a softly brushed hand.', material: '100% extra-fine merino wool', fit: 'Regular fit', alt: 'Cocoa merino crewneck sweater hanging on a white hanger in soft window light', tags: ['sweater', 'merino', 'crewneck', 'basics'] },
  { slug: 'terracotta-raglan-knit', name: 'Terracotta Raglan Knit', category: 'knitwear', price: 138, was: 172, colors: ['Terracotta', 'Camel'], sizes: CLOTHING, stock: [3, 7, 5, 0, 0], daysAgo: 96, sold: 188, description: 'A hand-finished raglan sweater in a warm clay tone, with a slightly cropped body that sits well over high-waisted trousers.', material: '70% wool, 30% alpaca', fit: 'Slightly cropped, relaxed', alt: 'Terracotta raglan-sleeve knit sweater laid flat on a textured bedspread', tags: ['sweater', 'raglan', 'wool'] },
  { slug: 'halo-mohair-sweater', name: 'Halo Mohair Sweater', category: 'knitwear', price: 215, colors: ['Cream', 'Mauve'], sizes: ['XS', 'S', 'M', 'L'], stock: [5, 6, 4, 2], daysAgo: 6, sold: 241, featured: true, description: 'A cloud-light mohair sweater with balloon sleeves and a fine, feathery halo. Dressy enough for evening, soft enough for every day.', material: '70% kid mohair, 30% silk', fit: 'Oversized, balloon sleeve', alt: 'Cream mohair sweater with balloon sleeves hanging beside a sheer curtain', tags: ['sweater', 'mohair', 'evening'] },
  { slug: 'fair-isle-yoke-cardigan', name: 'Fair Isle Yoke Cardigan', category: 'knitwear', price: 238, colors: ['Burgundy'], sizes: CLOTHING, stock: [2, 4, 6, 3, 1], daysAgo: 14, sold: 167, featured: true, description: 'A heritage-inspired cardigan with a patterned fair isle yoke and horn-effect buttons. Knitted in a dense lambswool for warmth without bulk.', material: '100% lambswool', fit: 'Regular fit', alt: 'Burgundy-brown cardigan with a white fair isle yoke hanging on an iron fence', tags: ['cardigan', 'fair isle', 'lambswool', 'heritage'] },
  { slug: 'ribbed-crop-cardigan', name: 'Ribbed Crop Cardigan', category: 'knitwear', price: 124, was: 156, colors: ['Ivory', 'Grey'], sizes: ['XS', 'S', 'M', 'L'], stock: [8, 11, 9, 4], daysAgo: 70, sold: 276, description: 'A cropped, rib-knit cardigan with a deep V and pearl-effect buttons. Worn open or buttoned, it brings softness to tailored looks.', material: '55% cotton, 45% viscose', fit: 'Cropped, fitted', alt: 'Model in a ribbed white cropped cardigan and tan skirt posing on a seaside rock', tags: ['cardigan', 'cropped', 'rib'] },

  // — Outerwear —
  { slug: 'classic-belted-trench', name: 'Classic Belted Trench', category: 'outerwear', price: 398, colors: ['Stone', 'Black'], sizes: CLOTHING, stock: [4, 7, 8, 5, 2], daysAgo: 4, sold: 530, featured: true, description: 'The Veloura trench: double-breasted, storm-flapped and cut from water-resistant cotton gabardine. A timeless shape with a relaxed, modern line.', material: '100% cotton gabardine, cotton lining', fit: 'Relaxed, mid-thigh length', alt: 'Woman in a stone double-breasted belted trench coat against a warm tan backdrop', tags: ['trench', 'coat', 'rain', 'classic'] },
  { slug: 'camel-overcoat', name: 'Camel Overcoat', category: 'outerwear', price: 520, colors: ['Camel', 'Black'], sizes: CLOTHING, stock: [2, 5, 6, 4, 2], daysAgo: 21, sold: 298, featured: true, description: 'A long, single-breasted overcoat in a brushed wool-cashmere blend. Softly structured shoulders and a clean front keep the silhouette sharp.', material: '80% wool, 20% cashmere', fit: 'Regular, knee length', alt: 'Man in a camel single-breasted overcoat over a rust turtleneck against a blush wall', tags: ['overcoat', 'coat', 'wool', 'cashmere'] },
  { slug: 'tan-wrap-coat', name: 'Tan Wrap Coat', category: 'outerwear', price: 465, colors: ['Tan', 'Ivory'], sizes: ['XS', 'S', 'M', 'L'], stock: [3, 5, 4, 1], daysAgo: 33, sold: 214, description: 'A belted wrap coat in soft double-faced wool. No buttons, no fuss: just a wide lapel and a tie waist that flatters every frame.', material: '90% wool, 10% polyamide', fit: 'Relaxed wrap, mid-calf', alt: 'Woman in a belted tan wrap coat and dark sunglasses against a pale studio wall', tags: ['wrap coat', 'coat', 'wool'] },
  { slug: 'raw-denim-trucker', name: 'Raw Denim Trucker Jacket', category: 'outerwear', price: 188, colors: ['Indigo'], sizes: CLOTHING, stock: [5, 8, 9, 6, 4], daysAgo: 120, sold: 389, description: 'A classic trucker in 12oz Japanese selvedge denim with a contrast corduroy collar. It starts stiff and fades into something personal.', material: '100% cotton selvedge denim', fit: 'Regular fit, cropped length', alt: 'Dark raw-denim trucker jacket with a mustard corduroy collar hanging against a black backdrop', tags: ['denim', 'jacket', 'trucker'] },
  { slug: 'indigo-denim-overshirt', name: 'Indigo Denim Overshirt', category: 'outerwear', price: 142, was: 178, colors: ['Indigo', 'Black'], sizes: CLOTHING, stock: [0, 6, 7, 5, 3], daysAgo: 88, sold: 205, description: 'A garment-washed denim overshirt with chest pockets and a soft collar. Wear it as a light jacket or buttoned up as a shirt.', material: '100% organic cotton denim', fit: 'Relaxed, boxy', alt: 'Man in a washed indigo denim overshirt over a white tee in front of a white minaret', tags: ['denim', 'overshirt', 'jacket'] },
  { slug: 'houndstooth-blazer', name: 'Houndstooth Boyfriend Blazer', category: 'outerwear', price: 295, colors: ['Grey', 'Black'], sizes: CLOTHING, stock: [3, 6, 7, 4, 2], daysAgo: 12, sold: 232, featured: true, description: 'An oversized double-breasted blazer in a heritage houndstooth wool. Half-lined for ease, with softly padded shoulders and horn buttons.', material: '85% wool, 15% polyamide', fit: 'Oversized', alt: 'Model in a grey houndstooth double-breasted blazer over a white shirt with a ribbon tie', tags: ['blazer', 'tailoring', 'wool', 'check'] },
  { slug: 'sand-oversized-blazer', name: 'Sand Oversized Blazer', category: 'outerwear', price: 268, colors: ['Sand'], sizes: ['XS', 'S', 'M', 'L'], stock: [0, 0, 0, 0], daysAgo: 40, sold: 451, description: 'A single-breasted linen-blend blazer with a long, easy line. Unstructured and unlined, it wears like a shirt-jacket.', material: '55% linen, 45% viscose', fit: 'Oversized, longline', alt: 'Woman in a sand oversized blazer posing in soft evening light', tags: ['blazer', 'linen', 'tailoring'] },

  // — Tops —
  { slug: 'poplin-pocket-shirt', name: 'Poplin Pocket Shirt', category: 'tops', price: 118, colors: ['White', 'Sage'], sizes: CLOTHING, stock: [7, 12, 14, 9, 5], daysAgo: 18, sold: 467, featured: true, description: 'A crisp cotton poplin shirt with twin chest pockets and mother-of-pearl buttons. Cut with a slightly boxy body to be worn tucked or loose.', material: '100% organic cotton poplin', fit: 'Relaxed, boxy', alt: 'Model in a white poplin pocket shirt in warm low sunlight, sunglasses hooked at the placket', tags: ['shirt', 'poplin', 'white shirt', 'basics'] },
  { slug: 'oversized-poplin-shirt', name: 'Oversized Poplin Shirt', category: 'tops', price: 128, colors: ['White'], sizes: ['S', 'M', 'L'], stock: [6, 8, 5], daysAgo: 61, sold: 301, description: 'A softly oversized shirt with a dropped shoulder and a long curved hem. Designed to be worn open as a light layer.', material: '100% cotton poplin', fit: 'Oversized', alt: 'Monochrome portrait of a woman in an unbuttoned oversized poplin shirt, arms raised', tags: ['shirt', 'oversized', 'poplin'] },
  { slug: 'fine-rib-mock-neck', name: 'Fine Rib Mock-Neck', category: 'tops', price: 78, colors: ['White', 'Black', 'Cocoa'], sizes: CLOTHING, stock: [10, 14, 16, 12, 8], daysAgo: 150, sold: 512, description: 'A close-fitting mock-neck in fine-gauge ribbed cotton jersey. The quiet layering piece you will reach for most days.', material: '95% cotton, 5% elastane', fit: 'Slim fit', alt: 'Man in a white fine-rib mock-neck top against a dark shutter, one hand in pocket', tags: ['top', 'mock neck', 'rib', 'basics'] },
  { slug: 'ivory-turtleneck', name: 'Ivory Turtleneck', category: 'tops', price: 92, colors: ['Ivory', 'Black'], sizes: CLOTHING, stock: [5, 9, 11, 7, 4], daysAgo: 28, sold: 334, description: 'A fine-knit turtleneck with a rolled collar and a clean, slim body. Warm without bulk and easy under tailoring.', material: '100% extra-fine merino wool', fit: 'Slim fit', alt: 'Close portrait of a man in an ivory turtleneck against a white wall', tags: ['turtleneck', 'merino', 'basics'] },

  // — Trousers —
  { slug: 'ochre-linen-trouser', name: 'Ochre Linen Trouser', category: 'trousers', price: 138, colors: ['Ochre', 'Sand'], sizes: CLOTHING, stock: [4, 8, 9, 6, 3], daysAgo: 11, sold: 258, description: 'Easy washed-linen trousers with a drawstring waist and a gently tapered, cropped leg. Made to be lived in from morning to evening.', material: '100% European flax linen', fit: 'Relaxed, tapered', alt: 'Model in ochre linen drawstring trousers and white trainers', tags: ['trousers', 'linen', 'summer'] },
  { slug: 'sand-wide-leg-trouser', name: 'Sand Wide-Leg Trouser', category: 'trousers', price: 152, colors: ['Sand', 'Black'], sizes: CLOTHING, stock: [5, 9, 12, 8, 4], daysAgo: 25, sold: 392, featured: true, description: 'High-rise wide-leg trousers with an elasticated back waist and a fluid, floor-grazing drape. The most requested cut in our studio.', material: '70% viscose, 30% linen', fit: 'Wide leg, high rise', alt: 'Model seen from behind in a white tee and sand wide-leg trousers', tags: ['trousers', 'wide leg', 'linen blend'] },
  { slug: 'sage-cropped-trouser', name: 'Sage Cropped Trouser', category: 'trousers', price: 128, colors: ['Sage', 'Ivory'], sizes: CLOTHING, stock: [3, 7, 6, 4, 0], daysAgo: 47, sold: 176, description: 'Lightweight cropped trousers in a soft sage, with a tie waist and wide, airy leg.', material: '100% linen', fit: 'Relaxed, cropped', alt: 'Model in sage-green cropped linen trousers with a drawstring waist and white trainers', tags: ['trousers', 'linen', 'cropped'] },
  { slug: 'mauve-cropped-trouser', name: 'Mauve Cropped Trouser', category: 'trousers', price: 108, was: 138, colors: ['Mauve'], sizes: ['XS', 'S', 'M', 'L'], stock: [2, 5, 4, 3], daysAgo: 104, sold: 121, description: 'Cropped linen-blend trousers with a raw, frayed hem and a pull-on waist in a muted mauve.', material: '65% linen, 35% cotton', fit: 'Relaxed, cropped', alt: 'Model in mauve cropped linen trousers with a frayed hem and woven sandals', tags: ['trousers', 'linen', 'cropped'] },
  { slug: 'tobacco-linen-trouser', name: 'Tobacco Linen Trouser', category: 'trousers', price: 138, colors: ['Tobacco', 'Olive'], sizes: CLOTHING, stock: [4, 6, 8, 5, 2], daysAgo: 36, sold: 207, description: 'Straight-leg linen trousers in a deep tobacco brown, with a paperbag waist and a clean tapered ankle.', material: '100% European flax linen', fit: 'Regular, straight leg', alt: 'Model in tobacco-brown linen trousers with a tie waist and white trainers', tags: ['trousers', 'linen', 'straight'] },

  // — Dresses —
  { slug: 'ochre-linen-dress', name: 'Ochre Linen Dress', category: 'dresses', price: 228, colors: ['Ochre', 'Ivory'], sizes: CLOTHING, stock: [3, 6, 7, 4, 2], daysAgo: 7, sold: 318, featured: true, description: 'A relaxed linen dress with tie shoulders and a softly gathered bodice. It softens with every wash and drapes beautifully in the heat.', material: '100% European flax linen', fit: 'Relaxed, midi length', alt: 'Woman reclining in an ochre linen dress with tie shoulders on soft white fabric', tags: ['dress', 'linen', 'summer'] },
  { slug: 'champagne-lace-slip', name: 'Champagne Lace-Trim Slip', category: 'dresses', price: 178, colors: ['Champagne', 'Black'], sizes: ['XS', 'S', 'M', 'L'], stock: [4, 6, 5, 2], daysAgo: 58, sold: 263, description: 'A bias-feel slip dress with adjustable straps and a delicate lace trim at the hem. Wear it solo or layered over a fine-knit tee.', material: '100% recycled satin', fit: 'Fluid, knee length', alt: 'Champagne slip dress with a lace-trimmed hem shown from behind', tags: ['dress', 'slip', 'evening', 'lace'] },
  { slug: 'white-broderie-mini', name: 'White Broderie Mini', category: 'dresses', price: 198, colors: ['White'], sizes: ['XS', 'S', 'M', 'L'], stock: [5, 7, 6, 3], daysAgo: 16, sold: 349, description: 'A romantic mini dress in cotton broderie anglaise with billowing sleeves and a drop-waist skirt.', material: '100% cotton broderie anglaise', fit: 'Loose, mini length', alt: 'Woman in a white broderie mini dress and straw hat dancing in a sunlit field', tags: ['dress', 'broderie', 'summer', 'white'] },
  { slug: 'saffron-chiffon-maxi', name: 'Saffron Chiffon Maxi', category: 'dresses', price: 258, colors: ['Saffron'], sizes: CLOTHING, stock: [2, 4, 5, 3, 1], daysAgo: 3, sold: 142, description: 'A floaty chiffon maxi dress with a halter neck and a layered skirt that moves with you. Fully lined.', material: '100% recycled polyester chiffon', fit: 'Fluid, maxi length', alt: 'Woman in a flowing saffron chiffon maxi dress walking through a sunlit arched passage', tags: ['dress', 'maxi', 'chiffon', 'occasion'] },
  { slug: 'orchid-print-maxi', name: 'Orchid Print Maxi', category: 'dresses', price: 238, was: 298, colors: ['Orchid'], sizes: CLOTHING, stock: [3, 5, 6, 4, 0], daysAgo: 84, sold: 164, description: 'A short-sleeved maxi dress in a delicate ditsy print with a smocked back and a flattering wrap front.', material: '100% viscose', fit: 'Regular, maxi length', alt: 'Woman in an orchid-print maxi dress with short sleeves standing on a sunlit veranda', tags: ['dress', 'maxi', 'print'] },

  // — Bags —
  { slug: 'dove-mini-satchel', name: 'Dove Mini Satchel', category: 'bags', price: 265, colors: ['Dove', 'Black'], sizes: ONE, stock: [14], daysAgo: 24, sold: 190, description: 'A compact satchel in smooth Italian leather, with twin buckle closures and a detachable strap that converts it to a crossbody.', material: 'Italian calf leather, cotton lining', fit: '22 × 17 × 8 cm', alt: 'Dove-grey leather mini satchel with buckle closures on a pale lilac surface', tags: ['bag', 'satchel', 'leather', 'crossbody'] },
  { slug: 'teal-top-handle-bag', name: 'Teal Top-Handle Bag', category: 'bags', price: 310, colors: ['Teal'], sizes: ONE, stock: [0], daysAgo: 66, sold: 227, description: 'A structured envelope bag in pebbled leather with a gold push-lock and a roomy, organised interior.', material: 'Pebbled leather, suede lining', fit: '26 × 19 × 9 cm', alt: 'Teal pebbled-leather top-handle bag with a gold push-lock resting on a stack of books', tags: ['bag', 'top handle', 'leather'] },
  { slug: 'tan-leather-tote', name: 'Tan Leather Tote', category: 'bags', price: 285, colors: ['Tan', 'Black'], sizes: ONE, stock: [11], daysAgo: 8, sold: 436, featured: true, description: 'An unlined vegetable-tanned leather tote that darkens and softens with use. Big enough for a laptop and a change of shoes.', material: 'Vegetable-tanned leather', fit: '38 × 33 × 12 cm', alt: 'Tan vegetable-tanned leather tote bag hanging from a white door', tags: ['bag', 'tote', 'leather', 'work'] },
  { slug: 'cognac-boston-bag', name: 'Cognac Boston Bag', category: 'bags', price: 395, colors: ['Cognac', 'Espresso'], sizes: ONE, stock: [6], daysAgo: 29, sold: 173, description: 'A polished leather boston bag with double top handles, buckled side straps and a detachable shoulder strap.', material: 'Full-grain leather, twill lining', fit: '34 × 22 × 16 cm', alt: 'Cognac leather boston bag with double handles and buckled straps on a white studio floor', tags: ['bag', 'boston', 'leather', 'travel'] },
  { slug: 'espresso-satchel', name: 'Espresso Satchel', category: 'bags', price: 340, colors: ['Espresso'], sizes: ONE, stock: [5], daysAgo: 77, sold: 129, description: 'A structured briefcase satchel in hand-burnished leather, with contrast stitching and brass hardware.', material: 'Hand-burnished leather, cotton lining', fit: '36 × 26 × 10 cm', alt: 'Espresso-brown leather satchel with brass buckles sitting on a wooden stool', tags: ['bag', 'satchel', 'briefcase', 'leather'] },

  // — Eyewear —
  { slug: 'crystal-acetate-sunglasses', name: 'Crystal Acetate Sunglasses', category: 'eyewear', price: 145, colors: ['Crystal', 'Black'], sizes: ONE, stock: [18], daysAgo: 13, sold: 288, description: 'Round sunglasses in clear Italian acetate with warm brown gradient lenses. UV400 protection, supplied with a hard case.', material: 'Italian acetate, CR-39 lenses', fit: 'Lens width 51 mm', alt: 'Clear acetate sunglasses with brown lenses resting on a sunlit deck above the sea', tags: ['sunglasses', 'acetate', 'round'] },
  { slug: 'noir-square-sunglasses', name: 'Noir Square Sunglasses', category: 'eyewear', price: 135, colors: ['Black'], sizes: ONE, stock: [22], daysAgo: 110, sold: 346, description: 'Bold square frames in matte black acetate with near-black lenses. UV400 protection, supplied with a hard case.', material: 'Matte acetate, polarised lenses', fit: 'Lens width 54 mm', alt: 'Matte black square sunglasses on a peach backdrop', tags: ['sunglasses', 'square', 'polarised'] },
  { slug: 'tortoise-cat-eye', name: 'Tortoise Cat-Eye Sunglasses', category: 'eyewear', price: 155, colors: ['Tortoise', 'Black'], sizes: ONE, stock: [9], daysAgo: 5, sold: 154, description: 'Sharp cat-eye frames in hand-polished tortoiseshell acetate. A graceful lift at the corner, finished with metal hinges.', material: 'Hand-polished acetate, metal hinges', fit: 'Lens width 53 mm', alt: 'Tortoiseshell cat-eye sunglasses stacked on a wooden block against a yellow backdrop', tags: ['sunglasses', 'cat-eye', 'tortoiseshell'] },
  { slug: 'gold-aviator', name: 'Gold Aviator Sunglasses', category: 'eyewear', price: 165, was: 195, colors: ['Gold', 'Black'], sizes: ONE, stock: [4], daysAgo: 92, sold: 301, description: 'Lightweight metal aviators with a double bridge and gradient brown lenses. A flattering, enduring silhouette.', material: 'Gold-plated metal, gradient lenses', fit: 'Lens width 58 mm', alt: 'Gold aviator sunglasses with gradient brown lenses on a pale yellow surface', tags: ['sunglasses', 'aviator', 'metal'] },

  // — Footwear —
  { slug: 'suede-ankle-boot', name: 'Suede Ankle Boot', category: 'footwear', price: 248, colors: ['Tan', 'Black'], sizes: FOOTWEAR, stock: [3, 5, 6, 4, 2], daysAgo: 19, sold: 245, description: 'A clean-lined ankle boot in soft Italian suede with a side zip and a stacked block heel. Leather-lined and resoleable.', material: 'Italian suede, leather lining and sole', fit: 'True to size. Heel 4 cm', alt: 'Pair of tan suede ankle boots with a side zip on a white studio floor', tags: ['boots', 'suede', 'ankle'] },
  { slug: 'black-zip-ankle-boot', name: 'Black Zip Ankle Boot', category: 'footwear', price: 232, colors: ['Black'], sizes: FOOTWEAR, stock: [4, 7, 8, 5, 3], daysAgo: 45, sold: 372, description: 'A minimal black leather ankle boot with a double side zip and a low stacked heel. Polished, comfortable and built to be resoled.', material: 'Calf leather, leather lining and sole', fit: 'True to size. Heel 3 cm', alt: 'Black leather ankle boot with a double side zip on a white surface', tags: ['boots', 'leather', 'ankle', 'black'] },
  { slug: 'chestnut-chelsea-boot', name: 'Chestnut Chelsea Boot', category: 'footwear', price: 275, colors: ['Chestnut'], sizes: ['38', '39', '40', '41'], stock: [2, 4, 4, 1], daysAgo: 2, sold: 96, description: 'A refined Chelsea boot in burnished chestnut calf leather with elastic gussets and a pull tab. Goodyear-welted for long life.', material: 'Burnished calf leather, Goodyear welt', fit: 'True to size', alt: 'Pair of chestnut leather Chelsea boots resting on a live-edge wooden plank', tags: ['boots', 'chelsea', 'leather'] },
  { slug: 'black-slouch-boot', name: 'Black Slouch Boot', category: 'footwear', price: 335, colors: ['Black'], sizes: FOOTWEAR, stock: [2, 3, 4, 2, 0], daysAgo: 10, sold: 183, description: 'A slouchy, calf-height boot in buttery black leather with a pointed toe and a sculpted heel. Dramatic, but surprisingly comfortable.', material: 'Nappa leather, leather lining and sole', fit: 'True to size. Heel 6 cm', alt: 'Black leather slouch boots with a pointed toe and sculpted heel against a pale backdrop', tags: ['boots', 'slouch', 'leather', 'evening'] },
]

function buildProduct(spec: Spec, index: number, bestSellerIds: Set<string>): Product {
  const id = `vl-${String(index + 1).padStart(3, '0')}`
  const sizeStock = Object.fromEntries(spec.sizes.map((size, i) => [size, spec.stock[i] ?? 0]))
  const reviews = buildReviews(id, spec.category, index)
  const rating = Math.round((reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length) * 10) / 10
  const createdAt = new Date(ANCHOR.getTime() - spec.daysAgo * 86_400_000).toISOString()
  return {
    id,
    slug: spec.slug,
    name: spec.name,
    category: spec.category,
    price: spec.price * 100,
    ...(spec.was ? { compareAtPrice: spec.was * 100 } : {}),
    description: spec.description,
    details: [
      `Material: ${spec.material}`,
      `Fit: ${spec.fit}`,
      `Care: ${CARE[spec.category]}`,
      `Colour shown: ${spec.colors[0]}`,
    ],
    colors: spec.colors.map(colorOption),
    sizes: spec.sizes,
    sizeGuide: SIZE_GUIDE[spec.category],
    stock: sizeStock,
    images: [
      { key: `${spec.slug}-1`, alt: spec.alt },
      { key: `${spec.slug}-2`, alt: `${spec.name}, close-up detail` },
      { key: `${spec.slug}-3`, alt: `${spec.name}, lower detail view` },
    ],
    rating,
    reviewCount: reviews.length,
    featured: Boolean(spec.featured),
    isNew: spec.daysAgo <= NEW_WITHIN_DAYS,
    bestSeller: bestSellerIds.has(id),
    createdAt,
    unitsSold: spec.sold,
    tags: spec.tags,
  }
}

const bestSellerIds = new Set(
  SPECS.map((spec, i) => ({ id: `vl-${String(i + 1).padStart(3, '0')}`, sold: spec.sold }))
    .sort((a, b) => b.sold - a.sold)
    .slice(0, 8)
    .map((entry) => entry.id),
)

export const SEED_PRODUCTS: Product[] = SPECS.map((spec, i) => buildProduct(spec, i, bestSellerIds))
