3 <?php
require_once __DIR__ . '/../config/database.php';
setHeaders();
requireSession();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(false, 'Method not allowed', null, 405);
}

$body = json_decode(file_get_contents('php://input'), true);

$empNum    = intval($body['EmployeeNumber']  ?? 0);
$gross     = $body['GrossSalary']    ?? '';
$deduction = $body['TotalDeduction'] ?? 0;
$month     = trim($body['Month']     ?? '');

if (!$empNum || $gross === '' || empty($month)) {
    jsonResponse(false, 'EmployeeNumber, GrossSalary and Month are required', null, 400);
}

if (!is_numeric($gross) || $gross < 0) {
    jsonResponse(false, 'GrossSalary must be a positive number', null, 400);
}

if (!is_numeric($deduction) || $deduction < 0) {
    jsonResponse(false, 'TotalDeduction must be a non-negative number', null, 400);
}

$pdo = getDB();

// Check employee exists
$emp = $pdo->prepare("SELECT EmployeeNumber FROM Employee WHERE EmployeeNumber = ?");
$emp->execute([$empNum]);
if (!$emp->fetch()) {
    jsonResponse(false, 'Employee not found', null, 400);
}

$stmt = $pdo->prepare(
    "INSERT INTO Salary (EmployeeNumber, GrossSalary, TotalDeduction, Month)
     VALUES (?, ?, ?, ?)"
);
$stmt->execute([$empNum, (float)$gross, (float)$deduction, $month]);

jsonResponse(true, 'Salary record created successfully', ['SalaryID' => $pdo->lastInsertId()], 201);
