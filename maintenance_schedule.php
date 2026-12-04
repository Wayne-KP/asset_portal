<?php
    require __DIR__ . '/includes/bootstrap.php';

    $user = $_SESSION['user'] ?? [];
    $userName = $user['full_name'] ?? '';
    $staffId = $user['staff_id'] ?? '';

    $pageTitle = 'Maintenance Schedule';

    $assetId = isset($_GET['asset_id']) ? $_GET['asset_id'] : '';
    
    require __DIR__ . '/views/maintenance_schedule_view.php';
?>