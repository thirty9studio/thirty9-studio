<?php
require_once __DIR__ . "/config.php";

try {
    $pdo = getPdo();
    requireAuth($pdo);

    $file = basename((string)($_GET["file"] ?? ""));
    if ($file === "") {
        jsonResponse(["error" => "Missing file parameter"], 400);
    }

    $stmt = $pdo->prepare("SELECT cv_pdf_base64 FROM form_submissions WHERE cv_stored_file = ? LIMIT 1");
    $stmt->execute([$file]);
    $row = $stmt->fetch();

    if (!$row || empty($row["cv_pdf_base64"])) {
        jsonResponse(["error" => "File not found"], 404);
    }

    header("Content-Type: application/pdf");
    header('Content-Disposition: inline; filename="' . $file . '"');
    echo base64_decode($row["cv_pdf_base64"]);
    exit;
} catch (Throwable $e) {
    jsonResponse(["error" => "Failed to serve file", "message" => $e->getMessage()], 500);
}
