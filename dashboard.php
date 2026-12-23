<?php
require __DIR__ . '/includes/bootstrap.php';

$user = isset($_SESSION['user']) ? $_SESSION['user'] : [];
$userName = isset($user['full_name']) ? $user['full_name'] : '';
$staffId = isset($user['staff_id']) ? $user['staff_id'] : '';

$pageTitle = "Asset Maintenance";
$activeTab = "home"; // 1st active tab when load page
$scheduleVisible = 3; // schedule rows shown before "View All"

// Quick-action tiles ('badge' = red counter)
$tiles = [
    ["label" => "Assets",           "icon" => "cube-outline",       "href" => "asset_list.php"              , "type" => null],
    ["label" => "Scan QR Code",     "icon" => "qr-code-outline",    "href" => "#"                           , "type" => null , "action" => "scan-qr"],
    ["label" => "Work Order",       "icon" => "calendar-outline",   "href" => "my_work_order.php"           , "type" => "WO"],
    ["label" => "Work Request",     "icon" => "construct-outline",  "href" => "my_work_request.php"         , "type" => "WR"],
];

require __DIR__ . '/views/dashboard_view.php';

?>
