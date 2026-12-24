<?php
/* Standalone AJAX endpoint for push notifications. */
require __DIR__ . '/../includes/bootstrap.php';
require __DIR__ . '/repositories/device_repo.php';

if (empty($_SESSION['user'])) {
    jsonResponse(array('ok' => false, 'error' => 'Not logged in'));
}

$userId = isset($_SESSION['user']['id']) ? (int) $_SESSION['user']['id']
        : (isset($_SESSION['user']['user_id']) ? (int) $_SESSION['user']['user_id'] : 0);
$action = isset($_POST['action']) ? $_POST['action'] : '';

switch ($action) {

    case 'saveDevice':
        $token    = trim(isset($_POST['token']) ? (string) $_POST['token'] : '');
        $platform = isset($_POST['platform']) ? (string) $_POST['platform'] : 'web';
        if (!in_array($platform, array('web', 'ios', 'android'), true)) {
            $platform = 'web';
        }
        if ($userId <= 0 || $token === '' || strlen($token) > 4096) {
            jsonResponse(array('ok' => false, 'error' => 'Invalid user or device token', 'user_id' => $userId));
        }

        $agent = isset($_SERVER['HTTP_USER_AGENT']) ? substr($_SERVER['HTTP_USER_AGENT'], 0, 255) : '';
        $res   = ap_push_repo_save($userId, $token, $platform, $agent);
        jsonResponse(array('ok' => !empty($res['success']), 'api' => $res));
        break;

    case 'notifyWr':
        require_once __DIR__ . '/asset_notify.php';

        $targetUserId = isset($_POST['user_id']) ? (int) $_POST['user_id'] : 0;
        $message      = trim(isset($_POST['message']) ? (string) $_POST['message'] : '');
        $wrId         = isset($_POST['wr_id']) ? (int) $_POST['wr_id'] : 0;

        if ($targetUserId > 0 && $message !== '') {
            ap_push($targetUserId, $message, $wrId);
        }
        jsonResponse(array('ok' => true));
        break;

    default:
        jsonResponse(array('ok' => false, 'error' => 'Unknown action'));
}