<?php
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
session_set_cookie_params(0, '/; samesite=Lax', '', $secure, true);
session_start();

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