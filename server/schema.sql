CREATE DATABASE IF NOT EXISTS student_management;
USE student_management;

CREATE TABLE IF NOT EXISTS students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id VARCHAR(20) NOT NULL UNIQUE,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  phone VARCHAR(30) DEFAULT '',
  department VARCHAR(100) NOT NULL,
  year_of_study ENUM('1st Year', '2nd Year', '3rd Year', '4th Year', 'Graduate') NOT NULL DEFAULT '1st Year',
  gpa DECIMAL(3, 2) DEFAULT 0.00,
  status ENUM('Active', 'Inactive', 'Graduated', 'On Leave') NOT NULL DEFAULT 'Active',
  enrollment_date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Sample seed data
INSERT IGNORE INTO students (student_id, first_name, last_name, email, phone, department, year_of_study, gpa, status, enrollment_date) VALUES
('STU-1001', 'Aarav', 'Sharma', 'aarav.sharma@university.edu', '+1-555-0101', 'Computer Science', '3rd Year', 3.85, 'Active', '2024-09-01'),
('STU-1002', 'Maya', 'Patel', 'maya.patel@university.edu', '+1-555-0102', 'Data Science', '2nd Year', 3.92, 'Active', '2025-09-01'),
('STU-1003', 'Liam', 'OConnor', 'liam.oconnor@university.edu', '+1-555-0103', 'Electrical Engineering', '4th Year', 3.45, 'Active', '2023-09-01'),
('STU-1004', 'Sofia', 'Martinez', 'sofia.martinez@university.edu', '+1-555-0104', 'Mechanical Engineering', '1st Year', 3.70, 'Active', '2026-09-01'),
('STU-1005', 'Noah', 'Kim', 'noah.kim@university.edu', '+1-555-0105', 'Computer Science', 'Graduate', 3.95, 'Graduated', '2022-09-01');

