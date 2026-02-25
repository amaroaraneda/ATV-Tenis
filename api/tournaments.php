<?php
declare(strict_types=1);
require __DIR__ . "/config.php";

$method = $_SERVER["REQUEST_METHOD"];

if ($method === "GET") {
    $stmt = db()->query("SELECT id, name, date, category, location, image, description, status, external_url FROM tournaments ORDER BY date DESC, id DESC");
    $items = $stmt->fetchAll();

    $bracketsStmt = db()->prepare("SELECT tournament_id, category, gender, bracket_image FROM tournament_brackets WHERE tournament_id = :id");
    foreach ($items as &$item) {
        $bracketsStmt->execute(["id" => $item["id"]]);
        $brackets = $bracketsStmt->fetchAll();
        $item["externalUrl"] = $item["external_url"];
        unset($item["external_url"]);
        $item["brackets"] = array_map(function ($b) {
            return [
                "category" => $b["category"],
                "gender" => $b["gender"],
                "bracketImage" => $b["bracket_image"],
            ];
        }, $brackets);
    }

    respond($items);
}

if ($method === "POST") {
    require_admin();
    $payload = json_input();

    $stmt = db()->prepare("INSERT INTO tournaments (name, date, category, location, image, description, status, external_url) VALUES (:name, :date, :category, :location, :image, :description, :status, :external_url)");
    $stmt->execute([
        "name" => (string)($payload["name"] ?? ""),
        "date" => (string)($payload["date"] ?? date("Y-m-d")),
        "category" => (string)($payload["category"] ?? ""),
        "location" => (string)($payload["location"] ?? ""),
        "image" => (string)($payload["image"] ?? ""),
        "description" => (string)($payload["description"] ?? ""),
        "status" => (string)($payload["status"] ?? "upcoming"),
        "external_url" => (string)($payload["externalUrl"] ?? ""),
    ]);
    $id = (int)db()->lastInsertId();

    $brackets = $payload["brackets"] ?? [];
    if (is_array($brackets)) {
        $bStmt = db()->prepare("INSERT INTO tournament_brackets (tournament_id, category, gender, bracket_image) VALUES (:id, :category, :gender, :image)");
        foreach ($brackets as $bracket) {
            $bStmt->execute([
                "id" => $id,
                "category" => (string)($bracket["category"] ?? ""),
                "gender" => (string)($bracket["gender"] ?? ""),
                "image" => (string)($bracket["bracketImage"] ?? ""),
            ]);
        }
    }

    respond(["id" => $id], 201);
}

if ($method === "PUT") {
    require_admin();
    $payload = json_input();
    $id = (int)($payload["id"] ?? 0);
    if ($id <= 0) respond(["error" => "ID inválido"], 400);

    $fields = ["name", "date", "category", "location", "image", "description", "status", "external_url"];
    $map = ["externalUrl" => "external_url"];
    $set = [];
    $params = ["id" => $id];

    foreach ($fields as $field) {
        if (array_key_exists($field, $payload)) {
            $set[] = "$field = :$field";
            $params[$field] = $payload[$field];
        }
    }
    if (array_key_exists("externalUrl", $payload)) {
        $set[] = "external_url = :external_url";
        $params["external_url"] = $payload["externalUrl"];
    }

    if ($set) {
        $sql = "UPDATE tournaments SET " . implode(", ", $set) . " WHERE id = :id";
        $stmt = db()->prepare($sql);
        $stmt->execute($params);
    }

    if (array_key_exists("brackets", $payload) && is_array($payload["brackets"])) {
        $del = db()->prepare("DELETE FROM tournament_brackets WHERE tournament_id = :id");
        $del->execute(["id" => $id]);

        $bStmt = db()->prepare("INSERT INTO tournament_brackets (tournament_id, category, gender, bracket_image) VALUES (:id, :category, :gender, :image)");
        foreach ($payload["brackets"] as $bracket) {
            $bStmt->execute([
                "id" => $id,
                "category" => (string)($bracket["category"] ?? ""),
                "gender" => (string)($bracket["gender"] ?? ""),
                "image" => (string)($bracket["bracketImage"] ?? ""),
            ]);
        }
    }

    respond(["ok" => true]);
}

if ($method === "DELETE") {
    require_admin();
    $payload = json_input();
    $id = (int)($payload["id"] ?? 0);
    if ($id <= 0) respond(["error" => "ID inválido"], 400);

    $delBrackets = db()->prepare("DELETE FROM tournament_brackets WHERE tournament_id = :id");
    $delBrackets->execute(["id" => $id]);

    $stmt = db()->prepare("DELETE FROM tournaments WHERE id = :id");
    $stmt->execute(["id" => $id]);
    respond(["ok" => true]);
}

respond(["error" => "Método no permitido"], 405);

