<?php 
/* The one function the rest of the portal calls to notify a user. */
require_once __DIR__ . '/fcm_service.php';
require_once __DIR__ . '/../repositories/device_repo.php';

// Sends a notification to every device of one user. Gives back how many were sent.
function ap_push_notify($userId, $title, $body, $url)
{
    if(!AP_SEND_PUSH){
        return 0;
    }

    $tokens = ap_push_repo_tokens($userId);
    $sent   = 0;

    foreach ($tokens as $token) {
        $result = ap_fcm_send($token, $title, $body, $url);

        if ($result === 'ok') {
            $sent++;
        } elseif ($result === 'dead') {
            ap_push_repo_delete($userId, $token);
        }
    }

    return $sent;
}