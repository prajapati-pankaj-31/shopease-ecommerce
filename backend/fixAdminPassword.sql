-- Fix Admin Password
-- Run this script to update the admin user password
-- Password: admin123

USE shopease;

-- Update admin user password
UPDATE users 
SET password = '$2a$10$G8Q8zvqdXH2g2YS6fkAnaua07EI2UWgbgjRvH33dXwVEgEYvd.n/i'
WHERE email = 'admin@shopease.com';

-- If admin user doesn't exist, create it
INSERT INTO users (name, email, password, role) 
SELECT 'Admin User', 'admin@shopease.com', '$2a$10$G8Q8zvqdXH2g2YS6fkAnaua07EI2UWgbgjRvH33dXwVEgEYvd.n/i', 'admin'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'admin@shopease.com');

-- Verify the admin user
SELECT id, name, email, role FROM users WHERE email = 'admin@shopease.com';


