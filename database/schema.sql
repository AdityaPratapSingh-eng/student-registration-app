CREATE DATABASE IF NOT EXISTS student_registration_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE student_registration_db;

CREATE TABLE IF NOT EXISTS students (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  roll_number VARCHAR(30) NOT NULL UNIQUE,
  dob DATE NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  phone VARCHAR(15) NOT NULL,
  gender ENUM('Male', 'Female', 'Other') NOT NULL,
  course VARCHAR(60) NOT NULL,
  semester VARCHAR(20) NOT NULL,
  address TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT INTO students (full_name, roll_number, dob, email, phone, gender, course, semester, address)
VALUES
  ('Aarav Sharma', 'CS2026001', '2005-04-15', 'aarav.sharma@college.edu', '9876543210', 'Male', 'B.Tech CSE', '4th', '12 MG Road, Bengaluru'),
  ('Priya Verma', 'IT2026014', '2005-08-22', 'priya.verma@college.edu', '9812345678', 'Female', 'B.Tech IT', '4th', '45 Civil Lines, Jaipur'),
  ('Rohan Kulkarni', 'BCA2026009', '2006-01-10', 'rohan.k@college.edu', '9765432109', 'Male', 'BCA', '2nd', '88 FC Road, Pune');
