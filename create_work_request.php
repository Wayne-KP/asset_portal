<?php
    require __DIR__ . '/includes/bootstrap.php';

    $user = $_SESSION['user'] ?? [];
    $userName = $user['full_name'] ?? '';
    $staffId = $user['staff_id'] ?? '';

    $pageTitle = 'Create Work Request';

    $wrId =isset($_GET['id']) ? $_GET['id'] : '';
    
    require __DIR__ . '/views/create_work_request_view.php';
?>