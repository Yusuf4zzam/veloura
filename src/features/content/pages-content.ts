
export interface InfoSection {
  heading?: string
  paragraphs: string[]
  list?: string[]
}

export interface InfoPageContent {
  title: string
  description: string
  intro: string
  sections: InfoSection[]
  /** Optional extra block (e.g. size charts) rendered after the sections. */
  extra?: 'size-guide'
}


export const INFO_PAGES: Record<string, InfoPageContent> = {
  about: {
    title: 'Our story',
    description: 'Veloura designs fewer, better pieces in natural fibres, made in family-run workshops in Portugal and Italy.',
    intro: 'Veloura is a small contemporary fashion house built on a simple idea: buy less, choose well, wear it for years.',
    sections: [
      { heading: 'How we design', paragraphs: ['We release a small number of pieces each season rather than a constant stream of new styles. Every piece begins with a fabric and a proportion, and is only added once we are sure we would wear it ourselves.'] },
      { heading: 'Where it is made', paragraphs: ['Our knitwear is made in Portugal, our tailoring and leather goods in Italy. We visit each workshop every year and pay fairly for the time good work takes.'] },
      { heading: 'A note on this site', paragraphs: ['Veloura is a fictional brand created for a frontend portfolio project. The products, prices, reviews and orders are demo data, and no real purchases are made. Photography is credited in the project README.'] },
    ],
  },
  'shipping-returns': {
    title: 'Shipping & returns',
    description: 'Delivery options, free shipping threshold and our 30-day returns policy.',
    intro: 'Simple delivery and free returns on every order.',
    sections: [
      { heading: 'Delivery', paragraphs: ['Standard delivery takes 3–5 working days and is free on orders over $200 (otherwise $9). Express delivery (1–2 working days) is $18. Next-day delivery is $28 for orders placed before 2pm.'] },
      { heading: 'Returns', paragraphs: ['You can return unworn items with their tags attached within 30 days of delivery for a full refund. Returns are free. Items marked final sale cannot be returned.'] },
      { heading: 'Demo note', paragraphs: ['This is a demo storefront. Orders are stored in your browser only and nothing is ever shipped.'] },
    ],
  },
  'size-guide': {
    title: 'Size guide',
    description: 'Clothing and footwear size charts for Veloura.',
    intro: 'Find your fit. Measurements are body measurements in centimetres.',
    sections: [],
    extra: 'size-guide',
  },
  'care-guide': {
    title: 'Care guide',
    description: 'How to care for knitwear, linen, leather and suede.',
    intro: 'Natural fibres reward a little care.',
    sections: [
      { heading: 'Knitwear', paragraphs: ['Hand wash cold with a wool detergent and dry flat. Fold rather than hang, and use a fabric shaver to remove any pilling.'] },
      { heading: 'Linen', paragraphs: ['Machine wash cold on a gentle cycle and line dry. Linen softens with every wash and is meant to crease.'] },
      { heading: 'Leather & suede', paragraphs: ['Wipe leather with a dry cloth and condition twice a year. Brush suede regularly and protect it with a spray before first wear.'] },
    ],
  },
  contact: {
    title: 'Contact us',
    description: 'Get in touch with the Veloura customer care team.',
    intro: 'We are here to help, Monday to Friday, 9am–6pm.',
    sections: [
      { heading: 'Customer care', paragraphs: ['Email care@veloura.test or call +1 212 555 0100. We reply within one working day.'] },
      { heading: 'Demo note', paragraphs: ['Veloura is a fictional brand, so these contact details are placeholders and nothing you send will be received.'] },
    ],
  },
  privacy: {
    title: 'Privacy',
    description: 'How the Veloura demo handles your data.',
    intro: 'This demo stores everything locally in your browser.',
    sections: [
      { heading: 'What is stored', paragraphs: ['Your bag, wishlist, demo account, orders and recent searches are saved in your browser’s local storage. Nothing is sent to a real server.'] },
      { heading: 'Payments', paragraphs: ['No real payment details are collected. Card fields accept fictional demo numbers only and card numbers are never stored.'] },
      { heading: 'Clearing your data', paragraphs: ['Use “Demo tools” in the footer to reset everything, or clear this site’s data in your browser settings.'] },
    ],
  },
  terms: {
    title: 'Terms',
    description: 'Terms of use for the Veloura demo storefront.',
    intro: 'Veloura is a portfolio project, not a real shop.',
    sections: [
      { heading: 'Demo use only', paragraphs: ['Products, prices and orders are fictional. Placing an order creates a demo record in your browser and does not result in any purchase, charge or delivery.'] },
      { heading: 'Imagery', paragraphs: ['Photography is provided by Unsplash photographers under the Unsplash License and is used here for illustration.'] },
    ],
  },
}
