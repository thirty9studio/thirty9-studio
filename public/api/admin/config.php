<?php
header("Content-Type: application/json; charset=utf-8");
header("Cache-Control: no-store, no-cache, must-revalidate, max-age=0");
header("Pragma: no-cache");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Access-Control-Allow-Methods: GET, POST, PATCH, DELETE, OPTIONS");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(204);
    exit;
}

function jsonResponse($data, int $status = 200): void {
    http_response_code($status);
    echo json_encode($data);
    exit;
}

function getPdo(): PDO {
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $host = getenv("DB_HOST") ?: "srv1824.hstgr.io";
    $port = getenv("DB_PORT") ?: "3306";
    $db   = getenv("DB_NAME") ?: "u411769219_liveweb";
    $user = getenv("DB_USER") ?: "u411769219_liveweb";
    $pass = getenv("DB_PASSWORD") ?: "Thirty9studio";

    $dsn = "mysql:host={$host};port={$port};dbname={$db};charset=utf8mb4";
    $pdo = new PDO($dsn, $user, $pass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS form_submissions (
            id VARCHAR(64) PRIMARY KEY,
            form_type VARCHAR(50) NOT NULL,
            created_at VARCHAR(40) NOT NULL,
            status VARCHAR(20) NOT NULL DEFAULT 'new',
            notes TEXT,
            email_sent TINYINT(1) NOT NULL DEFAULT 0,
            contact_name VARCHAR(255) NOT NULL DEFAULT '',
            contact_email VARCHAR(255) NOT NULL DEFAULT '',
            contact_phone VARCHAR(100) NOT NULL DEFAULT '',
            summary VARCHAR(500) NOT NULL DEFAULT '',
            payload_json LONGTEXT NOT NULL,
            cv_stored_file VARCHAR(255) NOT NULL DEFAULT '',
            cv_file_url VARCHAR(500) NOT NULL DEFAULT '',
            cv_pdf_base64 MEDIUMTEXT
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ");

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS admin_users (
            id VARCHAR(64) PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            email VARCHAR(255) NOT NULL UNIQUE,
            password_hash VARCHAR(255) NOT NULL,
            role VARCHAR(30) NOT NULL DEFAULT 'editor',
            is_active TINYINT(1) NOT NULL DEFAULT 1,
            created_at VARCHAR(40) NOT NULL,
            last_login_at VARCHAR(40) NOT NULL DEFAULT ''
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ");

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS admin_sessions (
            token VARCHAR(128) PRIMARY KEY,
            user_id VARCHAR(64) NOT NULL,
            created_at VARCHAR(40) NOT NULL,
            expires_at VARCHAR(40) NOT NULL
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ");

    return $pdo;
}

function generateUuid(): string {
    $data = random_bytes(16);
    $data[6] = chr((ord($data[6]) & 0x0f) | 0x40);
    $data[8] = chr((ord($data[8]) & 0x3f) | 0x80);
    return vsprintf("%s%s-%s-%s-%s-%s%s%s", str_split(bin2hex($data), 4));
}

function getJsonBody(): array {
    $raw = file_get_contents("php://input");
    if (!$raw) return [];
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

function getBearerToken(): string {
    $headers = function_exists("getallheaders") ? getallheaders() : [];
    $auth = $headers["Authorization"] ?? $headers["authorization"] ?? ($_SERVER["HTTP_AUTHORIZATION"] ?? "");
    if (stripos($auth, "Bearer ") === 0) {
        return trim(substr($auth, 7));
    }
    return isset($_GET["token"]) ? trim((string)$_GET["token"]) : "";
}

function getAuthUser(PDO $pdo): ?array {
    $token = getBearerToken();
    if ($token === "") return null;

    $stmt = $pdo->prepare("
        SELECT u.id, u.name, u.email, u.role, u.is_active, s.expires_at
        FROM admin_sessions s
        JOIN admin_users u ON u.id = s.user_id
        WHERE s.token = ?
        LIMIT 1
    ");
    $stmt->execute([$token]);
    $row = $stmt->fetch();
    if (!$row) return null;

    if ((int)$row["is_active"] !== 1 || strtotime($row["expires_at"]) < time()) {
        $pdo->prepare("DELETE FROM admin_sessions WHERE token = ?")->execute([$token]);
        return null;
    }

    return [
        "id" => $row["id"],
        "name" => $row["name"],
        "email" => $row["email"],
        "role" => $row["role"],
        "token" => $token,
    ];
}

function requireAuth(PDO $pdo): array {
    $user = getAuthUser($pdo);
    if (!$user) {
        jsonResponse(["error" => "Unauthorized. Please log in."], 401);
    }
    return $user;
}
