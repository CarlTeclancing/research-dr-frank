CREATE DATABASE IF NOT EXISTS corece_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE corece_db;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  name VARCHAR(255) DEFAULT 'Admin',
  role ENUM('super_admin', 'admin', 'editor') DEFAULT 'editor',
  permissions JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  token_hash VARCHAR(64) NOT NULL UNIQUE,
  expires_at DATETIME NOT NULL,
  used_at DATETIME NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_password_reset_token_hash (token_hash),
  INDEX idx_password_reset_user_id (user_id)
);

CREATE TABLE IF NOT EXISTS posts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(500) NOT NULL,
  content LONGTEXT NOT NULL,
  excerpt TEXT,
  image LONGTEXT,
  category VARCHAR(100) DEFAULT 'General',
  status ENUM('published', 'draft') DEFAULT 'published',
  author_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS pages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  title VARCHAR(255),
  content LONGTEXT,
  meta_description TEXT,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS contact_messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  subject VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  status ENUM('new', 'read', 'replied') DEFAULT 'new',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS team_members (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  role VARCHAR(255) NOT NULL,
  initials VARCHAR(10) NOT NULL,
  color VARCHAR(7) DEFAULT '#0ea5e9',
  image VARCHAR(500),
  display_order INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS researchers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  title VARCHAR(255) NOT NULL,
  specialization VARCHAR(255),
  image VARCHAR(500),
  about LONGTEXT,
  education JSON,
  research_interests JSON,
  cv_url VARCHAR(500),
  cv_name VARCHAR(255),
  publications JSON,
  projects JSON,
  contributions JSON,
  display_order INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

ALTER TABLE researchers MODIFY COLUMN image LONGTEXT;
ALTER TABLE researchers ADD COLUMN IF NOT EXISTS cv_name VARCHAR(255) AFTER cv_url;

INSERT INTO pages (name, title, content, meta_description) VALUES
  ('home', 'The Architecture of Unbroken Reality',
   '{"hero":{"title":"The Architecture of Unbroken Reality","subtitle":"Continuum Research Center","description":"CoReCe is a pioneering scientific institution dedicated to exploring the fundamental nature of continuous reality. We bridge theoretical frameworks with experimental methodologies to advance humanity''s understanding of the universe at every scale."},"domains":[{"title":"Fundamental Continuum Science","description":"Exploring the mathematical foundations that govern continuous systems across all scales of reality.","icon":"atom"},{"title":"Continuum Engineering","description":"Applying continuum principles to engineer novel solutions for complex real-world challenges.","icon":"cog"},{"title":"Computational Methods","description":"Developing cutting-edge numerical and computational techniques for modeling continuum phenomena.","icon":"cpu"}]}',
   'CoReCe - Pioneering research in continuum science and engineering')
ON DUPLICATE KEY UPDATE name = name;

INSERT INTO pages (name, title, content, meta_description) VALUES
  ('about', 'About CoReCe',
   '{"vision":"To be the world''s foremost center for continuum research, unlocking the hidden architecture of reality through rigorous scientific inquiry and transformative innovation.","mission":"We advance human knowledge by investigating the continuous nature of physical systems and translate our discoveries into technologies that benefit society.","values":[{"title":"Scientific Rigor","description":"We uphold the highest standards of research integrity and methodological precision."},{"title":"Intellectual Courage","description":"We pursue unconventional ideas and challenge established paradigms when evidence demands it."},{"title":"Collaborative Spirit","description":"We believe breakthrough discoveries emerge from diverse minds working toward shared goals."}]}',
   'Learn about CoReCe''s vision, mission, and core values')
ON DUPLICATE KEY UPDATE name = name;

INSERT INTO team_members (name, role, initials, color, display_order) VALUES
  ('Dr. Elena Marchetti', 'Director, Fundamental Continuum Science', 'EM', '#0ea5e9', 1),
  ('Prof. Kai Nakamura', 'Head of Continuum Engineering', 'KN', '#16a34a', 2),
  ('Dr. Sofia Reyes', 'Lead, Computational Methods', 'SR', '#7c3aed', 3),
  ('Dr. Amir Hassan', 'Senior Research Fellow', 'AH', '#ea580c', 4)
ON DUPLICATE KEY UPDATE display_order = display_order;
