<?php
require_once __DIR__ . "/admin/config.php";

function sendSmtpMail(
    string $toList,
    string $subject,
    string $htmlBody,
    string $replyTo = "",
    string $bcc = "",
    string $attachmentName = "",
    string $attachmentBase64 = ""
): bool {
    $host = getenv("SMTP_HOST") ?: ($_ENV["SMTP_HOST"] ?? "");
    $port = (int)(getenv("SMTP_PORT") ?: ($_ENV["SMTP_PORT"] ?? 587));
    $user = getenv("SMTP_USER") ?: ($_ENV["SMTP_USER"] ?? "");
    $pass = getenv("SMTP_PASS") ?: ($_ENV["SMTP_PASS"] ?? "");
    $from = getenv("SMTP_FROM") ?: ($_ENV["SMTP_FROM"] ?? $user ?: "noreply@thirty9studio.com");

    if ($host === "" || $user === "" || $pass === "") {
        $headers = "MIME-Version: 1.0\r\nContent-Type: text/html; charset=UTF-8\r\nFrom: Thirty9 Studio <{$from}>\r\n";
        if ($replyTo !== "" && filter_var($replyTo, FILTER_VALIDATE_EMAIL)) {
            $headers .= "Reply-To: {$replyTo}\r\n";
        }
        $ok = @mail($toList, $subject, $htmlBody, $headers);
        if ($bcc !== "") @mail($bcc, $subject, $htmlBody, $headers);
        return $ok;
    }

    $ctx = stream_context_create(["ssl" => ["verify_peer" => false, "verify_peer_name" => false]]);
    $fp = @stream_socket_client("tcp://{$host}:{$port}", $errno, $errstr, 15, STREAM_CLIENT_CONNECT, $ctx);
    if (!$fp) return false;

    $read = function () use ($fp): string {
        $out = "";
        while ($line = fgets($fp, 515)) {
            $out .= $line;
            if (strlen($line) < 4 || $line[3] === " ") break;
        }
        return $out;
    };
    $cmd = function (string $c) use ($fp, $read): string {
        fwrite($fp, $c . "\r\n");
        return $read();
    };

    $read();
    $cmd("EHLO thirty9studio.com");
    if ($port === 587) {
        $cmd("STARTTLS");
        @stream_socket_enable_crypto($fp, true, STREAM_CRYPTO_METHOD_TLS_CLIENT);
        $cmd("EHLO thirty9studio.com");
    }
    $cmd("AUTH LOGIN");
    $cmd(base64_encode($user));
    $authRes = $cmd(base64_encode($pass));
    if (strpos($authRes, "235") === false) {
        fclose($fp);
        return false;
    }

    $cmd("MAIL FROM:<{$user}>");
    $recipients = array_filter(array_map("trim", explode(",", $toList)));
    if ($bcc !== "") $recipients[] = trim($bcc);
    foreach ($recipients as $rcpt) {
        if (filter_var($rcpt, FILTER_VALIDATE_EMAIL)) {
            $cmd("RCPT TO:<{$rcpt}>");
        }
    }
    $cmd("DATA");

    $headers = "From: Thirty9 Studio <{$from}>\r\n";
    $headers .= "To: {$toList}\r\n";
    if ($replyTo !== "" && filter_var($replyTo, FILTER_VALIDATE_EMAIL)) {
        $headers .= "Reply-To: {$replyTo}\r\n";
    }
    $headers .= "Subject: =?UTF-8?B?" . base64_encode($subject) . "?=\r\n";
    $headers .= "MIME-Version: 1.0\r\n";

    if ($attachmentName !== "" && $attachmentBase64 !== "") {
        $boundary = "----=_Thirty9_" . bin2hex(random_bytes(8));
        $headers .= "Content-Type: multipart/mixed; boundary=\"{$boundary}\"\r\n";
        $safeAttName = basename($attachmentName);
        $body = "--{$boundary}\r\n";
        $body .= "Content-Type: text/html; charset=UTF-8\r\n";
        $body .= "Content-Transfer-Encoding: 8bit\r\n\r\n";
        $body .= $htmlBody . "\r\n\r\n";
        $body .= "--{$boundary}\r\n";
        $body .= "Content-Type: application/pdf; name=\"{$safeAttName}\"\r\n";
        $body .= "Content-Transfer-Encoding: base64\r\n";
        $body .= "Content-Disposition: attachment; filename=\"{$safeAttName}\"\r\n\r\n";
        $body .= chunk_split($attachmentBase64) . "\r\n";
        $body .= "--{$boundary}--\r\n";
    } else {
        $headers .= "Content-Type: text/html; charset=UTF-8\r\n";
        $body = $htmlBody;
    }

    $dataRes = $cmd($headers . "\r\n" . $body . "\r\n.");
    $cmd("QUIT");
    fclose($fp);
    return strpos($dataRes, "250") !== false;
}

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

    // Build Admin Premium HTML email
    $rowsHtml = "";
    foreach ($storedData as $k => $v) {
        if ($k === "cvStoredFile" || $k === "cvFileUrl" || $v === "" || $v === null) continue;
        $label = htmlspecialchars(ucwords(preg_replace("/([A-Z])/", " $1", (string)$k)), ENT_QUOTES, "UTF-8");
        $val = nl2br(htmlspecialchars((string)$v, ENT_QUOTES, "UTF-8"));
        $rowsHtml .= "<tr>
          <td style=\"padding:12px 14px;border-bottom:1px solid #18181b;color:#71717a;width:165px;font-family:monospace;text-transform:uppercase;font-size:10px;letter-spacing:1.2px;font-weight:700;vertical-align:top;\">{$label}</td>
          <td style=\"padding:12px 14px;border-bottom:1px solid #18181b;color:#f4f4f5;font-size:13px;line-height:1.5;\">{$val}</td>
        </tr>";
    }
    if ($cvStoredFile !== "") {
        $safeFile = htmlspecialchars($cvStoredFile, ENT_QUOTES, "UTF-8");
        $rowsHtml .= "<tr>
          <td style=\"padding:12px 14px;border-bottom:1px solid #18181b;color:#71717a;font-family:monospace;text-transform:uppercase;font-size:10px;letter-spacing:1.2px;font-weight:700;\">CV Document</td>
          <td style=\"padding:12px 14px;border-bottom:1px solid #18181b;color:#e9262a;font-family:monospace;font-size:12px;font-weight:700;\">PDF Uploaded: {$safeFile} (View in Admin Dashboard)</td>
        </tr>";
    }

    $safeType = htmlspecialchars(strtoupper($formType), ENT_QUOTES, "UTF-8");
    $adminHtml = "
    <div style=\"background-color:#050507;padding:32px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;\">
      <div style=\"max-width:620px;margin:0 auto;background-color:#0c0c0f;border:1px solid #1f1f23;border-top:3px solid #e9262a;border-radius:14px;overflow:hidden;\">
        <div style=\"padding:28px 30px;border-bottom:1px solid #18181b;text-align:center;\">
          <div style=\"font-size:11px;font-family:monospace;letter-spacing:3px;color:#e9262a;text-transform:uppercase;font-weight:700;margin-bottom:6px;\">THIRTY9 STUDIO // ADMIN ALERT</div>
          <h1 style=\"margin:0;color:#ffffff;font-size:20px;font-weight:900;letter-spacing:1.5px;text-transform:uppercase;\">{$safeType} SUBMISSION</h1>
        </div>
        <div style=\"padding:22px 26px;\">
          <table style=\"width:100%;border-collapse:collapse;background-color:#070709;border:1px solid #18181b;border-radius:10px;\">{$rowsHtml}</table>
        </div>
        <div style=\"padding:18px 26px;background-color:#070709;border-top:1px solid #18181b;text-align:center;font-family:monospace;font-size:10px;color:#71717a;letter-spacing:1px;text-transform:uppercase;\">
          Thirty9 Studio &bull; Saved in Admin Dashboard &amp; MySQL
        </div>
      </div>
    </div>";

    $to = "harsh@thirty9studio.com, info@thirty9studio.com";
    $attName = !empty($storedData["cvFileName"]) ? (string)$storedData["cvFileName"] : $cvStoredFile;
    $emailSent = sendSmtpMail(
        $to,
        $subject,
        $adminHtml,
        $contactEmail,
        "mayur.thirty9studio@gmail.com",
        $cvPdfBase64 ? $attName : "",
        $cvPdfBase64 ?: ""
    ) ? 1 : 0;

    // Send User Confirmation Premium HTML email
    if (filter_var($contactEmail, FILTER_VALIDATE_EMAIL)) {
        $safeName = htmlspecialchars($contactName !== "" ? $contactName : "there", ENT_QUOTES, "UTF-8");
        $userSubject = "We received your {$formType} submission — Thirty9 Studio";
        $userHeadline = "Thank You for Reaching Out";
        $userMessage = "We have received your submission and our team will get back to you shortly.";

        if ($formType === "careers") {
            $userSubject = "Application Received — Thirty9 Studio";
            $userHeadline = "Application Received";
            $userMessage = "Thank you for applying to Thirty9 Studio. Our creative directorate has received your dossier and will review your profile soon.";
        } elseif ($formType === "booking") {
            $userSubject = "Discovery Call Reserved — Thirty9 Studio";
            $userHeadline = "Session Reserved";
            $userMessage = "Your discovery alignment session request has been logged. Our team will send over the calendar invite and meeting link shortly.";
        } elseif ($formType === "inquiry") {
            $userSubject = "Project Brief Received — Thirty9 Studio";
            $userHeadline = "Project Brief Received";
            $userMessage = "Thank you for sharing your project vision with Thirty9 Studio. Our strategy team is reviewing your brief and will connect with you soon.";
        } elseif ($formType === "newsletter") {
            $userSubject = "Welcome to Thirty9 Studio Intelligence";
            $userHeadline = "Subscription Confirmed";
            $userMessage = "You are now subscribed to Thirty9 Studio insights, case studies, and design dispatches.";
        }

        $userHtml = "
        <div style=\"background-color:#050507;padding:32px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;\">
          <div style=\"max-width:600px;margin:0 auto;background-color:#0c0c0f;border:1px solid #1f1f23;border-top:3px solid #e9262a;border-radius:14px;overflow:hidden;\">
            <div style=\"padding:32px 30px 24px;border-bottom:1px solid #18181b;text-align:center;\">
              <div style=\"font-size:10px;font-family:monospace;letter-spacing:3px;color:#e9262a;text-transform:uppercase;font-weight:700;margin-bottom:8px;\">THIRTY9 STUDIO</div>
              <h1 style=\"margin:0;color:#ffffff;font-size:22px;font-weight:900;letter-spacing:1px;text-transform:uppercase;\">{$userHeadline}</h1>
            </div>
            <div style=\"padding:28px 30px;color:#d4d4d8;font-size:14px;line-height:1.7;\">
              <p style=\"margin:0 0 14px 0;color:#ffffff;font-weight:600;\">Hi {$safeName},</p>
              <p style=\"margin:0 0 22px 0;color:#a1a1aa;\">{$userMessage}</p>
              <div style=\"text-align:center;padding-top:8px;\">
                <a href=\"https://thirty9studio.com\" target=\"_blank\" style=\"display:inline-block;padding:12px 26px;background-color:#e9262a;color:#ffffff;text-decoration:none;font-family:monospace;font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;border-radius:8px;\">Explore Thirty9 Studio</a>
              </div>
            </div>
            <div style=\"padding:18px 26px;background-color:#070709;border-top:1px solid #18181b;text-align:center;font-family:monospace;font-size:10px;color:#71717a;letter-spacing:1px;text-transform:uppercase;\">
              &copy; Thirty9 Studio &bull; Mumbai, India
            </div>
          </div>
        </div>";

        sendSmtpMail($contactEmail, $userSubject, $userHtml, "info@thirty9studio.com");
    }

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
