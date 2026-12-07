-- Thirty9 Studio Admin Dashboard & Forms Database Schema
-- Import this file in phpMyAdmin (Database: u411769219_liveweb)

CREATE TABLE IF NOT EXISTS `form_submissions` (
  `id` VARCHAR(64) NOT NULL,
  `form_type` VARCHAR(50) NOT NULL,
  `created_at` VARCHAR(40) NOT NULL,
  `status` VARCHAR(20) NOT NULL DEFAULT 'new',
  `notes` TEXT,
  `email_sent` TINYINT(1) NOT NULL DEFAULT 0,
  `contact_name` VARCHAR(255) NOT NULL DEFAULT '',
  `contact_email` VARCHAR(255) NOT NULL DEFAULT '',
  `contact_phone` VARCHAR(100) NOT NULL DEFAULT '',
  `summary` VARCHAR(500) NOT NULL DEFAULT '',
  `payload_json` LONGTEXT NOT NULL,
  `cv_stored_file` VARCHAR(255) NOT NULL DEFAULT '',
  `cv_file_url` VARCHAR(500) NOT NULL DEFAULT '',
  `cv_pdf_base64` MEDIUMTEXT,
  PRIMARY KEY (`id`),
  INDEX `idx_submissions_form_type` (`form_type`),
  INDEX `idx_submissions_status` (`status`),
  INDEX `idx_submissions_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `admin_users` (
  `id` VARCHAR(64) NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `role` VARCHAR(30) NOT NULL DEFAULT 'editor',
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` VARCHAR(40) NOT NULL,
  `last_login_at` VARCHAR(40) NOT NULL DEFAULT '',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_admin_users_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `admin_sessions` (
  `token` VARCHAR(128) NOT NULL,
  `user_id` VARCHAR(64) NOT NULL,
  `created_at` VARCHAR(40) NOT NULL,
  `expires_at` VARCHAR(40) NOT NULL,
  PRIMARY KEY (`token`),
  INDEX `idx_sessions_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
