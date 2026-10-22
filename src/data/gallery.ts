// "Recent creations" gallery. Sample entries: swap in each bakery's own cake photos
// (put them in /public/media/gallery/ and update src, width and height).
export interface Creation {
  id: string;
  src: string;
  width: number;
  height: number;
  title: string;
  caption: string;
  alt: string;
}

export const creations: Creation[] = [
  {
    id: 'truffle',
    src: '/media/flavour-classic.webp', width: 614, height: 768,
    title: 'Chocolate truffle',
    caption: 'Three chocolate layers, a glossy ganache drip, hazelnut chocolates and gold leaf.',
    alt: 'Tall chocolate cake with a ganache drip, chocolate shards and gold leaf on a gold stand',
  },
  {
    id: 'fruit',
    src: '/media/flavour-fruity.webp', width: 614, height: 768,
    title: 'Summer fruit cream',
    caption: 'Light whipped cream crowned with strawberries, raspberries, blueberries and mango.',
    alt: 'White cream cake topped with fresh berries and mango slices on a gold stand',
  },
  {
    id: 'kunafa',
    src: '/media/flavour-premium.webp', width: 614, height: 768,
    title: 'Pistachio kunafa',
    caption: 'Chocolate sponge, pistachio cream and crisp golden kunafa, cut to show the layers.',
    alt: 'Chocolate and pistachio cake topped with golden kunafa strands, with a slice cut out',
  },
  {
    id: 'rose',
    src: '/media/flavour-fusion.webp', width: 614, height: 768,
    title: 'Saffron and rose',
    caption: 'Saffron cream frosting with dried rose petals, pistachio and almond.',
    alt: 'Pale saffron cream cake decorated with rose petals and pistachios on a gold stand',
  },
];
