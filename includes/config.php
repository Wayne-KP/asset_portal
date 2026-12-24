<?php
/* Settings only. No logic, no SQL. */

define('AP_APP_URL', '/asset_portal');

// Push notifications with Firebase Cloud Messaging. These values are public: any page that uses Firebase shows them. The secret key file is set in includes/secrets.php (AP_FCM_KEY_FILE).
define('AP_FCM_PROJECT_ID', 'asset-test-1c9a4');
define('AP_FCM_VAPID_KEY', 'BFh1rFj3lMFwb-ayh1k7_nvHLsT8ZGJpF8Q4W7wd6JlnWu2CYw0rb7q7L3pR3yHgp7mJGZftmNekfeiwPcH-JvQ');
define('AP_FCM_WEB_CONFIG', json_encode(array(
    'apiKey'=> "AIzaSyDwHJhuANAel0rIJnj8ZKhX8ewV9cgjqIo",
    'authDomain'=> "asset-test-1c9a4.firebaseapp.com",
    'projectId'=> "asset-test-1c9a4",
    'storageBucket'=> "asset-test-1c9a4.firebasestorage.app",
    'messagingSenderId'=> "938348606449",
    'appId'=> "1:938348606449:web:6dd98e9149335d01a2ca50"
)));

// false: no push notification is sent (the message is only written to the PHP error log).
define('AP_SEND_PUSH', true);

// Mail server and Firebase key file, not part of the code (see includes/secrets.php).
if (is_file(__DIR__ . '/secrets.php')) {
    require __DIR__ . '/secrets.php';
}