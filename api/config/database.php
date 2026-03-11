<?php
// api/config/database.php

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
// Tambahkan x-auth-token secara eksplisit di sini
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With, x-auth-token");
// Tangani preflight request dari browser
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    http_response_code(200);
    exit();
}

$host = "localhost";
$db_name = "neo-skul2"; // Pastikan nama DB sesuai yang Anda buat di SQL
$username = "root";          // Default XAMPP
$password = "";              // Default XAMPP kosong

try {
    $conn = new PDO("mysql:host=" . $host . ";dbname=" . $db_name, $username, $password);
    $conn->exec("set names utf8");
} catch(PDOException $exception) {
    echo json_encode(["message" => "Connection error: " . $exception->getMessage()]);
    exit();
}
?>