<?php
require_once __DIR__ . '/../config/database.php';
setHeaders();
requireSession();

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    jsonResponse(false, 'Method not allowed', null, 405);
}

$pdo = getDB();
$stmt = $pdo->query(
    "SELECT e.EmployeeNumber, e.FirstName, e.LastName, e.Position, e.Address,
            e.Telephone, e.Gender, e.HiredDate, e.DepartmentCode, d.DepartmentName
     FROM Employee e
     JOIN Department d ON e.DepartmentCode = d.DepartmentCode
     ORDER BY e.EmployeeNumber DESC"
);
$employees = $stmt->fetchAll();

jsonResponse(true, 'Employees retrieved', $employees);
