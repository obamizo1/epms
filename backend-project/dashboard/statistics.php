<?php
require_once __DIR__ . '/../config/database.php';
setHeaders();
requireSession();

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    jsonResponse(false, 'Method not allowed', null, 405);
}

$pdo = getDB();

$totalEmployees   = $pdo->query("SELECT COUNT(*) FROM Employee")->fetchColumn();
$totalDepartments = $pdo->query("SELECT COUNT(*) FROM Department")->fetchColumn();
$totalSalaryRecs  = $pdo->query("SELECT COUNT(*) FROM Salary")->fetchColumn();
$totalPayroll     = $pdo->query("SELECT COALESCE(SUM(NetSalary), 0) FROM Salary")->fetchColumn();

jsonResponse(true, 'Dashboard statistics retrieved', [
    'totalEmployees'   => (int)$totalEmployees,
    'totalDepartments' => (int)$totalDepartments,
    'totalSalaryRecs'  => (int)$totalSalaryRecs,
    'totalPayroll'     => (float)$totalPayroll,
]);
