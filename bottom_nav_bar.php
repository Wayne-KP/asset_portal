<?php
    $navItems = [
        ["key" => "home",    "label" => "Home",    "icon" => "home",                "href" => "dashboard.php"],
        ["key" => "tasks",   "label" => "Tasks",   "icon" => "clipboard",           "href" => "#"],
        ["key" => "scan",    "label" => "Scan",    "icon" => "scan",                "href" => "#"],
        ["key" => "assets",  "label" => "Assets",  "icon" => "cube",                "href" => "#"],
        ["key" => "more",    "label" => "More",    "icon" => "ellipsis-horizontal", "href" => "#"],
    ];

    require __DIR__ . '/views/bottom_nav_bar_view.php';
?>
