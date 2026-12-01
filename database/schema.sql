CREATE DATABASE IF NOT EXISTS student_db;
USE student_db;

CREATE TABLE IF NOT EXISTS students (
    id INT AUTO_INCREMENT PRIMARY KEY,
    roll_no VARCHAR(30) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    phone VARCHAR(20),
    gender ENUM('Male', 'Female', 'Other') NOT NULL,
    course VARCHAR(100) NOT NULL,
    semester TINYINT UNSIGNED NOT NULL,
    date_of_birth DATE,
    address VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT IGNORE INTO students
(roll_no, name, email, phone, gender, course, semester, date_of_birth, address)
VALUES
('BCA001', 'Aarav Sharma', 'aarav@example.com', '9876543210', 'Male', 'BCA', 5, '2004-06-15', 'Delhi'),
('BCA002', 'Priya Verma', 'priya@example.com', '9876543211', 'Female', 'BCA', 5, '2004-09-22', 'Jaipur'),
('BCA003', 'Rohan Gupta', 'rohan@example.com', '9876543212', 'Male', 'BCA', 3, '2005-02-10', 'Gurugram');
