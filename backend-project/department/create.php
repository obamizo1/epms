<?php
require_once __DIR__ . '/../config/database.php';
setHeaders();
requireSession();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(false, 'Method not allowed', null, 405);
}

$body = json_decode(file_get_contents('php://input'), true);

$deptCode = trim($body['DepartmentCode'] ?? '');
$deptName = trim($body['DepartmentName'] ?? '');
$gross    = $body['GrossSalary'] ?? '';

if (empty($deptCode) || empty($deptName) || $gross === '') {
    jsonResponse(false, 'All fields are required', null, 400);
}

if (!is_numeric($gross) || $gross < 0) {
    jsonResponse(false, 'GrossSalary must be a positive number', null, 400);
}

$pdo = getDB();

// Check duplicate
$check = $pdo->prepare("SELECT DepartmentCode FROM Department WHERE DepartmentCode = ?");
$check->execute([$deptCode]);
if ($check->fetch()) {
    jsonResponse(false, 'Department code already exists', null, 409);
}

$stmt = $pdo->prepare("INSERT INTO Department (DepartmentCode, DepartmentName, GrossSalary) VALUES (?, ?, ?)");
$stmt->execute([$deptCode, $deptName, (float)$gross]);

jsonResponse(true, 'Department created successfully', ['DepartmentCode' => $deptCode], 201);
