-- MySQL Schema for Customer CRM
-- Run this on your MySQL database to create the required tables

USE abdulali_cdata;

-- Create customers table
CREATE TABLE IF NOT EXISTS customers (
  id VARCHAR(20) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  phone VARCHAR(50) NOT NULL,
  email VARCHAR(255) DEFAULT '',
  fb VARCHAR(255) DEFAULT '',
  city VARCHAR(100) DEFAULT '',
  division VARCHAR(100) DEFAULT '',
  orders TEXT,
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME DEFAULT NULL,
  INDEX idx_phone (phone),
  INDEX idx_createdAt (createdAt DESC),
  INDEX idx_city (city),
  INDEX idx_division (division)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert sample data (optional)
INSERT INTO customers (id, name, phone, email, fb, city, division, orders, createdAt, updatedAt)
VALUES (
  'sample1',
  'Ahmed Hassan',
  '03001234567',
  'ahmed@example.com',
  'ahmed.hassan',
  'Karachi',
  'Sindh',
  '[{"id":"1-1","product":"Product A","status":"Interested","followup":"2025-01-01T00:00:00.000Z","notes":"Interested in buying","added":"2024-12-25T00:00:00.000Z"}]',
  NOW(),
  NOW()
)
ON DUPLICATE KEY UPDATE name=name;
