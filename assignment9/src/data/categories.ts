// Temporary Assignment 9 intermediate-checkpoint lookup table.
// HomeScreen now fetches categories live from Supabase; CategoryScreen temporarily
// uses these IDs, which match the seeded database (id 2 was taken by a manual insert,
// so the live ids are 1, 3, 4, 5, 6, 7). Assignment 10 removes src/data completely.
import type { Category } from '@/types/category';

export const categories: Category[] = [
  {
    id: '1',
    name: 'Stationery',
    image:
      'https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: '3',
    name: 'Hostel Snacks',
    image:
      'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: '4',
    name: 'Study Gear',
    image:
      'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: '5',
    name: 'Bottles & Flasks',
    image:
      'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: '6',
    name: 'Room Essentials',
    image:
      'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=400&q=80',
  },
  {
    id: '7',
    name: 'Campus Merch',
    image:
      'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=400&q=80',
  },
];
