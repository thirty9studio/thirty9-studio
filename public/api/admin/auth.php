<?php
require_once __DIR__ . "/config.php";

try {
    $pdo = getPdo();
    $action = $_GET["action"] ?? "me";

    if ($action === "me" && $_SERVER["REQUEST_METHOD"] === "GET") {
        $count = (int)$pdo->query("SELECT COUNT(*) FROM admin_users")->fetchColumn();
        $user = getAuthUser($pdo);
        if (!$user) {
            jsonResponse(["authenticated" => false, "hasUsers" => $count > 0]);
        }
        jsonResponse([
            "authenticated" => true,
            "hasUsers" => $count > 0,
            "user" => [
                "id" => $user["id"],
                "name" => $user["name"],
                "email" => $user["email"],
                "role" => $user["role"],
            ],
        ]);
    }

    if ($action === "signup" && $_SERVER["REQUEST_METHOD"] === "POST") {
        $body = getJsonBody();
        $name = trim((string)($body["name"] ?? ""));
        $email = strtolower(trim((string)($body["email"] ?? "")));
        $password = (string)($body["password"] ?? "");

        if ($name === "" || $email === "" || strlen($password) < 6) {
            jsonResponse(["error" => "Name, valid email, and password (min 6 chars) are required."], 400);
        }

        $stmt = $pdo->prepare("SELECT id FROM admin_users WHERE email = ?");
        $stmt->execute([$email]);
        if ($stmt->fetch()) {
            jsonResponse(["error" => "An account with this email already exists."], 409);
        }

        $count = (int)$pdo->query("SELECT COUNT(*) FROM admin_users")->fetchColumn();
        $role = $count === 0 ? "admin" : "editor";
        $id = generateUuid();
        $now = gmdate("c");
        $hash = password_hash($password, PASSWORD_BCRYPT);

        $pdo->prepare("
            INSERT INTO admin_users (id, name, email, password_hash, role, is_active, created_at, last_login_at)
            VALUES (?, ?, ?, ?, ?, 1, ?, ?)
        ")->execute([$id, $name, $email, $hash, $role, $now, $now]);

        $token = bin2hex(random_bytes(32));
        $expires = gmdate("c", time() + 7 * 86400);
        $pdo->prepare("INSERT INTO admin_sessions (token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)")
            ->execute([$token, $id, $now, $expires]);

        jsonResponse([
            "success" => true,
            "token" => $token,
            "user" => ["id" => $id, "name" => $name, "email" => $email, "role" => $role],
        ]);
    }

    if ($action === "login" && $_SERVER["REQUEST_METHOD"] === "POST") {
        $body = getJsonBody();
        $email = strtolower(trim((string)($body["email"] ?? "")));
        $password = (string)($body["password"] ?? "");

        if ($email === "" || $password === "") {
            jsonResponse(["error" => "Email and password are required."], 400);
        }

        $stmt = $pdo->prepare("SELECT id, name, email, password_hash, role, is_active FROM admin_users WHERE email = ? LIMIT 1");
        $stmt->execute([$email]);
        $user = $stmt->fetch();

        if (!$user || !password_verify($password, $user["password_hash"])) {
            jsonResponse(["error" => "Invalid email or password."], 401);
        }
        if ((int)$user["is_active"] !== 1) {
            jsonResponse(["error" => "This account is disabled. Contact an administrator."], 403);
        }

        $now = gmdate("c");
        $pdo->prepare("UPDATE admin_users SET last_login_at = ? WHERE id = ?")->execute([$now, $user["id"]]);

        $token = bin2hex(random_bytes(32));
        $expires = gmdate("c", time() + 7 * 86400);
        $pdo->prepare("INSERT INTO admin_sessions (token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)")
            ->execute([$token, $user["id"], $now, $expires]);

        jsonResponse([
            "success" => true,
            "token" => $token,
            "user" => [
                "id" => $user["id"],
                "name" => $user["name"],
                "email" => $user["email"],
                "role" => $user["role"],
            ],
        ]);
    }

    if ($action === "logout" && $_SERVER["REQUEST_METHOD"] === "POST") {
        $token = getBearerToken();
        if ($token !== "") {
            $pdo->prepare("DELETE FROM admin_sessions WHERE token = ?")->execute([$token]);
        }
        jsonResponse(["success" => true]);
    }

    jsonResponse(["error" => "Invalid action"], 400);
} catch (Throwable $e) {
    jsonResponse(["error" => "Server error", "message" => $e->getMessage()], 500);
}
