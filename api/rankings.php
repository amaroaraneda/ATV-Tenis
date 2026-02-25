<?php
declare(strict_types=1);
require __DIR__ . "/config.php";

$method = $_SERVER["REQUEST_METHOD"];

if ($method === "GET") {
    $stmt = db()->query("SELECT gender, category, position, name, points FROM rankings ORDER BY gender, category, position ASC");
    $rows = $stmt->fetchAll();
    $data = ["male" => [], "female" => []];
    foreach ($rows as $row) {
        $gender = $row["gender"];
        $category = $row["category"];
        if (!isset($data[$gender][$category])) {
            $data[$gender][$category] = [];
        }
        $data[$gender][$category][] = [
            "position" => (int)$row["position"],
            "name" => $row["name"],
            "points" => (int)$row["points"],
        ];
    }
    respond($data);
}

if ($method === "POST") {
    require_admin();
    $payload = json_input();
    $gender = (string)($payload["gender"] ?? "");
    $category = (string)($payload["category"] ?? "");
    $rows = $payload["rows"] ?? [];
    if (!$gender || !$category || !is_array($rows)) {
        respond(["error" => "Datos inválidos"], 400);
    }

    $del = db()->prepare("DELETE FROM rankings WHERE gender = :gender AND category = :category");
    $del->execute(["gender" => $gender, "category" => $category]);

    $stmt = db()->prepare("INSERT INTO rankings (gender, category, position, name, points) VALUES (:gender, :category, :position, :name, :points)");
    foreach ($rows as $row) {
        $stmt->execute([
            "gender" => $gender,
            "category" => $category,
            "position" => (int)($row["position"] ?? 0),
            "name" => (string)($row["name"] ?? ""),
            "points" => (int)($row["points"] ?? 0),
        ]);
    }

    respond(["ok" => true]);
}

respond(["error" => "Método no permitido"], 405);

