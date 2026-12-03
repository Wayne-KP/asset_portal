<?php
    require __DIR__ . '/includes/bootstrap.php';

    $user = $_SESSION['user'] ?? [];
    $userName = $user['full_name'] ?? '';
    $staffId = $user['staff_id'] ?? '';

    $pageTitle = 'Work Order';

    $wrId =isset($_GET['id']) ? $_GET['id'] : '';
    
    require __DIR__ . '/views/view_work_order_view.php';
?>