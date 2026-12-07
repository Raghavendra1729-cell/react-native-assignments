// Temporary Assignment 9 intermediate-checkpoint product data aligned with seeded
// numeric category IDs ('1'..'6'). Removed completely in Assignment 10.
export type Product = {
  id: string;
  categoryId: string;
  name: string;
  price: number;
  quantity: string;
  image: string;
};

export const products: Product[] = [
  {
    id: 'prod-1',
    categoryId: '1',
    name: 'Spiral Ruled Notebook',
    price: 65,
    quantity: '180 pages',
    image:
      'https://images.unsplash.com/photo-1531346878377-a5be20888e57?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'prod-2',
    categoryId: '1',
    name: 'Gel Pen Value Pack',
    price: 120,
    quantity: 'Pack of 10',
    image:
      'https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'prod-3',
    categoryId: '1',
    name: 'Pastel Sticky Notes Set',
    price: 55,
    quantity: '400 sheets',
    image:
      'https://images.unsplash.com/photo-1586281380349-632531db7ed4?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'prod-4',
    categoryId: '1',
    name: 'Neon Highlighter Kit',
    price: 110,
    quantity: 'Set of 5',
    image:
      'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'prod-5',
    categoryId: '2',
    name: 'Masala Kettle Chips',
    price: 35,
    quantity: '75 g pack',
    image:
      'https://images.unsplash.com/photo-1566478989037-eec170784d0b?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'prod-6',
    categoryId: '2',
    name: 'Instant Cup Noodles',
    price: 50,
    quantity: '70 g cup',
    image:
      'https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'prod-7',
    categoryId: '2',
    name: 'Cold Brew Coffee Can',
    price: 85,
    quantity: '250 ml',
    image:
      'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'prod-8',
    categoryId: '2',
    name: 'Roasted Trail Mix',
    price: 140,
    quantity: '150 g pouch',
    image:
      'https://images.unsplash.com/photo-1599599810769-bcde5a160d32?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'prod-9',
    categoryId: '3',
    name: 'Rechargeable Desk Lamp',
    price: 549,
    quantity: '1 unit (USB-C)',
    image:
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'prod-10',
    categoryId: '3',
    name: 'Scientific Calculator',
    price: 899,
    quantity: '240 functions',
    image:
      'https://images.unsplash.com/photo-1587145820266-a5951ee6f620?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'prod-11',
    categoryId: '4',
    name: 'Insulated Steel Bottle',
    price: 499,
    quantity: '750 ml',
    image:
      'https://images.unsplash.com/photo-1523362628745-0c100150b504?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'prod-12',
    categoryId: '4',
    name: 'Leakproof Travel Mug',
    price: 349,
    quantity: '400 ml',
    image:
      'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'prod-13',
    categoryId: '5',
    name: 'Mesh Desk Organizer',
    price: 299,
    quantity: '6 compartments',
    image:
      'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: 'prod-14',
    categoryId: '5',
    name: '4-Socket Extension Board',
    price: 449,
    quantity: '2 m cord',
    image:
      'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=400&q=80',
  },
];
