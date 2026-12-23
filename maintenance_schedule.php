<?php
    require __DIR__ . '/includes/bootstrap.php';

    $user = isset($_SESSION['user']) ? $_SESSION['user'] : [];
    $userName = isset($user['full_name']) ? $user['full_name'] : '';
    $staffId = isset($user['staff_id']) ? $user['staff_id'] : '';

    $pageTitle = 'Maintenance Schedule';

    $assetId = isset($_GET['asset_id']) ? $_GET['asset_id'] : '';
    
    require __DIR__ . '/views/maintenance_schedule_view.php';
?>