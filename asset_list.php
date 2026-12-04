<?php
    require __DIR__ . '/includes/bootstrap.php';

    $user = $_SESSION['user'] ?? [];
    $userName = $user['full_name'] ?? '';
    $staffId = $user['staff_id'] ?? '';

    $pageTitle = 'Asset List';
    $activeTab = 'assets';
    
    require __DIR__ . '/views/asset_list_view.php';
?>