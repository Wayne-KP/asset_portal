<?php
/* Calls asset_api.php for push notification devices. */

function ap_push_api_post($endpoint, array $payload)
{
    $url = rtrim(API_ASSET, '/') . '/' . ltrim($endpoint, '/');

    $ch = curl_init($url);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));
    curl_setopt($ch, CURLOPT_HTTPHEADER, array('Content-Type: application/json'));
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_TIMEOUT, 15);

    $reply = curl_exec($ch);
    if ($reply === false) {
        error_log('Push API cURL error (' . $endpoint . '): ' . curl_error($ch));
    }
    curl_close($ch);

    return $reply === false ? null : json_decode($reply, true);
}

// Save a device for a user (inserts new or updates existing via ON DUPLICATE KEY UPDATE).
function ap_push_repo_save($userId, $token, $platform, $userAgent)
{
    return ap_push_api_post('insertPushDevices', array(
        'user_id'    => (int) $userId,
        'token_hash' => sha1($token),
        'token'      => $token,
        'platform'   => $platform,
        'user_agent' => $userAgent,
    ));
}

// Every device token of one user.
function ap_push_repo_tokens($userId)
{
    $res = ap_push_api_post('findAllPushDevices', array(
        'user_id' => (int) $userId,
    ));

    $tokens = array();
    if (!empty($res['feedData']) && is_array($res['feedData'])) {
        foreach ($res['feedData'] as $row) {
            if (!empty($row['token'])) {
                $tokens[] = $row['token'];
            }
        }
    }
    return $tokens;
}

// Forget a device, for example when Firebase says its token no longer works.
function ap_push_repo_delete($userId, $token)
{
    return ap_push_api_post('deletePushDevicesByHashToken', array(
        'user_id'    => (int) $userId,
        'token_hash' => array(sha1($token)),
    ));
}