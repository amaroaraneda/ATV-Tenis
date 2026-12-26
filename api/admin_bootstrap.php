<?php
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

$email = strtolower(trim($argv[1] ?? ''));
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || !stream_isatty(STDIN)) {
    fwrite(STDERR, "Usa una terminal interactiva y un correo válido.\n");
    exit(1);
}
require __DIR__ . '/config.php';
$password = bin2hex(random_bytes(20));
$stmt = db()->prepare("INSERT INTO users (email, password_hash, role) VALUES (?, ?, 'admin')");
$stmt->execute([$email, password_hash($password, PASSWORD_DEFAULT)]);
fwrite(STDOUT, "Guarda esta contraseña en tu gestor: " . $password . PHP_EOL);
