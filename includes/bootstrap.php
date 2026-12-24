<?php
require_once __DIR__ . '/config.php';
// Shared by every page: session setup + helper functions.

const APP_DEBUG = true; // set to false in production

// API URL
const API_INDEX = "https://attend.volv.my/app_api/api/index.php";
const API_ASSET = "https://attend.volv.my/app_api/api/asset_api.php";

ini_set('display_errors', APP_DEBUG ? 1 : 0);
ini_set('display_startup_errors', APP_DEBUG ? 1 : 0);
error_reporting(E_ALL);

$sessionPath = dirname(__DIR__) . "/sessions";
if (!is_dir($sessionPath)) {
    mkdir($sessionPath, 0700, true);
}
ini_set("session.save_path", $sessionPath);

$secure = isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on';
$lifetime = 400 * 24 * 60 * 60; // 400 days

ini_set('session.gc_maxlifetime', $lifetime); // keep the session on the server

if (PHP_VERSION_ID >= 70300) {
    session_set_cookie_params([
        'lifetime' => $lifetime,
        'path'     => '/',
        'domain'   => '',
        'secure'   => $secure,
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
} else {
    session_set_cookie_params($lifetime, '/; samesite=Lax', '', $secure, true);
}

session_start();

// Restart the 400 days every time a page is opened
if (isset($_SESSION['user'])) {
    if (PHP_VERSION_ID >= 70300) {
        setcookie(session_name(), session_id(), [
            'expires'  => time() + $lifetime,
            'path'     => '/',
            'domain'   => '',
            'secure'   => $secure,
            'httponly' => true,
            'samesite' => 'Lax',
        ]);
    } else {
        setcookie(session_name(), session_id(), time() + $lifetime, '/; samesite=Lax', '', $secure, true);
    }
}

function jsonResponse($data) {
    header("Content-Type: application/json");
    echo json_encode($data);
    exit;
}

function onlyPick($src, $map) {
    $out = [];
    foreach ($map as $newKey => $oldKey) {
        $out[$newKey] = isset($src[$oldKey]) ? $src[$oldKey] : "";
    }
    return $out;
}

function goToPage($page) {
    header("Location: " . $page);
    exit;
}

function isLoggedIn() {
    return isset($_SESSION['user']);
}

// Redirect to login if no session (At top of every page)
function requireLogin() {
    if (!isLoggedIn()) {
        goToPage('login.php');
    }
}

// Escape output for HTML
function asset($path) {
    $file = dirname(__DIR__) . '/' . $path;
    return $path . (file_exists($file) ? '?v=' . filemtime($file) : '');
}

$currentPage = basename(isset($_SERVER['PHP_SELF']) ? $_SERVER['PHP_SELF'] : '');
if (!in_array($currentPage, ['login.php', 'index.php'], true)) {
    requireLogin();
    if (!isset($_SESSION['user']) || empty($_SESSION['user'])) {
        goToPage('login.php');
    }
}