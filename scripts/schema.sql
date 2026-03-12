-- ============================================================
-- Construction Management API - Database Schema
-- Run this script to set up the MySQL database
-- ============================================================

-- Create database (run as root if needed)
CREATE DATABASE IF NOT EXISTS construction_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE construction_db;

-- ─── Drop tables in reverse FK order ─────────────────────────────────────────
DROP TABLE IF EXISTS daily_reports;
DROP TABLE IF EXISTS projects;
DROP TABLE IF EXISTS users;

-- ─── USERS TABLE ─────────────────────────────────────────────────────────────
CREATE TABLE users (
  id            INT           NOT NULL AUTO_INCREMENT,
  name          VARCHAR(100)  NOT NULL,
  email         VARCHAR(150)  NOT NULL,
  password_hash VARCHAR(255)  NOT NULL,
  phone         VARCHAR(20)   DEFAULT NULL,
  role          ENUM('admin', 'manager', 'worker') NOT NULL DEFAULT 'worker',
  created_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email),
  INDEX idx_users_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─── PROJECTS TABLE ───────────────────────────────────────────────────────────
CREATE TABLE projects (
  id          INT            NOT NULL AUTO_INCREMENT,
  name        VARCHAR(150)   NOT NULL,
  description TEXT           DEFAULT NULL,
  location    VARCHAR(255)   DEFAULT NULL,
  budget      DECIMAL(15,2)  DEFAULT NULL,
  start_date  DATE           NOT NULL,
  end_date    DATE           NOT NULL,
  status      ENUM('planned', 'active', 'completed') NOT NULL DEFAULT 'planned',
  created_by  INT            NOT NULL,
  created_at  TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  PRIMARY KEY (id),
  INDEX idx_projects_status (status),
  INDEX idx_projects_created_by (created_by),
  INDEX idx_projects_dates (start_date, end_date),
  CONSTRAINT fk_projects_user
    FOREIGN KEY (created_by) REFERENCES users(id)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─── DAILY REPORTS TABLE ──────────────────────────────────────────────────────
CREATE TABLE daily_reports (
  id               INT      NOT NULL AUTO_INCREMENT,
  project_id       INT      NOT NULL,
  user_id          INT      NOT NULL,
  date             DATE     NOT NULL,
  work_description TEXT     NOT NULL,
  weather          VARCHAR(100) DEFAULT NULL,
  worker_count     INT      NOT NULL DEFAULT 0,
  created_at       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  PRIMARY KEY (id),
  INDEX idx_dpr_project_id (project_id),
  INDEX idx_dpr_user_id (user_id),
  INDEX idx_dpr_date (date),
  INDEX idx_dpr_project_date (project_id, date),
  CONSTRAINT fk_dpr_project
    FOREIGN KEY (project_id) REFERENCES projects(id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_dpr_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─── SEED DATA (optional demo data) ──────────────────────────────────────────
-- Note: password below = bcrypt hash of "Admin@123"
INSERT INTO users (name, email, password_hash, phone, role) VALUES
(
  'Super Admin',
  'admin@construction.com',
  '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LeXcS3IG5v5/E6yiO',
  '+91-9876543210',
  'admin'
);

-- Verify setup
SELECT 'Schema created successfully' AS status;
SELECT TABLE_NAME, TABLE_ROWS FROM information_schema.TABLES
WHERE TABLE_SCHEMA = 'construction_db';
