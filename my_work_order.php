<?php
    require __DIR__ . '/includes/bootstrap.php';

    $user = isset($_SESSION['user']) ? $_SESSION['user'] : [];
    $userName = isset($user['full_name']) ? $user['full_name'] : '';
    $staffId = isset($user['staff_id']) ? $user['staff_id'] : '';

    $pageTitle = 'Work Order';
    $activeTab = 'work-order';

    require __DIR__ . '/views/my_work_order_view.php';
?>