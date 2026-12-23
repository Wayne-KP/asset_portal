<!doctype html>
<html lang="en">

    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, minimum-scale=1, maximum-scale=1, viewport-fit=cover" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
        <meta name="theme-color" content="#1f5fd6">

        <title><?php echo htmlspecialchars("Asset Details", ENT_QUOTES); ?></title>
        
        <link rel="icon" type="image/png" href="assets/img/favicon.png?v=2" sizes="32x32">
        <link rel="apple-touch-icon" sizes="180x180" href="assets/img/icon/192x192.png">
        <link rel="stylesheet" href="<?php echo asset('assets/css/dashboard.css'); ?>">
        <link rel="stylesheet" href="<?php echo asset('assets/css/error_notification.css'); ?>">
        <link rel="stylesheet" href="<?php echo asset('assets/css/asset_details.css'); ?>">
        <link rel="manifest" href="/asset_portal/manifest.json">
    </head>

    <body class="kp-body">
        <div class="kp-app" data-user-id="<?php echo htmlspecialchars((isset($user['ID']) ? $user['ID'] : ''), ENT_QUOTES); ?>" data-asset-id="<?php echo htmlspecialchars((isset($_GET['asset_id']) ? $_GET['asset_id'] : ''), ENT_QUOTES); ?>">
            <!-- Header -->
            <?php require __DIR__ . '/header_view.php'; ?>

            <main class="kp-main kp-detail-main">
                
                <!-- Main Asset Card Container -->
                <div class="kp-detail-card">
                    
                    <!-- Top Section: Image + Main Title & Status -->
                    <div class="kp-detail-header">
                        <div class="kp-detail-thumb">
                            <img id="assetImage" src="" alt="Asset Image">
                        </div>
                        
                        <div class="kp-detail-title-group">
                            <p id="assetName" class="kp-detail-name"></p>
                            <span id="assetStatusBadge" class="kp-status-badge"></span>
                        </div>
                    </div>

                    <!-- Specifications Key-Value Rows -->
                    <div class="kp-spec-list">
                        <div class="kp-spec-row">
                            <span class="kp-spec-label">Serial Number</span>
                            <span id="assetSN" class="kp-spec-value"></span>
                        </div>

                        <div class="kp-spec-row">
                            <span class="kp-spec-label">Category</span>
                            <span id="assetCategory" class="kp-spec-value"></span>
                        </div>

                        <div class="kp-spec-row">
                            <span class="kp-spec-label">Brand</span>
                            <span id="assetBrand" class="kp-spec-value"></span>
                        </div>

                        <div class="kp-spec-row">
                            <span class="kp-spec-label">Model</span>
                            <span id="assetModel" class="kp-spec-value"></span>
                        </div>

                        <div class="kp-spec-row">
                            <span class="kp-spec-label">Supplier</span>
                            <span id="assetSupplier" class="kp-spec-value"></span>
                        </div>

                        <div class="kp-spec-row">
                            <span class="kp-spec-label">Location</span>
                            <span id="assetLocation" class="kp-spec-value"></span>
                        </div>

                        <div class="kp-spec-row">
                            <span class="kp-spec-label">Warranty</span>
                            <span id="assetWarranty" class="kp-spec-value"></span>
                        </div>

                        <div class="kp-spec-row">
                            <span class="kp-spec-label">Description</span>
                            <span id="assetDesc" class="kp-spec-value"></span>
                        </div>

                        <div class="kp-spec-row">
                            <span class="kp-spec-label">Next Service</span>
                            <span id="assetNextService" class="kp-spec-value"></span>
                        </div>
                    </div>

                    <!-- Action Menu Buttons -->
                    <div class="kp-action-menu">
                        <a href="maintenance_schedule.php?asset_id=<?php echo urlencode(isset($_GET['asset_id']) ? $_GET['asset_id'] : ''); ?>" id="btnViewSchedule" class="kp-action-item">
                            <div class="kp-action-left">
                                <ion-icon name="calendar-outline" class="kp-action-icon"></ion-icon>
                                <span>View Maintenance Schedule</span>
                            </div>
                            <ion-icon name="chevron-forward-outline" class="kp-action-arrow"></ion-icon>
                        </a>

                        <a href="service_history.php?asset_id=<?php echo urlencode(isset($_GET['asset_id']) ? $_GET['asset_id'] : ''); ?>" id="btnServiceHistory" class="kp-action-item">
                            <div class="kp-action-left">
                                <ion-icon name="time-outline" class="kp-action-icon"></ion-icon>
                                <span>View Service History</span>
                            </div>
                            <ion-icon name="chevron-forward-outline" class="kp-action-arrow"></ion-icon>
                        </a>

                        <a href="create_work_request.php?asset_id=<?php echo urlencode(isset($_GET['asset_id']) ? $_GET['asset_id'] : ''); ?>" id="btnReportBreakdown" class="kp-action-item">                            
                            <div class="kp-action-left">
                                <ion-icon name="warning" class="kp-action-icon"></ion-icon>
                                <span>Report Breakdown</span>
                            </div>
                            <ion-icon name="chevron-forward-outline" class="kp-action-arrow"></ion-icon>
                        </a>
                    </div>

                </div>
            </main>

            <!-- Bottom Nav Bar -->
            <?php require dirname(__DIR__) . '/bottom_nav_bar.php'; ?>
        </div>
    </body>

    <script>const API_Asset = <?php echo json_encode(API_ASSET); ?>;</script>
    <script src="assets/js/lib/jquery-3.4.1.min.js"></script>
    <script type="module" src="https://unpkg.com/ionicons@5.5.2/dist/ionicons/ionicons.esm.js"></script>
    <script nomodule src="https://unpkg.com/ionicons@5.5.2/dist/ionicons/ionicons.js"></script>
    <script src="<?php echo asset('assets/js/notification.js'); ?>"></script>
    <script src="<?php echo asset('assets/js/pages/asset_details.js'); ?>?v=<?php echo time(); ?>"></script>
</html>