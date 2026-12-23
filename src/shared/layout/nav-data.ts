import { CATEGORY_META } from '@/features/catalog/taxonomy'
import { CATEGORY_SLUGS, type CategorySlug } from '@/features/catalog/types'

export interface NavGroup {
  label: string
  items: { label: string; to: string }[]
  imageKey: string
  imageAlt: string
  imageCaption: string
  imageTo: string
}

const byGroup = (group: 'clothing' | 'accessories') =>
  CATEGORY_SLUGS.filter((slug: CategorySlug) => CATEGORY_META[slug].group === group).map((slug) => ({
    label: CATEGORY_META[slug].name,
    to: `/shop?category=${slug}`,
  }))

export const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Clothing',
    items: [{ label: 'Shop all clothing', to: '/shop' }, ...byGroup('clothing')],
    imageKey: 'collection-knitwear',
    imageAlt: 'Close detail of a chunky brown knit cardigan',
    imageCaption: 'Knit season',
    imageTo: '/shop?category=knitwear',
  },
  {
    label: 'Accessories',
    items: byGroup('accessories'),
    imageKey: 'collection-outerwear',
    imageAlt: 'Woman in a camel coat in front of a stone arch',
    imageCaption: 'The coat edit',
    imageTo: '/shop?category=outerwear',
  },
]

export const NAV_LINKS = {
  newIn: { label: 'New In', to: '/shop?collection=new-arrivals' },
  bestSellers: { label: 'Best Sellers', to: '/shop?collection=best-sellers' },
  sale: { label: 'Seasonal Edit', to: '/shop?collection=sale' },
}
