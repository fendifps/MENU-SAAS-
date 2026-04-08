-- database/seed.sql
-- Albert Mofongo - Sample Data

-- Restaurant
INSERT INTO restaurants (id, name, slug, address, phone) VALUES
('a1b2c3d4-0000-0000-0000-000000000001', 'Albert Mofongo', 'albert-mofongo', '123 Main St, Hackensack, NJ 07601', '+1 (201) 555-0100')
ON CONFLICT DO NOTHING;

-- Admin user (password: Admin123!)
-- Hash generated with bcrypt rounds=10
INSERT INTO users (restaurant_id, name, email, password_hash, role) VALUES
('a1b2c3d4-0000-0000-0000-000000000001', 'Admin', 'admin@albertmofongo.com', '$2b$10$K7L/glLkN5m.B5DVzIUdw.IB7YXJp.5bj2rqxFZjn0MMb6yFMv4Mu', 'admin')
ON CONFLICT DO NOTHING;

-- Categories
INSERT INTO categories (id, restaurant_id, name, description, icon, sort_order) VALUES
('c0000001-0000-0000-0000-000000000001', 'a1b2c3d4-0000-0000-0000-000000000001', 'Entradas', 'Para comenzar con buen pie', 'mdi:food-appetizer', 1),
('c0000001-0000-0000-0000-000000000002', 'a1b2c3d4-0000-0000-0000-000000000001', 'Platos Fuertes', 'Lo mejor de nuestra cocina', 'mdi:silverware-fork-knife', 2),
('c0000001-0000-0000-0000-000000000003', 'a1b2c3d4-0000-0000-0000-000000000001', 'Bebidas', 'Refrescantes opciones', 'mdi:cup-water', 3),
('c0000001-0000-0000-0000-000000000004', 'a1b2c3d4-0000-0000-0000-000000000001', 'Postres', 'El toque dulce final', 'mdi:cake-variant', 4)
ON CONFLICT DO NOTHING;

-- Menu Items
INSERT INTO menu_items (restaurant_id, category_id, name, description, price, featured, sort_order) VALUES
-- Entradas
('a1b2c3d4-0000-0000-0000-000000000001', 'c0000001-0000-0000-0000-000000000001', 'Tostones con Ajo', 'Plátanos verdes fritos dos veces, servidos con mojo de ajo casero', 8.99, true, 1),
('a1b2c3d4-0000-0000-0000-000000000001', 'c0000001-0000-0000-0000-000000000001', 'Alcapurrias', 'Frituras rellenas de carne molida sazonada, receta de la abuela', 9.99, false, 2),
('a1b2c3d4-0000-0000-0000-000000000001', 'c0000001-0000-0000-0000-000000000001', 'Caldo de Pollo', 'Sopa tradicional con vegetales frescos y pollo deshuesado', 7.99, false, 3),
-- Platos Fuertes
('a1b2c3d4-0000-0000-0000-000000000001', 'c0000001-0000-0000-0000-000000000002', 'Mofongo con Camarones', 'Nuestro plato estrella: plátano machacado con ajo y aceite de oliva, relleno de camarones al ajillo', 22.99, true, 1),
('a1b2c3d4-0000-0000-0000-000000000001', 'c0000001-0000-0000-0000-000000000002', 'Mofongo con Carne Frita', 'Mofongo tradicional relleno de carne de cerdo frita crujiente', 19.99, true, 2),
('a1b2c3d4-0000-0000-0000-000000000001', 'c0000001-0000-0000-0000-000000000002', 'Pernil con Arroz', 'Paleta de cerdo asada por 8 horas con arroz con gandules', 18.99, false, 3),
('a1b2c3d4-0000-0000-0000-000000000001', 'c0000001-0000-0000-0000-000000000002', 'Chuletas Kan Kan', 'Chuleta de cerdo con cuero crujiente, servida con tostones y ensalada', 24.99, true, 4),
('a1b2c3d4-0000-0000-0000-000000000001', 'c0000001-0000-0000-0000-000000000002', 'Pollo Guisado', 'Pollo estofado en salsa criolla con arroz blanco y habichuelas', 16.99, false, 5),
-- Bebidas
('a1b2c3d4-0000-0000-0000-000000000001', 'c0000001-0000-0000-0000-000000000003', 'Piña Colada', 'Bebida tropical con piña y coco, sin alcohol o con ron', 7.99, true, 1),
('a1b2c3d4-0000-0000-0000-000000000001', 'c0000001-0000-0000-0000-000000000003', 'Limonada de Coco', 'Limonada fresca con crema de coco, nuestra especialidad', 5.99, false, 2),
('a1b2c3d4-0000-0000-0000-000000000001', 'c0000001-0000-0000-0000-000000000003', 'Malta Fría', 'Malta bien fría, el clásico de la mesa caribeña', 3.99, false, 3),
-- Postres
('a1b2c3d4-0000-0000-0000-000000000001', 'c0000001-0000-0000-0000-000000000004', 'Flan de Coco', 'Flan cremoso con salsa de caramelo y coco rallado', 6.99, true, 1),
('a1b2c3d4-0000-0000-0000-000000000001', 'c0000001-0000-0000-0000-000000000004', 'Tembleque', 'Pudín de coco puertorriqueño con canela', 5.99, false, 2)
ON CONFLICT DO NOTHING;
