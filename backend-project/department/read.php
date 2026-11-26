<?php
require_once __DIR__ . '/../config/database.php';
setHeaders();
requireSession();

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    jsonResponse(false, 'Method not allowed', null, 405);
}

$pdo = getDB();
$stmt = $pdo->query("SELECT * FROM Department ORDER BY DepartmentName ASC");
$departments = $stmt->fetchAll();

jsonResponse(true, 'Departments retrieved', $departments);
