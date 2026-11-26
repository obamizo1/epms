<?php
require_once __DIR__ . '/../config/database.php';
setHeaders();
requireSession();

if ($_SERVER['REQUEST_METHOD'] !== 'PUT') {
    jsonResponse(false, 'Method not allowed', null, 405);
}

$body = json_decode(file_get_contents('php://input'), true);

$salaryId  = intval($body['SalaryID']       ?? 0);
$gross     = $body['GrossSalary']    ?? '';
$deduction = $body['TotalDeduction'] ?? 0;
$month     = trim($body['Month']     ?? '');

if (!$salaryId || $gross === '' || empty($month)) {
    jsonResponse(false, 'SalaryID, GrossSalary, and Month are required', null, 400);
}

$pdo = getDB();

// Check record exists
$check = $pdo->prepare("SELECT SalaryID FROM Salary WHERE SalaryID = ?");
$check->execute([$salaryId]);
if (!$check->fetch()) {
    jsonResponse(false, 'Salary record not found', null, 404);
}

$stmt = $pdo->prepare(
    "UPDATE Salary SET GrossSalary = ?, TotalDeduction = ?, Month = ? WHERE SalaryID = ?"
);
$stmt->execute([(float)$gross, (float)$deduction, $month, $salaryId]);

jsonResponse(true, 'Salary record updated successfully');
