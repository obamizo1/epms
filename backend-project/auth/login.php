<?php
require_once __DIR__ . '/../config/database.php';
setHeaders();

if (session_status() === PHP_SESSION_NONE) session_start();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(false, 'Method not allowed', null, 405);
}

$body = json_decode(file_get_contents('php://input'), true);
$username = trim($body['username'] ?? '');
$password = trim($body['password'] ?? '');

if (empty($username) || empty($password)) {
    jsonResponse(false, 'Username and password are required', null, 400);
}

$pdo = getDB();
$stmt = $pdo->prepare("SELECT id, username, password FROM Users WHERE username = ? LIMIT 1");
$stmt->execute([$username]);
$user = $stmt->fetch();

if (!$user || !password_verify($password, $user['password'])) {
    jsonResponse(false, 'Invalid username or password', null, 401);
}

// Regenerate session ID for security
session_regenerate_id(true);
$_SESSION['user_id']  = $user['id'];
$_SESSION['username'] = $user['username'];

jsonResponse(true, 'Login successful', [
    'id'       => $user['id'],
    'username' => $user['username'],
]);
