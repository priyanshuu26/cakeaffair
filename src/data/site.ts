// Brand + contact details for the bakery. Everything here is sample data: replace per client.
export const site = {
  name: 'The Cake Affair by Sakshi',
  shortName: 'The Cake Affair',
  // The wordmark used in the hero, nav, preloader, treat box and footer.
  // `join` is the small italic connector between the words; leave it '' for none.
  // `pre` and `by` are set small around the two main words; leave either '' for none.
  brand: { pre: 'The', first: 'Cake', join: '', second: 'Affair', by: 'by Sakshi' },
  tagline: 'Baked with love',
  offer: ['Custom cakes', 'Premium desserts', 'Eggless', 'Gluten-free', 'Sugar-free options'],
  email: 'thecakeaffairbysakshi@gmail.com', // orders are sent here
  location: 'Ansal Town, Talawali Chanda, Indore, Madhya Pradesh 453771',
  mapUrl: 'https://www.google.com/maps?cid=6070941049589083264',
  ordering: 'Email us to order. Pickup only.',
};

// Website credit shown in the footer small print.
export const credit = { name: 'Priyanshu Buley' };

// Media slots for Google Flow assets. Flip `ready` to true after dropping the file
// into /public/media/. Prompts live in docs/FLOW_PROMPTS.md.
export const media = {
  heroLoop: { ready: true, mp4: '/media/hero-loop.mp4', webm: '/media/hero-loop.webm', poster: '/media/hero-poster.jpg' },
  footerLoop: { ready: false, mp4: '/media/footer-loop.mp4', webm: '/media/footer-loop.webm', poster: '/media/footer-poster.jpg' },
  portrait: { src: '/media/sakshi.webp', alt: 'Sakshi of The Cake Affair, smiling over one shoulder' },
  flavour: {
    classic: { ready: true, src: '/media/flavour-classic.webp', alt: 'A tall chocolate truffle cake with a glossy ganache drip' },
    fruity: { ready: true, src: '/media/flavour-fruity.webp', alt: 'A fresh fruit cream cake crowned with strawberries and blueberries' },
    premium: { ready: true, src: '/media/flavour-premium.webp', alt: 'A Dubai chocolate kunafa cake cut to show the pistachio layer' },
    fusion: { ready: true, src: '/media/flavour-fusion.webp', alt: 'A rasmalai and rose cake decorated with pistachio and rose petals' },
  },
};
