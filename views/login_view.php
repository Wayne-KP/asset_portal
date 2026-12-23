<!doctype html>
<html lang="en">

    <head>
        <meta http-equiv="Content-Type" content="text/html; charset=utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, minimum-scale=1, maximum-scale=1, viewport-fit=cover" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
        <meta name="theme-color" content="#1f5fd6">

        <title>Asset Maintenance</title>
        
        <meta name="description" content="Asset Maintenance">
        <meta name="keywords" content="bootstrap 4, mobile template, cordova, phonegap, mobile, html" />
        <link rel="icon" type="image/png" href="assets/img/favicon.png?v=2" sizes="32x32">
        <link rel="apple-touch-icon" sizes="180x180" href="assets/img/icon/192x192.png">
        <link rel="stylesheet" href="assets/css/style.css?v=<?php echo time(); ?>">
        <link rel="stylesheet" href="assets/css/error_notification.css?v=<?php echo time(); ?>">
        <link rel="manifest" href="/asset_portal/manifest.json">
    </head>

    <body style="height: 100%; margin: 0;">
        <!-- App Capsule -->
        <div id="appCapsule"
            class="bg-full d-flex align-items-center justify-content-center"
            style="background: url('assets/img/login_screen.jpg'); background-size: cover;">

            <div class="login-form text-center w-100 px-4" style="max-width:400px;">
                <!-- loader -->
                <?php require 'loading.php'; ?>
                <!-- Form -->
                <div id="loginForm">
                    <!-- Logo -->
                    <div>
                        <img src="assets/img/logo.png" style="width:90px;height:90px;">
                    </div>
                    <p class="text-white mb-4" style="font-size: 14px;">
                        Site Attendance
                    </p>
                    <form id="loginFormElement" method="POST" action="login.php" onsubmit="handleLogin(event)">
                        <!-- Email -->
                        <div class="form-group">
                            <div class="input-group">
                                <input type="text" name="email" id="email" class="form-control <?php echo !empty($errorMessage) ? 'is-error' : ''; ?>" placeholder="User ID" value="<?php echo htmlspecialchars($emailValue, ENT_QUOTES); ?>">
                            </div>
                        </div>
                        <!-- Password -->
                        <div class="form-group position-relative">
                            <input type="password" name="password" id="password" class="form-control pr-5 <?php echo !empty($errorMessage) ? 'is-error' : ''; ?>" placeholder="Password">
                            <span id="passwordEyeToggle" onclick="togglePassword()" class="d-flex align-items-center justify-content-center text-white" style="position:absolute; right:10px; top:0; height:100%; cursor:pointer; display:none;">
                                <ion-icon id="eyeIcon" name="eye-off-outline"></ion-icon>
                            </span>
                        </div>
                        <!-- Buttons -->
                        <button type="submit" class="btn btn-light-login btn-block">
                            LOGIN
                        </button>
                    </form>
                </div>
            </div>
        </div>

        <script src="assets/js/lib/jquery-3.4.1.min.js"></script>
        <script type="module" src="https://unpkg.com/ionicons@5.0.0/dist/ionicons/ionicons.js"></script>
        <script src="assets/js/base.js"></script>
        <script src="assets/js/common.js?v=<?php echo time(); ?>"></script>
        <script src="assets/js/pwa.js"></script>
        <script src="assets/js/notification.js?v=<?php echo time(); ?>"></script>
        <?php if (!empty($errorMessage)): ?>
        <script>
            document.addEventListener('DOMContentLoaded', function () {
                showErrorNotification(<?php echo json_encode($errorMessage); ?>);
            });
        </script>
        <?php endif; ?>
        <script src="assets/js/pages/login.js?v=<?php echo time(); ?>"></script>
    </body>
</html>