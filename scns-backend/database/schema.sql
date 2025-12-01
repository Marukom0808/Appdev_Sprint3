-- Create database
CREATE DATABASE IF NOT EXISTS scns_database;
USE scns_database;

-- Create users table
CREATE TABLE IF NOT EXISTS users (
    userId INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    roleId INT DEFAULT 1,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Optional: Create roles table if you need roles
CREATE TABLE IF NOT EXISTS roles (
    roleId INT AUTO_INCREMENT PRIMARY KEY,
    roleName VARCHAR(50) NOT NULL
);

-- Insert default roles
INSERT IGNORE INTO roles (roleId, roleName) VALUES (1, 'user');
INSERT IGNORE INTO roles (roleId, roleName) VALUES (2, 'admin');