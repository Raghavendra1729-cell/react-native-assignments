-- Assignment 7: CampusStore SQL query exercises

-- 1a. List all categories
SELECT id, name, image
FROM public.category
ORDER BY id;

-- 1b. List all products
SELECT id, name, category_id, quantity, price, stock, is_available
FROM public.products
ORDER BY id;

-- 2. List products belonging to one selected category (resolved by name, not hardcoded ID)
SELECT p.id, p.name, p.quantity, p.price
FROM public.products AS p
WHERE p.category_id = (
  SELECT id FROM public.category WHERE name = 'Stationery'
)
ORDER BY p.id;

-- 3. Find products by case-insensitive partial name
SELECT id, name, quantity, price
FROM public.products
WHERE name ILIKE '%bottle%'
ORDER BY price ASC;

-- 4a. List products priced below ₹100
SELECT id, name, quantity, price
FROM public.products
WHERE price < 100
ORDER BY price ASC;

-- 4b. Sort all products by ascending price
SELECT id, name, quantity, price
FROM public.products
ORDER BY price ASC, id ASC;

-- 5. Join products to their category names
SELECT p.id, p.name AS product_name, p.quantity, p.price, c.name AS category_name
FROM public.products AS p
JOIN public.category AS c ON p.category_id = c.id
ORDER BY c.id, p.id;

-- 6. Count products per category, including categories with zero products
SELECT c.id, c.name AS category_name, COUNT(p.id) AS product_count
FROM public.category AS c
LEFT JOIN public.products AS p ON p.category_id = c.id
GROUP BY c.id, c.name
ORDER BY c.id;

-- 7. Targeted UPDATE on a single product's image URL and verification
UPDATE public.products
SET image = 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=400&q=80'
WHERE name = 'Spiral Ruled Notebook'
  AND category_id = (SELECT id FROM public.category WHERE name = 'Stationery')
RETURNING id, name, image;

-- Verify the updated row
SELECT id, name, image
FROM public.products
WHERE name = 'Spiral Ruled Notebook'
  AND category_id = (SELECT id FROM public.category WHERE name = 'Stationery');
