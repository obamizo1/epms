<?php
require_once __DIR__ . '/../config/database.php';
setHeaders();

if (session_status() === PHP_SESSION_NONE) session_start();
session_unset();
session_destroy();

jsonResponse(true, 'Logged out successfully');
