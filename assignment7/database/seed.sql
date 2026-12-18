-- Assignment 7: seed data (6 categories, 18 products)
--
-- I added 'Stationery' by hand in the Table Editor first, then ran this file.
-- ON CONFLICT and WHERE NOT EXISTS skip rows that already exist,
-- so nothing gets inserted twice.

-- 1. Categories
INSERT INTO public.category (name, image)
VALUES
  ('Stationery',       'https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?auto=format&fit=crop&w=400&q=80'),
  ('Hostel Snacks',    'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=400&q=80'),
  ('Study Gear',       'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=400&q=80'),
  ('Bottles & Flasks', 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=400&q=80'),
  ('Room Essentials',  'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=400&q=80'),
  ('Campus Merch',     'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=400&q=80')
ON CONFLICT (name) DO NOTHING;

-- 2. Products. category_id is looked up from the category name, not typed in.
--    Counts: Stationery 5, Hostel Snacks 5, Study Gear 3, Bottles & Flasks 3,
--    Room Essentials 2, Campus Merch 0 (kept empty on purpose for testing).
--    Images are Unsplash photos.
INSERT INTO public.products (name, category_id, quantity, price, image, stock, is_available)
SELECT v.name, c.id, v.quantity, v.price, v.image, v.stock, true
FROM (
  VALUES
    -- Stationery (5)
    ('Stationery', 'Spiral Ruled Notebook',    '180 pages',        65.00,  'https://images.unsplash.com/photo-1531346878377-a5be20888e57?auto=format&fit=crop&w=400&q=80', 42),
    ('Stationery', 'Gel Pen Value Pack',       'Pack of 10',      120.00,  'https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?auto=format&fit=crop&w=400&q=80', 30),
    ('Stationery', 'Pastel Sticky Notes Set',  '400 sheets',       55.00,  'https://images.unsplash.com/photo-1586281380349-632531db7ed4?auto=format&fit=crop&w=400&q=80', 50),
    ('Stationery', 'Neon Highlighter Kit',     'Set of 5',        110.00,  'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?auto=format&fit=crop&w=400&q=80', 25),
    ('Stationery', 'Graph Pad & Geometry Set', '100 sheets + kit', 95.00,  'https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=400&q=80', 18),

    -- Hostel Snacks (5)
    ('Hostel Snacks', 'Masala Kettle Chips',     '75 g pack',      35.00,  'https://images.unsplash.com/photo-1566478989037-eec170784d0b?auto=format&fit=crop&w=400&q=80', 60),
    ('Hostel Snacks', 'Instant Cup Noodles',     '70 g cup',       50.00,  'https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?auto=format&fit=crop&w=400&q=80', 45),
    ('Hostel Snacks', 'Cold Brew Coffee Can',    '250 ml',         85.00,  'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=400&q=80', 28),
    ('Hostel Snacks', 'Roasted Trail Mix',       '150 g pouch',   140.00,  'https://images.unsplash.com/photo-1599599810769-bcde5a160d32?auto=format&fit=crop&w=400&q=80', 22),
    ('Hostel Snacks', 'Dark Chocolate Oat Bar',  '45 g bar',       40.00,  'https://images.unsplash.com/photo-1511381939415-e44015466834?auto=format&fit=crop&w=400&q=80', 55),

    -- Study Gear (3)
    ('Study Gear', 'Rechargeable Desk Lamp',   '1 unit (USB-C)',  549.00,  'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=400&q=80', 12),
    ('Study Gear', 'Scientific Calculator',    '240 functions',   899.00,  'https://images.unsplash.com/photo-1587145820266-a5951ee6f620?auto=format&fit=crop&w=400&q=80', 15),
    ('Study Gear', 'Foldable Laptop Stand',    'Aluminum alloy',  699.00,  'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=400&q=80', 10),

    -- Bottles & Flasks (3)
    ('Bottles & Flasks', 'Insulated Steel Bottle', '750 ml',       499.00, 'https://images.unsplash.com/photo-1523362628745-0c100150b504?auto=format&fit=crop&w=400&q=80', 20),
    ('Bottles & Flasks', 'Leakproof Travel Mug',   '400 ml',       349.00, 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=400&q=80', 16),
    ('Bottles & Flasks', 'Sipper Sports Bottle',   '1 L BPA-free', 249.00, 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=400&q=80', 24),

    -- Room Essentials (2)
    ('Room Essentials', 'Mesh Desk Organizer',      '6 compartments', 299.00, 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=400&q=80', 19),
    ('Room Essentials', '4-Socket Extension Board', '2 m cord',       449.00, 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=400&q=80', 14)
) AS v(category_name, name, quantity, price, image, stock)
JOIN public.category AS c ON c.name = v.category_name
WHERE NOT EXISTS (
  SELECT 1
  FROM public.products AS existing
  WHERE existing.name = v.name
    AND existing.category_id = c.id
);

-- Row counts
SELECT COUNT(*) AS total_categories FROM public.category;
SELECT COUNT(*) AS total_products FROM public.products;
