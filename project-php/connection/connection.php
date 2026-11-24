<?php
// Local settings stay on this machine; environment variables take precedence.
$localPath = __DIR__ . '/connection.local.php';
$local = is_file($localPath) ? require $localPath : [];
$host = getenv('DB_HOST') ?: ($local['host'] ?? '127.0.0.1');
$port = getenv('DB_PORT') ?: ($local['port'] ?? '3306');
$db = getenv('DB_NAME') ?: ($local['db'] ?? 'elearning_db');
$user = getenv('DB_USER') ?: ($local['user'] ?? 'root');
$pass = getenv('DB_PASSWORD') !== false ? getenv('DB_PASSWORD') : ($local['pass'] ?? '');
$charset = $local['charset'] ?? 'utf8mb4';

$dsn = "mysql:host=$host;port=$port;dbname=$db;charset=$charset";
$options = [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES => false,
];
$pdo = new PDO($dsn, $user, $pass, $options);
$conn = $pdo;
