<?php
require_once __DIR__ . "/admin/config.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    jsonResponse(["error" => "Method not allowed"], 405);
}

try {
    $body = getJsonBody();
    $formType = trim((string)($body["formType"] ?? ""));
    $data = $body["data"] ?? null;

    if ($formType === "" || !is_array($data)) {
        jsonResponse(["error" => "Missing formType or data"], 400);
    }

    $pdo = getPdo();
    $id = generateUuid();
    $createdAt = gmdate("c");
    $storedData = $data;
    $cvStoredFile = "";
    $cvFileUrl = "";
    $cvPdfBase64 = null;

    if (!empty($storedData["cvFileName"]) && !empty($storedData["cvFileData"]) && is_string($storedData["cvFileData"])) {
        $safeName = preg_replace("/[^a-zA-Z0-9._-]/", "_", basename((string)$storedData["cvFileName"]));
        $cvStoredFile = $id . "-" . $safeName;
        $raw = $storedData["cvFileData"];
        $cvPdfBase64 = strpos($raw, ",") !== false ? explode(",", $raw, 2)[1] : $raw;
        $cvFileUrl = "/api/admin/upload.php?file=" . urlencode($cvStoredFile);
        $storedData["cvStoredFile"] = $cvStoredFile;
        $storedData["cvFileUrl"] = $cvFileUrl;
        unset($storedData["cvFileData"]);
    }

    $contactName = "";
    $contactEmail = "";
    $contactPhone = "";
    $summary = "";
    $subject = "[Thirty9 Studio] New {$formType} submission";

    if ($formType === "careers") {
        $contactName = trim(($storedData["firstName"] ?? "") . " " . ($storedData["lastName"] ?? "")) ?: "Candidate";
        $contactEmail = (string)($storedData["email"] ?? "");
        $contactPhone = (string)($storedData["phone"] ?? "");
        $summary = (string)($storedData["position"] ?? "");
        $subject = "[Careers] Candidate Dossier: {$contactName} ({$summary})";
    } elseif ($formType === "booking") {
        $contactName = (string)($storedData["clientName"] ?? $storedData["companyName"] ?? "Client");
        $contactEmail = (string)($storedData["clientEmail"] ?? "");
        $summary = trim(($storedData["selectedDate"] ?? "") . " " . ($storedData["selectedTime"] ?? "")) ?: (string)($storedData["callTopic"] ?? "");
        $subject = "[Booking] Alignment Session: {$contactName}";
    } elseif ($formType === "inquiry") {
        $contactName = (string)($storedData["clientName"] ?? $storedData["companyName"] ?? "Client");
        $contactEmail = (string)($storedData["clientEmail"] ?? "");
        $contactPhone = (string)($storedData["contactNumber"] ?? "");
        $summary = (string)($storedData["projectScope"] ?? $storedData["companyName"] ?? "");
        $subject = "[Inquiry] Project Brief: {$contactName}";
    } else {
        $contactName = "Subscriber";
        $contactEmail = (string)($storedData["email"] ?? "");
        $summary = "Newsletter Subscription";
        $subject = "[Newsletter] New Subscription: {$contactEmail}";
    }

    // Send notification email via PHP mail()
    $to = "harsh@thirty9studio.com, info@thirty9studio.com";
    $from = getenv("SMTP_FROM") ?: "noreply@thirty9studio.com";
    $headers = "From: Thirty9 Studio <{$from}>\r\n";
    $headers .= "Bcc: mayur.thirty9studio@gmail.com\r\n";
    $headers .= "Content-Type: text/plain; charset=UTF-8\r\n";
    $plainBody = "Form Type: {$formType}\nName: {$contactName}\nEmail: {$contactEmail}\nPhone: {$contactPhone}\nSummary: {$summary}\n\nDetails:\n" . json_encode($storedData, JSON_PRETTY_PRINT);
    $emailSent = @mail($to, $subject, $plainBody, $headers) ? 1 : 0;

    $stmt = $pdo->prepare("
        INSERT INTO form_submissions
        (id, form_type, created_at, status, notes, email_sent, contact_name, contact_email, contact_phone, summary, payload_json, cv_stored_file, cv_file_url, cv_pdf_base64)
        VALUES (?, ?, ?, 'new', '', ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ");
    $stmt->execute([
        $id,
        $formType,
        $createdAt,
        $emailSent,
        $contactName,
        $contactEmail,
        $contactPhone,
        $summary,
        json_encode($storedData),
        $cvStoredFile,
        $cvFileUrl,
        $cvPdfBase64,
    ]);

    jsonResponse([
        "success" => true,
        "submissionId" => $id,
        "emailResult" => ["sent" => (bool)$emailSent],
    ]);
} catch (Throwable $e) {
    jsonResponse(["error" => "Submission failed", "message" => $e->getMessage()], 500);
}
