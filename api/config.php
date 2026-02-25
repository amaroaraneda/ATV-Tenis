<?php
declare(strict_types=1);

header("Content-Type: application/json; charset=utf-8");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(204);
    exit;
}

// ⚙️ Configura estas variables en cPanel según tu BD.
$DB_HOST = getenv("ATV_DB_HOST") ?: "localhost";
$DB_NAME = getenv("ATV_DB_NAME") ?: "atv_tenis";
$DB_USER = getenv("ATV_DB_USER") ?: "root";
$DB_PASS = getenv("ATV_DB_PASS") ?: "";

function db(): PDO {
    global $DB_HOST, $DB_NAME, $DB_USER, $DB_PASS;
    static $pdo = null;
    if ($pdo) return $pdo;

    $dsn = "mysql:host={$DB_HOST};dbname={$DB_NAME};charset=utf8mb4";
    $pdo = new PDO($dsn, $DB_USER, $DB_PASS, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
    return $pdo;
}

function json_input(): array {
    $raw = file_get_contents("php://input");
    $data = json_decode($raw ?: "{}", true);
    return is_array($data) ? $data : [];
}

function respond($data, int $code = 200): void {
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function require_auth(): array {
    $token = $_SERVER["HTTP_AUTHORIZATION"] ?? "";
    $token = str_replace("Bearer ", "", $token);
    if (!$token) respond(["error" => "No autorizado"], 401);

    $stmt = db()->prepare("SELECT id, email, role, token_expires_at FROM users WHERE api_token = :token");
    $stmt->execute(["token" => $token]);
    $user = $stmt->fetch();

    if (!$user) respond(["error" => "Token inválido"], 401);
    if ($user["token_expires_at"] && strtotime($user["token_expires_at"]) < time()) {
        respond(["error" => "Token expirado"], 401);
    }
    return $user;
}

function require_admin(): array {
    $user = require_auth();
    if ($user["role"] !== "admin") respond(["error" => "Acceso denegado"], 403);
    return $user;
}

