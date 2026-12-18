-- Assignment 7: query exercises

-- 1a. All categories
SELECT id, name, image
FROM public.category
ORDER BY id;

-- 1b. All products
SELECT id, name, category_id, quantity, price, stock, is_available
FROM public.products
ORDER BY id;

-- 2. Products in one category (looked up by name)
SELECT p.id, p.name, p.quantity, p.price
FROM public.products AS p
WHERE p.category_id = (
  SELECT id FROM public.category WHERE name = 'Stationery'
)
ORDER BY p.id;

-- 3. Search by part of the name, ignoring case
SELECT id, name, quantity, price
FROM public.products
WHERE name ILIKE '%bottle%'
ORDER BY price ASC;

-- 4a. Products under Rs 100
SELECT id, name, quantity, price
FROM public.products
WHERE price < 100
ORDER BY price ASC;

-- 4b. All products, cheapest first
SELECT id, name, quantity, price
FROM public.products
ORDER BY price ASC, id ASC;

-- 5. Products with their category name
SELECT p.id, p.name AS product_name, p.quantity, p.price, c.name AS category_name
FROM public.products AS p
JOIN public.category AS c ON p.category_id = c.id
ORDER BY c.id, p.id;

-- 6. Product count per category (LEFT JOIN keeps empty categories)
SELECT c.id, c.name AS category_name, COUNT(p.id) AS product_count
FROM public.category AS c
LEFT JOIN public.products AS p ON p.category_id = c.id
GROUP BY c.id, c.name
ORDER BY c.id;

-- 7. Update the image of one product only
UPDATE public.products
SET image = 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=400&q=80'
WHERE name = 'Spiral Ruled Notebook'
  AND category_id = (SELECT id FROM public.category WHERE name = 'Stationery')
RETURNING id, name, image;

-- Check that row
SELECT id, name, image
FROM public.products
WHERE name = 'Spiral Ruled Notebook'
  AND category_id = (SELECT id FROM public.category WHERE name = 'Stationery');
