<?php
declare(strict_types=1);
require __DIR__ . "/config.php";

$email = strtolower(trim($_GET["email"] ?? ""));
$password = (string)($_GET["password"] ?? "");

if (!$email || !$password) {
    respond(["error" => "Email y password requeridos"], 400);
}

$hash = password_hash($password, PASSWORD_DEFAULT);

$stmt = db()->prepare("SELECT id FROM users WHERE email = :email LIMIT 1");
$stmt->execute(["email" => $email]);
$existing = $stmt->fetch();

if ($existing) {
    $upd = db()->prepare("UPDATE users SET password_hash = :hash, role = 'admin' WHERE email = :email");
    $upd->execute(["hash" => $hash, "email" => $email]);
    respond(["ok" => true, "message" => "Admin actualizado"]);
}

$ins = db()->prepare("INSERT INTO users (email, password_hash, role) VALUES (:email, :hash, 'admin')");
$ins->execute(["email" => $email, "hash" => $hash]);
respond(["ok" => true, "message" => "Admin creado"]);

