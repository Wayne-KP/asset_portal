<!doctype html>
<html lang="en">

    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, minimum-scale=1, maximum-scale=1, viewport-fit=cover" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
        <meta name="theme-color" content="#1f5fd6">

        <title><?php echo htmlspecialchars("Asset Maintenance", ENT_QUOTES); ?></title>
        
        <link rel="icon" type="image/png" href="assets/img/favicon.png?v=2" sizes="32x32">
        <link rel="apple-touch-icon" sizes="180x180" href="assets/img/icon/192x192.png">
        <link rel="stylesheet" href="<?php echo asset('assets/css/dashboard.css'); ?>">
        <link rel="stylesheet" href="<?php echo asset('assets/css/error_notification.css'); ?>">
        <link rel="stylesheet" href="<?php echo asset('assets/css/complete_work.css'); ?>">
        <link rel="manifest" href="/asset_portal/manifest.json">
    </head>

    <body class="kp-body">
        <div class="kp-app" data-user-id="<?php echo htmlspecialchars((isset($user['ID']) ? $user['ID'] : ''), ENT_QUOTES); ?>">
            <!-- Header -->
            <?php require __DIR__ . '/header_view.php'; ?>

            <main class="kp-main">
                <div class="kp-success-card" style="background: transparent;">
                    <!-- Success Tick Icon -->
                    <div class="kp-success-icon-wrap">
                        <ion-icon name="checkmark-outline"></ion-icon>
                    </div>

                    <h2 class="kp-success-title">Work Request Completed!</h2>
                    
                    <!-- Structured Details Box -->
                    <div class="kp-completed-details-box">
                        <ul class="kp-details-list">
                            <li>
                                <span class="kp-label">No.:</span>
                                <span class="kp-value kp-detail-req-no"></span>
                            </li>
                            <li>
                                <span class="kp-label">Asset:</span>
                                <span class="kp-value kp-detail-asset"></span>
                            </li>
                            <li>
                                <span class="kp-label">Date:</span>
                                <span class="kp-value kp-detail-date"></span>
                            </li>
                            <li class="kp-detail-column">
                                <span class="kp-label">Remarks:</span>
                                <p class="kp-detail-remarks"></p>
                            </li>
                        </ul>
                    </div>

                    <a href="my_work_request.php" class="kp-btn kp-btn-primary kp-back-btn">
                        <ion-icon name="arrow-back-outline"></ion-icon>
                        <span>Back to My Work Requests</span>
                    </a>
                </div>
            </main>

            <!-- Bottom Nav Bar -->
            <?php require dirname(__DIR__) . '/bottom_nav_bar.php'; ?>
        </div>
        
        <script>const API_Asset = <?php echo json_encode(API_ASSET ? API_ASSET : ''); ?>;</script>
        <script src="assets/js/lib/jquery-3.4.1.min.js"></script>
        <script type="module" src="https://unpkg.com/ionicons@5.5.2/dist/ionicons/ionicons.esm.js"></script>
        <script nomodule src="https://unpkg.com/ionicons@5.5.2/dist/ionicons/ionicons.js"></script>
        <script src="<?php echo asset('assets/js/notification.js'); ?>"></script>
        <script src="<?php echo asset('assets/js/pages/complete_work.js'); ?>"></script>
    </body>
</html>