<?php
    require __DIR__ . '/includes/bootstrap.php';

    $user = isset($_SESSION['user']) ? $_SESSION['user'] : [];
    $userName = isset($user['full_name']) ? $user['full_name'] : '';
    $staffId = isset($user['staff_id']) ? $user['staff_id'] : '';

    $pageTitle = 'Create Work Request';

    $wrId =isset($_GET['id']) ? $_GET['id'] : '';
    
    require __DIR__ . '/views/create_work_request_view.php';
?>