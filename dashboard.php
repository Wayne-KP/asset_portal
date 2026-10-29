<?php
require __DIR__ . '/includes/bootstrap.php';
requireLogin();

$user = $_SESSION['user'] ?? [];
$userName = $user['full_name'] ?? '';
$staffId = $user['staff_id'] ?? '';

$pageTitle = "Asset Maintenance";
$scheduleVisible = 3; // schedule rows shown before "View All"
$activeTab = "home"; // 1st active tab when load page

// Quick-action tiles ('badge' = red counter)
$tiles = [
    ["label" => "Assets",           "icon" => "cube-outline",       "href" => "#"       , "type" => null],
    ["label" => "Scan QR Code",     "icon" => "qr-code-outline",    "href" => "#"       , "type" => null],
    ["label" => "Work Order",       "icon" => "calendar-outline",   "href" => "#"       , "type" => "WO"],
    ["label" => "Work Request",     "icon" => "construct-outline",  "href" => "#"       , "type" => "WR"],
];

// Bottom navigation
$navItems = [
    ["key" => "home",   "label" => "Home",   "icon" => "home",         "href" => "dashboard.php"],
    ["key" => "tasks",  "label" => "Tasks",  "icon" => "clipboard",    "href" => "#"],
    ["key" => "scan",   "label" => "Scan",   "icon" => "scan",         "href" => "#"],
    ["key" => "assets", "label" => "Assets", "icon" => "cube",         "href" => "#"],
    ["key" => "more",   "label" => "More",   "icon" => "ellipsis-horizontal", "href" => "#"],
];

require __DIR__ . '/views/dashboard_view.php';

?>
