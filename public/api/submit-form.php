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

    // Build branded HTML email
    $rowsHtml = "";
    foreach ($storedData as $k => $v) {
        if ($k === "cvStoredFile" || $k === "cvFileUrl" || $v === "" || $v === null) continue;
        $label = htmlspecialchars(ucwords(preg_replace("/([A-Z])/", " $1", (string)$k)), ENT_QUOTES, "UTF-8");
        $val = htmlspecialchars((string)$v, ENT_QUOTES, "UTF-8");
        $rowsHtml .= "<tr><td style=\"padding:8px 0;color:#71717a;width:160px;font-family:monospace;text-transform:uppercase;font-size:11px;font-weight:bold;\">{$label}</td><td style=\"padding:8px 0;color:#ffffff;\">{$val}</td></tr>";
    }
    if ($cvStoredFile !== "") {
        $safeFile = htmlspecialchars($cvStoredFile, ENT_QUOTES, "UTF-8");
        $rowsHtml .= "<tr><td style=\"padding:8px 0;color:#71717a;font-family:monospace;text-transform:uppercase;font-size:11px;font-weight:bold;\">CV Document</td><td style=\"padding:8px 0;color:#e9262a;font-family:monospace;\">PDF Uploaded: {$safeFile} (view in Admin Dashboard)</td></tr>";
    }

    $safeType = htmlspecialchars(strtoupper($formType), ENT_QUOTES, "UTF-8");
    $htmlBody = "
    <div style=\"background-color:#000000;color:#d4d4d8;font-family:sans-serif;padding:30px;max-width:600px;border:1px solid #1f1f23;border-top:3px solid #e9262a;\">
      <div style=\"text-align:center;border-bottom:1px solid #1f1f23;padding-bottom:20px;margin-bottom:25px;\">
        <h1 style=\"color:#ffffff;font-size:20px;font-weight:900;margin:0;text-transform:uppercase;letter-spacing:2px;\">Thirty9 Studio</h1>
        <p style=\"color:#e9262a;font-family:monospace;font-size:10px;margin:5px 0 0 0;letter-spacing:3px;font-weight:bold;\">{$safeType} // NEW SUBMISSION</p>
      </div>
      <table style=\"width:100%;border-collapse:collapse;font-size:13px;\">{$rowsHtml}</table>
      <div style=\"margin-top:30px;border-top:1px solid #1f1f23;padding-top:15px;font-family:monospace;font-size:9px;color:#52525b;text-align:center;text-transform:uppercase;letter-spacing:1px;\">
        Thirty9 Studio // Automated Intake System
      </div>
    </div>";

    // Send notification email via PHP mail()
    $to = "harsh@thirty9studio.com, info@thirty9studio.com";
    $from = getenv("SMTP_FROM") ?: "noreply@thirty9studio.com";
    $headers = "MIME-Version: 1.0\r\n";
    $headers .= "Content-Type: text/html; charset=UTF-8\r\n";
    $headers .= "From: Thirty9 Studio <{$from}>\r\n";
    $headers .= "Bcc: mayur.thirty9studio@gmail.com\r\n";
    $emailSent = @mail($to, $subject, $htmlBody, $headers) ? 1 : 0;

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
