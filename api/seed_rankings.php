<?php
declare(strict_types=1);
if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}
require __DIR__ . "/config.php";

$jsonPath = __DIR__ . "/../data/rankings.json";
if (!file_exists($jsonPath)) {
    respond(["error" => "No existe data/rankings.json"], 404);
}

$data = json_decode(file_get_contents($jsonPath), true);
if (!is_array($data)) {
    respond(["error" => "JSON inválido"], 400);
}

$insert = db()->prepare("INSERT INTO rankings (gender, category, position, name, points) VALUES (:gender, :category, :position, :name, :points)");
db()->exec("DELETE FROM rankings");

foreach (["male", "female"] as $gender) {
    $categories = $data[$gender] ?? [];
    foreach ($categories as $category => $rows) {
        if (!is_array($rows)) continue;
        foreach ($rows as $row) {
            $insert->execute([
                "gender" => $gender,
                "category" => $category,
                "position" => (int)($row["position"] ?? 0),
                "name" => (string)($row["name"] ?? ""),
                "points" => (int)($row["points"] ?? 0),
            ]);
        }
    }
}

respond(["ok" => true]);

