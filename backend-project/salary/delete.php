<?php
require_once __DIR__ . '/../config/database.php';
setHeaders();
requireSession();

if ($_SERVER['REQUEST_METHOD'] !== 'DELETE') {
    jsonResponse(false, 'Method not allowed', null, 405);
}

$body = json_decode(file_get_contents('php://input'), true);
$salaryId = intval($body['SalaryID'] ?? $_GET['SalaryID'] ?? 0);

if (!$salaryId) {
    jsonResponse(false, 'SalaryID is required', null, 400);
}

$pdo = getDB();

$check = $pdo->prepare("SELECT SalaryID FROM Salary WHERE SalaryID = ?");
$check->execute([$salaryId]);
if (!$check->fetch()) {
    jsonResponse(false, 'Salary record not found', null, 404);
}

$stmt = $pdo->prepare("DELETE FROM Salary WHERE SalaryID = ?");
$stmt->execute([$salaryId]);

jsonResponse(true, 'Salary record deleted successfully');
