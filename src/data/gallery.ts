// "Recent creations" gallery: photos of real commissioned cakes.
// Captions describe the cake only. Swap these per bakery (files in /public/media/gallery/).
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
    id: 'raksha-bandhan',
    src: '/media/gallery/raksha-bandhan.webp', width: 900, height: 1116,
    title: 'Raksha Bandhan',
    caption: 'Chocolate buttercream with kunafa, pistachio and gold pearls, and a real rakhi tied around the cake.',
    alt: 'Chocolate buttercream cake with piped cream borders, pistachio, gold spheres and a Happy Raksha Bandhan topper',
  },
  {
    id: 'superhero-birthday',
    src: '/media/gallery/superhero-birthday.webp', width: 900, height: 1186,
    title: 'A superhero turns five',
    caption: 'Two tiers: a night-time city skyline over a red web, with comic-book toppers and glitter spheres.',
    alt: 'Two-tier red and blue superhero birthday cake with a city skyline, a spider and comic-style toppers',
  },
  {
    id: 'anniversary',
    src: '/media/gallery/anniversary.webp', width: 900, height: 1110,
    title: 'Thirty years together',
    caption: 'Textured white buttercream, gold leaf, gilded roses and crushed pistachio.',
    alt: 'White buttercream anniversary cake with gold roses, red spheres, pistachio and a Happy 30th Anniversary topper',
  },
  {
    id: 'pink-lilac-birthday',
    src: '/media/gallery/kitty-birthday.webp', width: 900, height: 1174,
    title: 'Pink and lilac at six',
    caption: 'Two tiers with disco balls, stars, bows and her favourite characters.',
    alt: 'Two-tier pink and lilac birthday cake with cartoon characters, disco balls, gold spheres and stars',
  },
  {
    id: 'mango-birthday',
    src: '/media/gallery/mango-birthday.webp', width: 900, height: 1064,
    title: 'Mango mirror glaze',
    caption: 'A glossy mango glaze with piped rosettes, pink pearls and paper butterflies.',
    alt: 'Round birthday cake with a shiny mango mirror glaze, cream rosettes, pink pearls and butterflies',
  },
];
