// Brand + contact details for the bakery. Everything here is sample data: replace per client.
export const site = {
  name: 'Bakery Don',
  shortName: 'Bakery Don',
  // The wordmark used in the hero, nav, preloader, treat box and footer.
  // `join` is the small italic connector between the words; leave it '' for none.
  brand: { first: 'Bakery', join: '', second: 'Don' },
  tagline: 'Baked with love',
  offer: ['Custom cakes', 'Premium desserts', 'Eggless', 'Gluten-free', 'Sugar-free options'],
  dmHandle: '@bakerydon',
  dmUrl: 'https://instagram.com/', // placeholder
  email: 'hello@example.com', // placeholder
  phone: '+1 (555) 010-0000', // placeholder
  location: 'Your city', // placeholder
  ordering: 'Message us to order. Pickup only.',
};

// Website credit shown in the footer small print (real details, not placeholders).
export const credit = {
  name: 'Basu Singh',
  email: 'basudps@gmail.com',
  phone: '+91 97704 10370',
  tel: '+919770410370',
};

// Media slots for Google Flow assets. Flip `ready` to true after dropping the file
// into /public/media/. Prompts live in docs/FLOW_PROMPTS.md.
export const media = {
  heroLoop: { ready: true, mp4: '/media/hero-loop.mp4', webm: '/media/hero-loop.webm', poster: '/media/hero-poster.jpg' },
  footerLoop: { ready: false, mp4: '/media/footer-loop.mp4', webm: '/media/footer-loop.webm', poster: '/media/footer-poster.jpg' },
  flavour: {
    classic: { ready: true, src: '/media/flavour-classic.webp', alt: 'A tall chocolate truffle cake with a glossy ganache drip' },
    fruity: { ready: true, src: '/media/flavour-fruity.webp', alt: 'A fresh fruit cream cake crowned with strawberries and blueberries' },
    premium: { ready: true, src: '/media/flavour-premium.webp', alt: 'A Dubai chocolate kunafa cake cut to show the pistachio layer' },
    fusion: { ready: true, src: '/media/flavour-fusion.webp', alt: 'A rasmalai and rose cake decorated with pistachio and rose petals' },
  },
};
