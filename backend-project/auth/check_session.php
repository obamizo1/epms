<?php
require_once __DIR__ . '/../config/database.php';
setHeaders();

if (session_status() === PHP_SESSION_NONE) session_start();

if (!empty($_SESSION['user_id'])) {
    jsonResponse(true, 'Session active', [
        'id'       => $_SESSION['user_id'],
        'username' => $_SESSION['username'],
    ]);
} else {
    jsonResponse(false, 'No active session', null, 401);
}
