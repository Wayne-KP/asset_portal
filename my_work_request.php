<?php
    require __DIR__ . '/includes/bootstrap.php';

    $user = $_SESSION['user'] ?? [];
    $userName = $user['full_name'] ?? '';
    $staffId = $user['staff_id'] ?? '';

    $pageTitle = 'Work Requests';
    $activeTab = 'work-request';

    require __DIR__ . '/views/my_work_request_view.php';
?>