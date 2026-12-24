<?php 
/* Talks to Firebase Cloud Messaging. No library: PHP 5.6 can do it with openssl and cURL.*/

// The base64 form that JWT tickets use
function ap_fcm_base64url($data)
{
    return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
}

// The secret key file as a list, or false when it cannot be read.
function ap_fcm_key()
{
    if(!is_readable(AP_FCM_KEY_FILE)){
        error_log('Push: key file not found or not readable: ' . AP_FCM_KEY_FILE);
        return false;
    }

    $key = json_decode(file_get_contents(AP_FCM_KEY_FILE), true);

    return isset($key['client_email'], $key['private_key']) ? $key : false;
}

// POST to a web address with cURL. Gives back array('status' => 200, 'body' => reply as a list or null).
function ap_fcm_post($url, $body, array $headers)
{
    $ch = curl_init($url);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, $body);
    curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_TIMEOUT, 15);

    $reply = curl_exec($ch);
    $status = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);

    if($reply === false){
        error_log('Push: cURL error: ' . curl_error($ch));
    }
    curl_close($ch);

    return array(
        'status' => $status,
        'body'  => $reply === false ? null : json_decode($reply, true)
    );
}

function ap_fcm_access_token()
{
    $cacheFile = sys_get_temp_dir() . '/ap_fcm_token.json';
    if (is_file($cacheFile)) {
        $cached = json_decode(file_get_contents($cacheFile), true);
        if (!empty($cached['token']) && !empty($cached['expires']) && $cached['expires'] > time()) {
            return $cached['token'];
        }
    }

    $key = ap_fcm_key();
    if(!$key){
        return false;
    }

    $now    = time();
    $header = ap_fcm_base64url(json_encode(array('alg' => 'RS256', 'typ' => 'JWT')));
    $claims = ap_fcm_base64url(json_encode(array(
        'iss'   => $key['client_email'],
        'scope' => 'https://www.googleapis.com/auth/firebase.messaging',
        'aud'   => 'https://oauth2.googleapis.com/token',
        'iat'   => $now,
        'exp'   => $now + 3600
    )));
    $unsigned = $header . '.' . $claims;

    $signature = '';
    if(!openssl_sign($unsigned, $signature, $key['private_key'], OPENSSL_ALGO_SHA256)){
        error_log('Push: could not sign the ticket.');
        return false;
    }
    $jwt = $unsigned . '.' . ap_fcm_base64url($signature);

    $res = ap_fcm_post(
        'https://oauth2.googleapis.com/token',
        http_build_query(array(
            'grant_type' => 'urn:ietf:params:oauth:grant-type:jwt-bearer',
            'assertion'  => $jwt
        )),
        array('Content-Type: application/x-www-form-urlencoded')
    );

    if ($res['status'] !== 200 || empty($res['body']['access_token'])) {
        error_log('Push: token request failed, status ' . $res['status']);
        return false;
    }

    $token = $res['body']['access_token'];
    file_put_contents($cacheFile, json_encode(array(
        'token'   => $token,
        'expires' => $now + 3000
    )));
    return $token;
}

// Sends one notification to one device token.
function ap_fcm_send($token, $title, $body, $url)
{
    $access = ap_fcm_access_token();
    if(!$access){
        return 'error';
    }

    $payload = json_encode(array(
        'message' => array(
            'token'         => $token,
            'notification'  => array('title' => $title, 'body'  => $body),
            'data'          => array('url' => $url),
            'webpush' => array(
                'notification' => array(
                    // Need to ask later
                    'icon'  => 'https://attend.volv.my/staff_portal_test/shared/icons/notification-icon.png',
                    'badge' => 'https://attend.volv.my/staff_portal_test/shared/icons/notification-badge.png'
                ),
                'fcm_options'  => array('link' => $url)
            )
        )
    ));

    $res = ap_fcm_post(
        'https://fcm.googleapis.com/v1/projects/' . AP_FCM_PROJECT_ID . '/messages:send',
        $payload,
        array('Authorization: Bearer ' . $access, 'Content-Type: application/json')
    );

    if ($res['status'] === 200) {
        return 'ok';
    }
    if ($res['status'] === 404) {
        return 'dead';
    }

    error_log('Push: send failed, status ' . $res['status']);
    return 'error';
}