-- ==========================================
-- THE PROFILE ODYSSEY - DATABASE SETUP
-- ==========================================
-- Tạo database nếu chưa tồn tại
CREATE DATABASE IF NOT EXISTS `doan-fe2` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `doan-fe2`;

-- ==========================================
-- BẢNG 1: USERS (Quản lý Admin)
-- ==========================================
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `username` VARCHAR(100) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL,
  `email` VARCHAR(100) NOT NULL UNIQUE,
  `role` ENUM('admin', 'user') DEFAULT 'user',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_username` (`username`),
  INDEX `idx_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- BẢNG 2: MESSAGES (Trạm Bồ Câu - Pigeon Station)
-- ==========================================
CREATE TABLE IF NOT EXISTS `messages` (
  `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL,
  `content` TEXT NOT NULL,
  `status` TINYINT DEFAULT 0 COMMENT '0: Chưa đọc, 1: Đã đọc, 2: Đã phản hồi',
  `notes` TEXT COMMENT 'Ghi chú từ admin',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_status` (`status`),
  INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- BẢNG 3: SKILLS (Xưởng Kỹ Năng - Workshop)
-- ==========================================
CREATE TABLE IF NOT EXISTS `skills` (
  `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `skill_name` VARCHAR(100) NOT NULL,
  `category` VARCHAR(50) NOT NULL COMMENT 'Backend, Frontend, Mobile, DevOps, Testing, etc',
  `proficiency` INT DEFAULT 70 COMMENT 'Mức độ thành thạo: 0-100',
  `description` TEXT,
  `years_of_experience` DECIMAL(3,1) DEFAULT 0.0,
  `icon_url` VARCHAR(255),
  `display_order` INT DEFAULT 0,
  `is_active` BOOLEAN DEFAULT TRUE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_category` (`category`),
  INDEX `idx_proficiency` (`proficiency`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- BẢNG 4: PROJECTS (Thung Lũng Dự Án - Projects Valley)
-- ==========================================
CREATE TABLE IF NOT EXISTS `projects` (
  `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `project_name` VARCHAR(255) NOT NULL,
  `description` TEXT NOT NULL,
  `short_description` VARCHAR(255),
  `technology` VARCHAR(500) COMMENT 'Công nghệ sử dụng (JSON hoặc comma-separated)',
  `image_url` VARCHAR(255),
  `thumbnail_url` VARCHAR(255),
  `github_link` VARCHAR(255),
  `demo_link` VARCHAR(255),
  `status` ENUM('completed', 'in-progress', 'planned') DEFAULT 'completed',
  `start_date` DATE,
  `end_date` DATE,
  `featured` BOOLEAN DEFAULT FALSE,
  `display_order` INT DEFAULT 0,
  `is_active` BOOLEAN DEFAULT TRUE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_status` (`status`),
  INDEX `idx_featured` (`featured`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- BẢNG 5: EDUCATION (Tháp Học Giả - Tower of Knowledge)
-- ==========================================
CREATE TABLE IF NOT EXISTS `education` (
  `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `title` VARCHAR(255) NOT NULL,
  `organization` VARCHAR(255) NOT NULL,
  `field_of_study` VARCHAR(100),
  `degree` VARCHAR(100) COMMENT 'Ví dụ: Bachelor, Associate, Certificate',
  `start_date` DATE,
  `end_date` DATE,
  `gpa` VARCHAR(10),
  `description` TEXT,
  `certificate_url` VARCHAR(255),
  `display_order` INT DEFAULT 0,
  `is_active` BOOLEAN DEFAULT TRUE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_organization` (`organization`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- BẢNG 6: EXPERIENCE (Kinh nghiệm làm việc)
-- ==========================================
CREATE TABLE IF NOT EXISTS `experience` (
  `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `job_title` VARCHAR(255) NOT NULL,
  `company_name` VARCHAR(255) NOT NULL,
  `description` TEXT,
  `start_date` DATE NOT NULL,
  `end_date` DATE,
  `is_current` BOOLEAN DEFAULT FALSE,
  `location` VARCHAR(255),
  `technologies` VARCHAR(500),
  `display_order` INT DEFAULT 0,
  `is_active` BOOLEAN DEFAULT TRUE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_company` (`company_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- BẢNG 7: CONTACT INFO (Thông tin liên hệ)
-- ==========================================
CREATE TABLE IF NOT EXISTS `contact_info` (
  `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `contact_type` VARCHAR(50) NOT NULL COMMENT 'email, phone, github, linkedin, etc',
  `contact_value` VARCHAR(255) NOT NULL,
  `label` VARCHAR(100),
  `is_active` BOOLEAN DEFAULT TRUE,
  `display_order` INT DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_type` (`contact_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- SAMPLE DATA
-- ==========================================

-- Thêm admin user (password: admin123 - đã hash bcrypt)
INSERT INTO `users` (`username`, `email`, `password`, `role`) VALUES 
('admin', 'admin@doan-fe2.local', '$2a$10$YourHashedPasswordHere', 'admin');

-- Thêm các kỹ năng mẫu
INSERT INTO `skills` (`skill_name`, `category`, `proficiency`, `description`, `years_of_experience`, `display_order`) VALUES 
('PHP', 'Backend', 85, 'PHP web development with Laravel framework', 3.5, 1),
('Laravel', 'Backend', 90, 'Full-stack Laravel development', 3.0, 2),
('MySQL', 'Backend', 80, 'Database design and optimization', 3.0, 3),
('JavaScript', 'Frontend', 75, 'Vanilla JS and ES6+', 2.5, 4),
('Vue.js', 'Frontend', 70, 'Vue.js frontend framework', 1.5, 5),
('Three.js', 'Frontend', 60, '3D Graphics with Three.js', 0.5, 6),
('React', 'Frontend', 65, 'React and React hooks', 1.0, 7),
('Bootstrap', 'Frontend', 80, 'CSS Framework', 2.0, 8),
('SQL', 'Backend', 85, 'SQL queries and optimization', 3.0, 9),
('Git', 'DevOps', 75, 'Version control with Git', 2.5, 10),
('Docker', 'DevOps', 60, 'Containerization', 1.0, 11),
('QA Testing', 'Testing', 80, 'Manual and Automated Testing', 2.0, 12);

-- Thêm các dự án mẫu
INSERT INTO `projects` (`project_name`, `short_description`, `description`, `technology`, `status`, `featured`, `display_order`) VALUES 
('The Profile Odyssey', '3D Interactive Portfolio', 'An interactive 3D portfolio website with Three.js and Spline.', 'HTML5, CSS3, JavaScript, Three.js, Spline, Node.js, Express', 'in-progress', TRUE, 1),
('King Fruit - Cho Trái Cây', 'E-commerce Platform', 'A fruit e-commerce platform with payment integration', 'PHP, Laravel, MySQL, Bootstrap, MoMo API', 'completed', TRUE, 2),
('SpendTrack - Money Management', 'Financial Tracker', 'Personal finance management application', 'PHP, Laravel, MySQL, Chart.js', 'completed', FALSE, 3),
('Bank QA Harness', 'Testing Framework', 'Automated QA testing framework for banking systems', 'Java, Selenium, TestNG, BDD', 'completed', FALSE, 4);

-- Thêm học vấn mẫu
INSERT INTO `education` (`title`, `organization`, `field_of_study`, `degree`, `start_date`, `end_date`, `description`, `display_order`) VALUES 
('Information Technology Engineering', 'Cao Đẳng Công Nghệ Thủ Đức (TDC)', 'Information Technology', 'Associate', '2023-09-01', '2026-06-30', 'Currently studying software development', 1),
('Web Development Certification', 'Udemy', 'Web Development', 'Certificate', '2022-01-15', '2022-06-30', 'Full-stack web development course', 2),
('QA Testing Certification', 'ISTQB', 'Software Testing', 'Certificate', '2022-03-01', '2022-08-31', 'QA testing fundamentals', 3);

-- Thêm thông tin liên hệ mẫu
INSERT INTO `contact_info` (`contact_type`, `contact_value`, `label`, `display_order`) VALUES 
('email', 'tonyquyen2020bt@gmail.com', 'Email', 1),
('github', 'https://github.com/tonyvipro', 'GitHub', 2),
('linkedin', 'https://linkedin.com/in/tony-quyen', 'LinkedIn', 3),
('phone', '+84-xxx-xxxx-xxx', 'Phone', 4);

-- ==========================================
-- Tạo Views hữu ích
-- ==========================================

-- View: Danh sách các lời nhắn chưa đọc
CREATE OR REPLACE VIEW `unread_messages` AS
SELECT `id`, `name`, `email`, `created_at` FROM `messages` 
WHERE `status` = 0 
ORDER BY `created_at` DESC;

-- View: Dự án nổi bật
CREATE OR REPLACE VIEW `featured_projects` AS
SELECT * FROM `projects` 
WHERE `featured` = TRUE AND `is_active` = TRUE 
ORDER BY `display_order` ASC;

-- View: Kỹ năng hoạt động
CREATE OR REPLACE VIEW `active_skills` AS
SELECT * FROM `skills` 
WHERE `is_active` = TRUE 
ORDER BY `display_order` ASC;
