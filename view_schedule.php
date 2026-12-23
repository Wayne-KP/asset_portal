<?php
    require __DIR__ . '/includes/bootstrap.php';

    $user = isset($_SESSION['user']) ? $_SESSION['user'] : [];
    $userName = isset($user['full_name']) ? $user['full_name'] : '';
    $staffId = isset($user['staff_id']) ? $user['staff_id'] : '';

    $pageTitle = 'Schedule Details';

    $scheduleId = isset($_GET['sch_id']) ? $_GET['sch_id'] : '';

    require __DIR__ . '/views/view_schedule_view.php';
?>
