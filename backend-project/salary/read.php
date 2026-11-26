<?php
require_once __DIR__ . '/../config/database.php';
setHeaders();
requireSession();

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    jsonResponse(false, 'Method not allowed', null, 405);
}

$pdo = getDB();
$stmt = $pdo->query(
    "SELECT s.SalaryID, s.EmployeeNumber, e.FirstName, e.LastName, e.Position,
            d.DepartmentName, s.GrossSalary, s.TotalDeduction, s.NetSalary, s.Month
     FROM Salary s
     JOIN Employee e ON s.EmployeeNumber = e.EmployeeNumber
     JOIN Department d ON e.DepartmentCode = d.DepartmentCode
     ORDER BY s.SalaryID DESC"
);
$salaries = $stmt->fetchAll();

jsonResponse(true, 'Salary records retrieved', $salaries);
