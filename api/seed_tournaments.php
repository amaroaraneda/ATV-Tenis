<?php
declare(strict_types=1);
if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}
require __DIR__ . "/config.php";

$jsonPath = __DIR__ . "/../data/tournaments.json";
if (!file_exists($jsonPath)) {
    respond(["error" => "No existe data/tournaments.json"], 404);
}

$data = json_decode(file_get_contents($jsonPath), true);
if (!is_array($data)) {
    respond(["error" => "JSON inválido"], 400);
}

db()->exec("DELETE FROM tournament_brackets");
db()->exec("DELETE FROM tournaments");

$tStmt = db()->prepare("INSERT INTO tournaments (name, date, category, location, image, description, status, external_url) VALUES (:name, :date, :category, :location, :image, :description, :status, :external_url)");
$bStmt = db()->prepare("INSERT INTO tournament_brackets (tournament_id, category, gender, bracket_image) VALUES (:id, :category, :gender, :image)");

foreach ($data as $item) {
    $tStmt->execute([
        "name" => (string)($item["name"] ?? ""),
        "date" => (string)($item["date"] ?? date("Y-m-d")),
        "category" => (string)($item["category"] ?? ""),
        "location" => (string)($item["location"] ?? ""),
        "image" => (string)($item["image"] ?? ""),
        "description" => (string)($item["description"] ?? ""),
        "status" => (string)($item["status"] ?? "upcoming"),
        "external_url" => (string)($item["externalUrl"] ?? ""),
    ]);
    $id = (int)db()->lastInsertId();

    $brackets = $item["brackets"] ?? [];
    if (is_array($brackets)) {
        foreach ($brackets as $bracket) {
            $bStmt->execute([
                "id" => $id,
                "category" => (string)($bracket["category"] ?? ""),
                "gender" => (string)($bracket["gender"] ?? ""),
                "image" => (string)($bracket["bracketImage"] ?? ""),
            ]);
        }
    }
}

respond(["ok" => true]);

