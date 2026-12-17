<?php
    require __DIR__ . '/includes/bootstrap.php';

    $user = $_SESSION['user'] ?? [];
    $userName = $user['full_name'] ?? '';
    $staffId = $user['staff_id'] ?? '';

    $pageTitle = 'Schedule Details';

    $scheduleId = isset($_GET['sch_id']) ? $_GET['sch_id'] : '';

    require __DIR__ . '/views/view_schedule_view.php';
?>
