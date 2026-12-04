<?php
    $navItems = [
        ["key" => "home",           "icon" => "home",               "href" => "dashboard.php"],
        ["key" => "assets",         "icon" => "cube",               "href" => "asset_list.php"],
        ["key" => "scan",           "icon" => "qr-code-outline",    "href" => "#", "action" => "scan-qr"],
        ["key" => "work-order",     "icon" => "calendar",           "href" => "my_work_order.php"],
        ["key" => "work-request",   "icon" => "construct",          "href" => "my_work_request.php"],
    ];

    require __DIR__ . '/views/bottom_nav_bar_view.php';
?>
