<?php
require_once __DIR__ . '/../config/database.php';
setHeaders();
requireSession();

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    jsonResponse(false, 'Method not allowed', null, 405);
}

$month  = trim($_GET['month']  ?? '');
$search = trim($_GET['search'] ?? '');

$pdo = getDB();

$sql = "SELECT e.FirstName, e.LastName, e.Position,
               d.DepartmentName, s.GrossSalary, s.TotalDeduction, s.NetSalary, s.Month
        FROM Salary s
        JOIN Employee e ON s.EmployeeNumber = e.EmployeeNumber
        JOIN Department d ON e.DepartmentCode = d.DepartmentCode
        WHERE 1=1";

$params = [];

if (!empty($month)) {
    $sql .= " AND s.Month = ?";
    $params[] = $month;
}

if (!empty($search)) {
    $sql .= " AND (e.FirstName LIKE ? OR e.LastName LIKE ? OR e.Position LIKE ?)";
    $like = "%$search%";
    $params[] = $like;
    $params[] = $like;
    $params[] = $like;
}

$sql .= " ORDER BY s.Month DESC, e.LastName ASC";

$stmt = $pdo->prepare($sql);
$stmt->execute($params);
$records = $stmt->fetchAll();

jsonResponse(true, 'Payroll report retrieved', $records);
