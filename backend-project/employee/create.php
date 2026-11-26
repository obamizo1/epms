<?php
require_once __DIR__ . '/../config/database.php';
setHeaders();
requireSession();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(false, 'Method not allowed', null, 405);
}

$body = json_decode(file_get_contents('php://input'), true);

$firstName      = trim($body['FirstName']      ?? '');
$lastName       = trim($body['LastName']       ?? '');
$position       = trim($body['Position']       ?? '');
$address        = trim($body['Address']        ?? '');
$telephone      = trim($body['Telephone']      ?? '');
$gender         = trim($body['Gender']         ?? '');
$hiredDate      = trim($body['HiredDate']      ?? '');
$departmentCode = trim($body['DepartmentCode'] ?? '');

if (empty($firstName) || empty($lastName) || empty($position) || empty($address) ||
    empty($telephone) || empty($gender) || empty($hiredDate) || empty($departmentCode)) {
    jsonResponse(false, 'All fields are required', null, 400);
}

$allowedGenders = ['Male', 'Female', 'Other'];
if (!in_array($gender, $allowedGenders)) {
    jsonResponse(false, 'Invalid gender value', null, 400);
}

$pdo = getDB();

// Validate department exists
$dept = $pdo->prepare("SELECT DepartmentCode FROM Department WHERE DepartmentCode = ?");
$dept->execute([$departmentCode]);
if (!$dept->fetch()) {
    jsonResponse(false, 'Department not found', null, 400);
}

$stmt = $pdo->prepare(
    "INSERT INTO Employee (FirstName, LastName, Position, Address, Telephone, Gender, HiredDate, DepartmentCode)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
);
$stmt->execute([$firstName, $lastName, $position, $address, $telephone, $gender, $hiredDate, $departmentCode]);

jsonResponse(true, 'Employee created successfully', ['EmployeeNumber' => $pdo->lastInsertId()], 201);
