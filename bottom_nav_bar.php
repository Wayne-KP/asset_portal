<?php
    $navItems = [
        ["key" => "home",           "label" => "Home",          "icon" => "home",       "href" => "dashboard.php"],
        ["key" => "assets",         "label" => "Assets",        "icon" => "cube",       "href" => "asset_list.php"],
        ["key" => "scan",           "label" => "Scan",          "icon" => "scan",       "href" => "#", "action" => "scan-qr"],
        ["key" => "work-order",     "label" => "Work Order",    "icon" => "calendar",   "href" => "my_work_order.php"],
        ["key" => "work-request",   "label" => "Work Request",  "icon" => "construct",  "href" => "my_work_request.php"],
    ];

    require __DIR__ . '/views/bottom_nav_bar_view.php';
?>
