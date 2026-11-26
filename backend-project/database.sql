-- ============================================
-- EPMS - Employee Payroll Management System
-- SmartPark Rwanda - Rubavu District
-- Full Database Script
-- ============================================

CREATE DATABASE IF NOT EXISTS EPMS CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE EPMS;

-- ============================================
-- TABLE: Department
-- ============================================
CREATE TABLE IF NOT EXISTS Department (
    DepartmentCode VARCHAR(10) NOT NULL PRIMARY KEY,
    DepartmentName VARCHAR(100) NOT NULL,
    GrossSalary    DECIMAL(12,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- TABLE: Employee
-- ============================================
CREATE TABLE IF NOT EXISTS Employee (
    EmployeeNumber INT AUTO_INCREMENT PRIMARY KEY,
    FirstName      VARCHAR(100) NOT NULL,
    LastName       VARCHAR(100) NOT NULL,
    Position       VARCHAR(100) NOT NULL,
    Address        VARCHAR(200) NOT NULL,
    Telephone      VARCHAR(20)  NOT NULL,
    Gender         ENUM('Male','Female','Other') NOT NULL,
    HiredDate      DATE NOT NULL,
    DepartmentCode VARCHAR(10)  NOT NULL,
    CONSTRAINT fk_emp_dept FOREIGN KEY (DepartmentCode)
        REFERENCES Department(DepartmentCode)
        ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- TABLE: Salary
-- ============================================
CREATE TABLE IF NOT EXISTS Salary (
    SalaryID       INT AUTO_INCREMENT PRIMARY KEY,
    EmployeeNumber INT NOT NULL,
    GrossSalary    DECIMAL(12,2) NOT NULL,
    TotalDeduction DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    NetSalary      DECIMAL(12,2) GENERATED ALWAYS AS (GrossSalary - TotalDeduction) STORED,
    Month          VARCHAR(20) NOT NULL,
    CONSTRAINT fk_sal_emp FOREIGN KEY (EmployeeNumber)
        REFERENCES Employee(EmployeeNumber)
        ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- TABLE: Users
-- ============================================
CREATE TABLE IF NOT EXISTS Users (
    id       INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- SEED: Departments
-- ============================================
INSERT INTO Department (DepartmentCode, DepartmentName, GrossSalary) VALUES
('CW',   'Carwash',               300000.00),
('ST',   'Stock',                 200000.00),
('MC',   'Mechanic',              450000.00),
('ADMS', 'Administration Staff',  600000.00)
ON DUPLICATE KEY UPDATE DepartmentName = VALUES(DepartmentName);

-- ============================================
-- SEED: Default Admin User
-- Password: admin123  (bcrypt hashed)
-- ============================================
INSERT INTO Users (username, password) VALUES
('admin', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi')
ON DUPLICATE KEY UPDATE username = username;
