-- Fix MySQL Authentication for Prisma
-- Run this in MySQL Workbench or MySQL Command Line Client

-- Create database if it doesn't exist
CREATE DATABASE IF NOT EXISTS haystudyante;

-- Option 1: Update existing user's authentication method
ALTER USER 'user'@'localhost' IDENTIFIED WITH mysql_native_password BY 'Mathmathh8';

-- Option 2: Or create a new user with correct authentication (uncomment if preferred)
-- DROP USER IF EXISTS 'haystudyante_user'@'localhost';
-- CREATE USER 'haystudyante_user'@'localhost' IDENTIFIED WITH mysql_native_password BY 'Mathmathh8';
-- GRANT ALL PRIVILEGES ON haystudyante.* TO 'haystudyante_user'@'localhost';

-- Apply changes
FLUSH PRIVILEGES;

-- Verify the user's authentication plugin
SELECT user, host, plugin FROM mysql.user WHERE user IN ('user', 'haystudyante_user', 'root');
