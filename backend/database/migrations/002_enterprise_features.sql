-- Migration 002: Enterprise Features (Audit Logs, School Settings, Permissions, Notifications, Backups)

-- 1. Audit Logs ("Yaa wax beddelay?")
CREATE TABLE IF NOT EXISTS `audit_logs` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT DEFAULT NULL,
  `username` VARCHAR(100) NOT NULL,
  `role` VARCHAR(50) NOT NULL,
  `action` ENUM('CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'BACKUP', 'RESTORE', 'PERMISSION_CHANGE', 'MIGRATION') NOT NULL,
  `entity_type` VARCHAR(80) NOT NULL,
  `entity_id` VARCHAR(64) DEFAULT NULL,
  `summary` VARCHAR(255) DEFAULT NULL,
  `old_values` JSON DEFAULT NULL,
  `new_values` JSON DEFAULT NULL,
  `ip_address` VARCHAR(64) DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_audit_entity` (`entity_type`, `entity_id`),
  INDEX `idx_audit_user` (`username`, `created_at`),
  INDEX `idx_audit_action` (`action`, `created_at`)
) ENGINE=InnoDB;

-- 2. School Settings
CREATE TABLE IF NOT EXISTS `school_settings` (
  `id` INT PRIMARY KEY DEFAULT 1,
  `school_name` VARCHAR(180) NOT NULL DEFAULT 'Dugsi Academy',
  `school_motto` VARCHAR(255) DEFAULT 'Aqoon, Anshax & Horumar',
  `phone` VARCHAR(50) DEFAULT '+252 61 5000000',
  `email` VARCHAR(150) DEFAULT 'info@dugsiacademy.edu',
  `address` VARCHAR(255) DEFAULT 'Maka Al-Mukarama Road, Mogadishu, Somalia',
  `currency` VARCHAR(16) DEFAULT 'USD',
  `currency_symbol` VARCHAR(8) DEFAULT '$',
  `logo_text` VARCHAR(8) DEFAULT 'DA',
  `attendance_pass_rate` INT DEFAULT 75,
  `grading_scale` JSON DEFAULT NULL,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 3. Granular Role Permissions Matrix
CREATE TABLE IF NOT EXISTS `role_permissions` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `role` ENUM('admin', 'teacher', 'parent', 'student') NOT NULL,
  `module` VARCHAR(80) NOT NULL,
  `can_view` TINYINT(1) NOT NULL DEFAULT 0,
  `can_create` TINYINT(1) NOT NULL DEFAULT 0,
  `can_edit` TINYINT(1) NOT NULL DEFAULT 0,
  `can_delete` TINYINT(1) NOT NULL DEFAULT 0,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `uniq_role_module` (`role`, `module`)
) ENGINE=InnoDB;

-- 4. Notifications & Announcements
CREATE TABLE IF NOT EXISTS `notifications` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT DEFAULT NULL,
  `target_role` ENUM('all', 'admin', 'teacher', 'parent', 'student') NOT NULL DEFAULT 'all',
  `title` VARCHAR(180) NOT NULL,
  `message` TEXT NOT NULL,
  `type` ENUM('info', 'success', 'warning', 'urgent') NOT NULL DEFAULT 'info',
  `link` VARCHAR(180) DEFAULT NULL,
  `is_read` TINYINT(1) NOT NULL DEFAULT 0,
  `created_by` VARCHAR(100) DEFAULT 'System',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_notif_role_read` (`target_role`, `is_read`, `created_at`)
) ENGINE=InnoDB;

-- 5. Backup History
CREATE TABLE IF NOT EXISTS `backup_history` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `filename` VARCHAR(180) NOT NULL,
  `size_bytes` BIGINT NOT NULL DEFAULT 0,
  `tables_count` INT NOT NULL DEFAULT 0,
  `records_count` INT NOT NULL DEFAULT 0,
  `created_by` VARCHAR(100) NOT NULL DEFAULT 'admin',
  `status` ENUM('completed', 'restored', 'failed') NOT NULL DEFAULT 'completed',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Seed default school settings
INSERT IGNORE INTO `school_settings` (`id`, `school_name`, `school_motto`, `phone`, `email`, `address`, `currency`, `currency_symbol`, `logo_text`, `attendance_pass_rate`)
VALUES (1, 'Dugsi Academy', 'Aqoon, Anshax & Horumar', '+252 61 5000000', 'info@dugsiacademy.edu', 'Maka Al-Mukarama Road, Mogadishu, Somalia', 'USD', '$', 'DA', 75);

-- Seed default RBAC permissions
INSERT IGNORE INTO `role_permissions` (`role`, `module`, `can_view`, `can_create`, `can_edit`, `can_delete`) VALUES
('admin', 'students', 1, 1, 1, 1),
('admin', 'teachers', 1, 1, 1, 1),
('admin', 'classes', 1, 1, 1, 1),
('admin', 'attendance', 1, 1, 1, 1),
('admin', 'examinations', 1, 1, 1, 1),
('admin', 'fees', 1, 1, 1, 1),
('admin', 'parents', 1, 1, 1, 1),
('admin', 'timetable', 1, 1, 1, 1),
('admin', 'reports', 1, 1, 1, 1),
('admin', 'settings', 1, 1, 1, 1),
('teacher', 'students', 1, 0, 0, 0),
('teacher', 'classes', 1, 0, 0, 0),
('teacher', 'attendance', 1, 1, 1, 0),
('teacher', 'examinations', 1, 1, 1, 0),
('teacher', 'timetable', 1, 0, 0, 0),
('teacher', 'reports', 1, 0, 0, 0),
('parent', 'students', 1, 0, 0, 0),
('parent', 'attendance', 1, 0, 0, 0),
('parent', 'examinations', 1, 0, 0, 0),
('parent', 'fees', 1, 0, 0, 0);
