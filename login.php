<?php
// Login logic only. The HTML lives in login_view.php.
require __DIR__ . '/includes/bootstrap.php';

$action = isset($_GET['action']) ? $_GET['action'] : "";

if ($action === "current_user") {
    jsonResponse([
        "success"   => isLoggedIn(),
        "userData"  => isset($_SESSION['user']) ? $_SESSION['user'] : null,
        "message"   => isLoggedIn() ? "" : "Not logged in",
        "PHPSESSID" => session_id()
    ]);
}

if ($action === "logout") {
    $_SESSION = [];

    if (ini_get("session.use_cookies")) {
        $params = session_get_cookie_params();
        setcookie(session_name(), "", time() - 42000,
            $params["path"], isset($params["domain"]) ? $params["domain"] : "",
            $params["secure"], $params["httponly"]);
    }
    session_destroy();
    goToPage("login.php");
}

$errorMessage = "";
$emailValue   = "";

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $email      = isset($_POST['email']) ? $_POST['email'] : "";
    $password   = isset($_POST['password']) ? $_POST['password'] : "";
    $emailValue = $email;

    if (!$email || !$password) {
        $errorMessage = "Please fill in email and password";
    } else {
        $ch = curl_init(API_INDEX . "/loginTest");
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_POST           => true,
            CURLOPT_HTTPHEADER     => ["Content-Type: text/plain"],
            CURLOPT_POSTFIELDS     => json_encode(["email" => $email, "password" => $password])
        ]);
        $response  = curl_exec($ch);
        $curlError = curl_error($ch);
        curl_close($ch);

        $result = json_decode($response ?: "", true);

        if ($curlError || !$response) {
            $errorMessage = "Login failed. Please try again.";
        } elseif (!empty($result['userData'])) {
            $u = $result['userData'];
            session_regenerate_id(true);

            $_SESSION['user'] = onlyPick($u, [
                "ID" => "ID", "user_id" => "ID",
                "full_name" => "full_name", "display_name" => "display_name",
                "passport" => "passport", "staff_id" => "staff_id",
                "user_login" => "user_login", "user_nicename" => "user_nicename",
                "user_role" => "user_role", "worker_type" => "worker_type",
                "company_id" => "company_id", "user_page" => "user_page",
                "leaderRole" => "leaderRole", "d_roles" => "d_roles",
                "hq" => "hq", "subcon_company_id" => "subcon_company_id",
                "subcon_company_title" => "subcon_company_title",
                "search_terminal" => "search_terminal", "block_scan" => "block_scan",
                "cost_center_id" => "cost_center_id", "gang_id" => "gang_id",
                "user_status" => "user_status"
            ]);

            session_write_close();
            goToPage("dashboard.php");
        } else {
            $errorMessage = isset($result['error']['text']) ? $result['error']['text'] : "Invalid login.";
        }
    }
}

require __DIR__ . '/views/login_view.php';