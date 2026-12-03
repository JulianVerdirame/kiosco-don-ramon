DROP DATABASE IF EXISTS kiosco;
CREATE DATABASE kiosco CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE kiosco;

-- 1. Tabla de Usuarios
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(100) NOT NULL,
    role ENUM('admin', 'empleado') NOT NULL DEFAULT 'empleado',
    active BOOLEAN NOT NULL DEFAULT TRUE
);

-- 2. Tabla de Categorías
CREATE TABLE categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description VARCHAR(255)
);

-- 3. Tabla de Proveedores
CREATE TABLE providers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE
);

-- 4. Tabla de Productos
CREATE TABLE products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description VARCHAR(255),
    price DECIMAL(10, 2) NOT NULL CHECK (price >= 0),
    stock INT NOT NULL DEFAULT 0 CHECK (stock >= 0),
    min_stock INT NOT NULL DEFAULT 5 CHECK (min_stock >= 0),
    category_id INT NOT NULL,
    provider_id INT NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    image VARCHAR(255) DEFAULT 'coca-cola.jpg',
    CONSTRAINT fk_products_category FOREIGN KEY (category_id) REFERENCES categories(id),
    CONSTRAINT fk_products_provider FOREIGN KEY (provider_id) REFERENCES providers(id)
);

-- 5. Tabla de Ventas (Cabecera)
CREATE TABLE sales (
    id INT AUTO_INCREMENT PRIMARY KEY,
    employee_id INT NOT NULL,
    date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    total DECIMAL(10, 2) NOT NULL CHECK (total >= 0),
    CONSTRAINT fk_sales_employee FOREIGN KEY (employee_id) REFERENCES users(id)
);

-- 6. Tabla de Detalle de Ventas (Items)
CREATE TABLE sale_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    sale_id INT NOT NULL,
    product_id INT NOT NULL,
    product_name VARCHAR(100) NOT NULL,
    quantity INT NOT NULL CHECK (quantity > 0),
    unit_price DECIMAL(10, 2) NOT NULL CHECK (unit_price >= 0),
    subtotal DECIMAL(10, 2) NOT NULL CHECK (subtotal >= 0),
    CONSTRAINT fk_items_sale FOREIGN KEY (sale_id) REFERENCES sales(id) ON DELETE CASCADE,
    CONSTRAINT fk_items_product FOREIGN KEY (product_id) REFERENCES products(id)
);

-- Datos iniciales
INSERT INTO users (id, username, password, name, role, active) VALUES
(1, 'admin', '1234', 'Administrador', 'admin', TRUE),
(2, 'user1', '1234', 'Usuario 1', 'empleado', TRUE),
(3, 'user2', '1234', 'Usuario 2', 'empleado', FALSE),
(4, 'user3', '1234', 'Usuario 3', 'empleado', TRUE);

INSERT INTO categories (id, name, description) VALUES
(1, 'Bebidas', 'Productos líquidos y refrescantes'),
(2, 'Cervezas', 'Bebidas derivadas del alcohol'),
(3, 'Alimentos', 'Productos comestibles'),
(4, 'Limpieza', 'Productos de aseo y desinfección'),
(5, 'Lácteos', 'Productos derivados de la leche'),
(6, 'Fiambres', 'Productos derivados de carnes procesadas, embutidos y carnes frías'),
(7, 'Cigarrillos', 'Artículos derivados del tabaco, incluyendo cigarrillos de diversas marcas y presentaciones');

INSERT INTO providers (id, name, phone, email) VALUES
(1, 'Lucas Salvarrey', '112233445', 'lucas@email.com'),
(2, 'Javier Solis', '115551234', 'javier@email.com'),
(3, 'Julian Verdirame', '115025678', 'julian@email.com');

INSERT INTO products (id, name, description, price, stock, min_stock, category_id, provider_id, active, image) VALUES
(1, 'Coca Cola 2.25L', 'Bebida gaseosa Coca-Cola 2.25 litros', 3500.00, 20, 5, 1, 1, TRUE, 'cocacola.jpg'),
(2, 'Heineken Lata 473ml', 'Cerveza Heineken en lata de 473 ml', 2000.00, 25, 5, 2, 2, TRUE, 'hei.webp'),
(3, 'Magistral Grande', 'Detergente Magistral 750 ml', 3000.00, 15, 5, 4, 3, TRUE, 'magistral.jpg'),
(4, 'Manteca Tonadita 200g', 'Manteca Tonadita presentación 200g', 2600.00, 15, 5, 3, 3, TRUE, 'manteca.webp'),
(5, 'Queso Cremoso Tregar', 'Queso cremoso por kilo', 5800.00, 12, 5, 5, 2, TRUE, 'queso.webp'),
(6, 'Marlboro Ks', 'Cigarrillos Marlboro paquete 20 unidades', 5100.00, 15, 5, 7, 1, TRUE, 'malboro.webp'),
(7, 'Red Point Ks', 'Cigarrillos Red Point paquete 20 unidades', 2000.00, 25, 5, 7, 2, TRUE, 'red.webp'),
(8, 'Caramelos Billiken', 'Caramelos surtidos', 500.00, 4, 5, 3, 3, TRUE, 'caramelos.webp'),
(9, 'Chupetín Pico Dulce', 'Chupetín clásico', 300.00, 3, 5, 3, 3, TRUE, 'chupetin.webp'),
(10, 'Alfajor Jorgito', 'Alfajor dulce de leche', 400.00, 2, 5, 3, 2, TRUE, 'alfajor.webp');

INSERT INTO sales (id, employee_id, date, total) VALUES
(1, 2, '2026-11-06 14:30:00', 21600.00),
(3, 3, '2026-11-19 14:30:00', 7400.00);

INSERT INTO sale_items (sale_id, product_id, product_name, quantity, unit_price, subtotal) VALUES
(1, 1, 'Coca Cola 2.25L', 2, 3500.00, 7000.00),
(1, 2, 'Heineken Lata 473ml', 4, 2000.00, 8000.00),
(1, 4, 'Manteca Tonadita 200g', 1, 2600.00, 2600.00),
(1, 7, 'Red Point Ks', 2, 2000.00, 4000.00),
(3, 1, 'Coca Cola 2.25L', 2, 3500.00, 7000.00),
(3, 10, 'Alfajor Jorgito', 1, 400.00, 400.00);

