
CREATE DATABASE IF NOT EXISTS shopease;
USE shopease;

CREATE TABLE IF NOT EXISTS users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  role ENUM('user', 'admin') DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS products (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(200) NOT NULL,
  description TEXT,
  price DECIMAL(10, 2) NOT NULL,
  image VARCHAR(500),
  category VARCHAR(50) NOT NULL,
  stock INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS cart (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  UNIQUE KEY unique_cart_item (user_id, product_id)
);

CREATE TABLE IF NOT EXISTS orders (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  total DECIMAL(10, 2) NOT NULL,
  status ENUM('pending', 'processing', 'shipped', 'delivered', 'cancelled') DEFAULT 'pending',
  shipping_address TEXT,
  payment_method VARCHAR(50) DEFAULT 'cash',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS order_items (
  id INT PRIMARY KEY AUTO_INCREMENT,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

DELETE FROM order_items;
DELETE FROM orders;
DELETE FROM cart;
DELETE FROM products;
DELETE FROM users WHERE email = 'admin@shopease.com';

INSERT INTO users (name, email, password, role) VALUES 
('Admin User', 'admin@shopease.com', '$2a$10$G8Q8zvqdXH2g2YS6fkAnaua07EI2UWgbgjRvH33dXwVEgEYvd.n/i', 'admin');


INSERT INTO products (name, description, price, image, category, stock) VALUES
('Samsung Galaxy S23', 'Latest Samsung smartphone with advanced features', 59999.00, 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=500', 'Electronics', 50),
('iPhone 14 Pro', 'Apple iPhone with Pro camera system', 129999.00, 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=500', 'Electronics', 30),
('MacBook Pro 14"', 'Powerful laptop for professionals', 199999.00, 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=500', 'Electronics', 20),
('Nike Air Max', 'Comfortable running shoes', 8999.00, 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500', 'Fashion', 100),
('Levi\'s Jeans', 'Classic blue denim jeans', 2999.00, 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=500', 'Fashion', 75),
('Adidas T-Shirt', 'Cotton casual t-shirt', 1499.00, 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500', 'Fashion', 120),
('Sony Headphones', 'Wireless noise-cancelling headphones', 15999.00, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500', 'Electronics', 40),
('Dell Monitor 27"', '4K Ultra HD monitor', 34999.00, 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500', 'Electronics', 25),
('Wooden Dining Table', 'Modern 6-seater dining table', 24999.00, 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=500', 'Home', 15),
('Sofa Set', '3+2 seater comfortable sofa', 49999.00, 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=500', 'Home', 10),
('Coffee Maker', 'Automatic drip coffee maker', 4999.00, 'https://images.unsplash.com/photo-1517668808823-f6c0ff56e6a4?w=500', 'Home', 35),
('Yoga Mat', 'Premium non-slip yoga mat', 1299.00, 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=500', 'Sports', 80),
('Dumbbell Set', 'Adjustable dumbbells 2x10kg', 3499.00, 'https://images.unsplash.com/photo-1576678927484-cc907957088c?w=500', 'Sports', 45),
('Cricket Bat', 'English willow cricket bat', 4999.00, 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=500', 'Sports', 30),
('Football', 'Official size 5 football', 1299.00, 'https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?w=500', 'Sports', 60);


