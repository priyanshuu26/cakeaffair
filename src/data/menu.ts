// Menu content transcribed from the client's printed menus (docs/brief/).

export interface FlavourFamily {
  id: 'classic' | 'fruity' | 'premium' | 'fusion';
  name: string;
  tagline: string;
  flavours: string[];
}

export const flavourFamilies: FlavourFamily[] = [
  {
    id: 'classic',
    name: 'Classic & Signature',
    tagline: 'Timeless flavours, always a good idea',
    flavours: [
      'Vanilla', 'Chocolate', 'Marble', 'Red Velvet', 'Coffee Cappuccino', 'Black Forest',
      'White Forest', 'Butterscotch', 'Butter Pecan', 'Caramel Fudge', 'Chocolate Truffle',
      'Triple Chocolate', 'Chocolate Salted Caramel', 'Chocolate Brownie', 'Cookie Dough',
      'Biscoff', 'Nutella', 'Oreo Crunch', 'Ferrero Rocher', 'Pistachio', 'Peanut Butter',
      'Funfetti', 'Carrot', 'Coconut', 'Spice Cake',
    ],
  },
  {
    id: 'fruity',
    name: 'Fresh & Fruity',
    tagline: 'Bursting with natural goodness',
    flavours: [
      'Fresh Fruit Cream', 'Strawberry', 'Pineapple', 'Mango', 'Raspberry', 'Blueberry',
      'Mixed Berry', 'Passion Fruit', 'Guava', 'Orange Cranberry', 'Lemon Vanilla',
      'Lemon Raspberry', 'Lemon Mango Berry Bliss', 'Lemon Poppy Seed', 'Piña Colada',
    ],
  },
  {
    id: 'premium',
    name: 'Premium & Trending',
    tagline: 'Modern flavours for sweeter tomorrows',
    flavours: [
      'Dubai Chocolate Kunafa', 'Pistachio Tiramisu', 'Chocolate Tiramisu', 'Italian Tiramisu',
      'Mango Biscoff Bliss', 'Nutella Hazelnut Chocolate', 'Tuxedo Cake', 'Roasted Almond',
      'Almond Cream', 'Matcha', 'Kesar Pista',
    ],
  },
  {
    id: 'fusion',
    name: 'Indian Fusion',
    tagline: 'A taste of tradition in every slice',
    flavours: [
      'Rasmalai & Rose', 'Gulab Jamun', 'Jalebi Rabri', 'Espresso Rasgulla & Toasted Crumble',
      'Shahi Motichoor', 'Milk Cake', 'Mango Lassi', 'Kaju Katli', 'Kesar Pista with Gulab Jamun',
      'Gajar Halwa', 'Raj Bhog', 'Falooda', 'Paan', 'Dry Fruit', 'Baklava',
    ],
  },
];

export const partyTreats: string[] = [
  'Shooter Cups', 'No-Bake Cheesecake Cups', 'Chocolate Pistachio Kunafa Cups', 'Cake Pops',
  'Cookies', 'Donuts', 'Macarons', 'Bomboloni', 'Cone Cakes', 'Cakesicles',
  'Chocolate-Covered Strawberries', 'Chocolate-Covered Pretzels', 'Chocolate-Covered Rice Crispy Treats',
];

// Order-form option lists (mirrors docs/brief/custom-cake-order-form.png)
export const orderOptions = {
  contact: ['Text', 'Call', 'Email'],
  cakeType: ['Round', 'Square', 'Heart', 'Tiered', 'Sheet', 'Other'],
  frosting: ['Whipped Cream', 'Buttercream', 'Ganache', 'Other'],
  dietary: ['Eggless', 'Gluten-Free', 'Vegan', 'Sugar-Free', 'Nut-Free'],
  addOns: [
    'Cupcakes', 'Shooter Cups', 'Cake Pops', 'Cakesicles', 'Cookies', 'Macarons', 'Donuts',
    'Chocolate Strawberries', 'Chocolate Pretzels',
  ],
};
