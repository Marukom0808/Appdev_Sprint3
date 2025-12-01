USE scns_database;

-- Insert sample user (password is 'password123' hashed)
INSERT IGNORE INTO users (username, email, password) 
VALUES 
('testuser', 'test@example.com', '$2a$12$LQv3c1yqBWVHxkd0L8k7TObMYMZ$2a$12$LQv3c1yqBWVHxkd0L8k7TOSomeHashedPassword');