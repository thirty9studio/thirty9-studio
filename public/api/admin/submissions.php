<?php
require_once __DIR__ . "/config.php";

try {
    $pdo = getPdo();
    requireAuth($pdo);
    $method = $_SERVER["REQUEST_METHOD"];

    if ($method === "GET") {
        $rows = $pdo->query("SELECT id, form_type, created_at, status, notes, email_sent, payload_json FROM form_submissions ORDER BY created_at DESC")->fetchAll();
        $submissions = array_map(function ($row) {
            $data = json_decode($row["payload_json"] ?: "{}", true);
            if (!is_array($data)) $data = [];
            return [
                "id" => $row["id"],
                "formType" => $row["form_type"],
                "createdAt" => $row["created_at"],
                "status" => $row["status"],
                "notes" => $row["notes"] ?? "",
                "emailSent" => (bool)$row["email_sent"],
                "data" => $data,
            ];
        }, $rows);
        jsonResponse(["submissions" => $submissions, "database" => "mysql"]);
    }

    if ($method === "PATCH") {
        $id = trim((string)($_GET["id"] ?? ""));
        $body = getJsonBody();
        if ($id === "") jsonResponse(["error" => "Missing submission id"], 400);

        $stmt = $pdo->prepare("SELECT * FROM form_submissions WHERE id = ?");
        $stmt->execute([$id]);
        $existing = $stmt->fetch();
        if (!$existing) jsonResponse(["error" => "Submission not found"], 404);

        $nextStatus = isset($body["status"]) && in_array($body["status"], ["new", "reviewed", "archived"], true)
            ? $body["status"]
            : $existing["status"];
        $nextNotes = isset($body["notes"]) ? (string)$body["notes"] : ($existing["notes"] ?? "");

        $pdo->prepare("UPDATE form_submissions SET status = ?, notes = ? WHERE id = ?")
            ->execute([$nextStatus, $nextNotes, $id]);

        $data = json_decode($existing["payload_json"] ?: "{}", true);
        if (!is_array($data)) $data = [];
        jsonResponse([
            "success" => true,
            "submission" => [
                "id" => $id,
                "formType" => $existing["form_type"],
                "createdAt" => $existing["created_at"],
                "status" => $nextStatus,
                "notes" => $nextNotes,
                "emailSent" => (bool)$existing["email_sent"],
                "data" => $data,
            ],
        ]);
    }

    if ($method === "DELETE") {
        $id = trim((string)($_GET["id"] ?? ""));
        if ($id === "") jsonResponse(["error" => "Missing submission id"], 400);
        $pdo->prepare("DELETE FROM form_submissions WHERE id = ?")->execute([$id]);
        jsonResponse(["success" => true]);
    }

    jsonResponse(["error" => "Method not allowed"], 405);
} catch (Throwable $e) {
    jsonResponse(["error" => "Server error", "message" => $e->getMessage()], 500);
}
