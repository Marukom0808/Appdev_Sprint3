const db = require('../config/database');
const bcrypt = require('bcryptjs');

class User {
  // Create users table if not exists
  static async createTable() {
    try {
      const query = `
        CREATE TABLE IF NOT EXISTS users (
          userId INT AUTO_INCREMENT PRIMARY KEY,
          username VARCHAR(50) UNIQUE NOT NULL,
          email VARCHAR(150) UNIQUE NOT NULL,
          password VARCHAR(255) NOT NULL,
          roleId INT DEFAULT 1,
          createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `;
      await db.execute(query);
      console.log('✅ Users table ready');
    } catch (error) {
      console.error('❌ Error creating users table:', error);
    }
  }

  // Create new user
  static async create(userData) {
    try {
      const { username, email, password } = userData;
      
      // Hash password
      const hashedPassword = await bcrypt.hash(password, 12);
      
      const query = `
        INSERT INTO users (username, email, password) 
        VALUES (?, ?, ?)
      `;
      
      const [result] = await db.execute(query, [username, email, hashedPassword]);
      return result;
    } catch (error) {
      throw error;
    }
  }

  // Find user by username
  static async findByUsername(username) {
    try {
      const query = 'SELECT * FROM users WHERE username = ?';
      const [rows] = await db.execute(query, [username]);
      return rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Find user by email
  static async findByEmail(email) {
    try {
      const query = 'SELECT * FROM users WHERE email = ?';
      const [rows] = await db.execute(query, [email]);
      return rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Find user by ID
  static async findById(userId) {
    try {
      const query = 'SELECT userId, username, email, roleId, createdAt FROM users WHERE userId = ?';
      const [rows] = await db.execute(query, [userId]);
      return rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Verify password
  static async verifyPassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }
}

// Initialize table when model is loaded
User.createTable();

module.exports = User;