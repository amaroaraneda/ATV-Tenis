<?php
declare(strict_types=1);
require __DIR__ . "/config.php";

$method = $_SERVER["REQUEST_METHOD"];

if ($method === "POST") {
    $payload = json_input();
    $email = strtolower(trim((string)($payload["email"] ?? "")));
    $password = (string)($payload["password"] ?? "");

    if (!$email || !$password) {
        respond(["error" => "Credenciales inválidas"], 400);
    }

    $stmt = db()->prepare("SELECT id, email, password_hash, role FROM users WHERE email = :email LIMIT 1");
    $stmt->execute(["email" => $email]);
    $user = $stmt->fetch();
    if (!$user || !password_verify($password, $user["password_hash"])) {
        respond(["error" => "Credenciales inválidas"], 401);
    }

    $token = bin2hex(random_bytes(32));
    $expiresAt = date("Y-m-d H:i:s", time() + 60 * 60 * 8);
    $update = db()->prepare("UPDATE users SET api_token = :token, token_expires_at = :expires WHERE id = :id");
    $update->execute([
        "token" => $token,
        "expires" => $expiresAt,
        "id" => $user["id"],
    ]);

    respond([
        "token" => $token,
        "expiresAt" => $expiresAt,
        "user" => ["id" => $user["id"], "email" => $user["email"], "role" => $user["role"]],
    ]);
}

if ($method === "DELETE") {
    $user = require_auth();
    $clear = db()->prepare("UPDATE users SET api_token = NULL, token_expires_at = NULL WHERE id = :id");
    $clear->execute(["id" => $user["id"]]);
    respond(["ok" => true]);
}

respond(["error" => "Método no permitido"], 405);

