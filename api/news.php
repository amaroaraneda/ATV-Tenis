<?php
declare(strict_types=1);
require __DIR__ . "/config.php";

$method = $_SERVER["REQUEST_METHOD"];

if ($method === "GET") {
    $stmt = db()->query("SELECT id, title, summary, content, image_url, published_at, created_at, updated_at FROM news ORDER BY published_at DESC, id DESC");
    $items = $stmt->fetchAll();
    respond($items);
}

if ($method === "POST") {
    require_admin();
    $payload = json_input();
    $title = trim((string)($payload["title"] ?? ""));
    $summary = trim((string)($payload["summary"] ?? ""));
    $content = trim((string)($payload["content"] ?? ""));
    $image = trim((string)($payload["image_url"] ?? ""));
    $published = (string)($payload["published_at"] ?? date("Y-m-d"));

    if (!$title) respond(["error" => "Título requerido"], 400);

    $stmt = db()->prepare("INSERT INTO news (title, summary, content, image_url, published_at) VALUES (:title, :summary, :content, :image, :published)");
    $stmt->execute([
        "title" => $title,
        "summary" => $summary,
        "content" => $content,
        "image" => $image,
        "published" => $published,
    ]);
    respond(["id" => (int)db()->lastInsertId()], 201);
}

if ($method === "PUT") {
    require_admin();
    $payload = json_input();
    $id = (int)($payload["id"] ?? 0);
    if ($id <= 0) respond(["error" => "ID inválido"], 400);

    $fields = ["title", "summary", "content", "image_url", "published_at"];
    $set = [];
    $params = ["id" => $id];
    foreach ($fields as $field) {
        if (array_key_exists($field, $payload)) {
            $set[] = "$field = :$field";
            $params[$field] = $payload[$field];
        }
    }
    if (!$set) respond(["error" => "Nada que actualizar"], 400);

    $sql = "UPDATE news SET " . implode(", ", $set) . " WHERE id = :id";
    $stmt = db()->prepare($sql);
    $stmt->execute($params);
    respond(["ok" => true]);
}

if ($method === "DELETE") {
    require_admin();
    $payload = json_input();
    $id = (int)($payload["id"] ?? 0);
    if ($id <= 0) respond(["error" => "ID inválido"], 400);

    $stmt = db()->prepare("DELETE FROM news WHERE id = :id");
    $stmt->execute(["id" => $id]);
    respond(["ok" => true]);
}

respond(["error" => "Método no permitido"], 405);

