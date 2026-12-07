<?php
require_once __DIR__ . "/config.php";

try {
    $pdo = getPdo();
    $currentUser = requireAuth($pdo);
    $method = $_SERVER["REQUEST_METHOD"];

    if ($method === "GET") {
        $rows = $pdo->query("SELECT id, name, email, role, is_active, created_at, last_login_at FROM admin_users ORDER BY created_at DESC")->fetchAll();
        $users = array_map(function ($u) {
            return [
                "id" => $u["id"],
                "name" => $u["name"],
                "email" => $u["email"],
                "role" => $u["role"],
                "isActive" => (bool)$u["is_active"],
                "createdAt" => $u["created_at"],
                "lastLoginAt" => $u["last_login_at"],
            ];
        }, $rows);
        jsonResponse(["users" => $users]);
    }

    if ($currentUser["role"] !== "admin") {
        jsonResponse(["error" => "Only admins can manage users."], 403);
    }

    if ($method === "POST") {
        $body = getJsonBody();
        $name = trim((string)($body["name"] ?? ""));
        $email = strtolower(trim((string)($body["email"] ?? "")));
        $password = (string)($body["password"] ?? "");
        $role = in_array($body["role"] ?? "", ["admin", "editor", "viewer"], true) ? $body["role"] : "editor";

        if ($name === "" || $email === "" || strlen($password) < 6) {
            jsonResponse(["error" => "Name, valid email, and password (min 6 chars) are required."], 400);
        }

        $stmt = $pdo->prepare("SELECT id FROM admin_users WHERE email = ?");
        $stmt->execute([$email]);
        if ($stmt->fetch()) {
            jsonResponse(["error" => "Email already exists."], 409);
        }

        $id = generateUuid();
        $now = gmdate("c");
        $pdo->prepare("
            INSERT INTO admin_users (id, name, email, password_hash, role, is_active, created_at, last_login_at)
            VALUES (?, ?, ?, ?, ?, 1, ?, '')
        ")->execute([$id, $name, $email, password_hash($password, PASSWORD_BCRYPT), $role, $now]);

        jsonResponse([
            "success" => true,
            "user" => [
                "id" => $id,
                "name" => $name,
                "email" => $email,
                "role" => $role,
                "isActive" => true,
                "createdAt" => $now,
                "lastLoginAt" => "",
            ],
        ]);
    }

    if ($method === "PATCH") {
        $id = trim((string)($_GET["id"] ?? ""));
        $body = getJsonBody();
        if ($id === "") jsonResponse(["error" => "Missing user id"], 400);

        $stmt = $pdo->prepare("SELECT * FROM admin_users WHERE id = ?");
        $stmt->execute([$id]);
        $existing = $stmt->fetch();
        if (!$existing) jsonResponse(["error" => "User not found."], 404);

        $nextName = isset($body["name"]) && trim((string)$body["name"]) !== "" ? trim((string)$body["name"]) : $existing["name"];
        $nextRole = isset($body["role"]) && in_array($body["role"], ["admin", "editor", "viewer"], true) ? $body["role"] : $existing["role"];
        $nextActive = isset($body["isActive"]) ? ($body["isActive"] ? 1 : 0) : (int)$existing["is_active"];
        $nextHash = isset($body["password"]) && strlen((string)$body["password"]) >= 6
            ? password_hash((string)$body["password"], PASSWORD_BCRYPT)
            : $existing["password_hash"];

        if ($id === $currentUser["id"] && $nextActive === 0) {
            jsonResponse(["error" => "You cannot disable your own account."], 400);
        }

        $pdo->prepare("UPDATE admin_users SET name = ?, role = ?, is_active = ?, password_hash = ? WHERE id = ?")
            ->execute([$nextName, $nextRole, $nextActive, $nextHash, $id]);

        if ($nextActive === 0) {
            $pdo->prepare("DELETE FROM admin_sessions WHERE user_id = ?")->execute([$id]);
        }

        jsonResponse([
            "success" => true,
            "user" => [
                "id" => $id,
                "name" => $nextName,
                "email" => $existing["email"],
                "role" => $nextRole,
                "isActive" => (bool)$nextActive,
                "createdAt" => $existing["created_at"],
                "lastLoginAt" => $existing["last_login_at"],
            ],
        ]);
    }

    if ($method === "DELETE") {
        $id = trim((string)($_GET["id"] ?? ""));
        if ($id === "") jsonResponse(["error" => "Missing user id"], 400);
        if ($id === $currentUser["id"]) jsonResponse(["error" => "You cannot delete your own account."], 400);

        $pdo->prepare("DELETE FROM admin_sessions WHERE user_id = ?")->execute([$id]);
        $pdo->prepare("DELETE FROM admin_users WHERE id = ?")->execute([$id]);
        jsonResponse(["success" => true]);
    }

    jsonResponse(["error" => "Method not allowed"], 405);
} catch (Throwable $e) {
    jsonResponse(["error" => "Server error", "message" => $e->getMessage()], 500);
}
