<!doctype html>
<html lang="en">

    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, minimum-scale=1, maximum-scale=1, viewport-fit=cover" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
        <meta name="theme-color" content="#1f5fd6">

        <title><?php echo htmlspecialchars("Service History", ENT_QUOTES); ?></title>
        
        <link rel="icon" type="image/png" href="assets/img/favicon.png?v=2" sizes="32x32">
        <link rel="apple-touch-icon" sizes="180x180" href="assets/img/icon/192x192.png">
        <link rel="stylesheet" href="<?php echo asset('assets/css/dashboard.css'); ?>">
        <link rel="stylesheet" href="<?php echo asset('assets/css/service_history.css'); ?>">
        <link rel="manifest" href="/asset_portal/manifest.json">
    </head>

    <body class="kp-body">
        <div class="kp-app" 
             data-user-id="<?php echo htmlspecialchars((isset($user['ID']) ? $user['ID'] : ''), ENT_QUOTES); ?>"
             data-asset-id="<?php echo htmlspecialchars((isset($_GET['asset_id']) ? $_GET['asset_id'] : ''), ENT_QUOTES); ?>">
            
            <!-- Header -->
            <?php require __DIR__ . '/header_view.php'; ?>

            <main class="kp-main">
                <!-- Toolbar with Sorting Button -->
                <div class="kp-toolbar">
                    <span class="kp-toolbar-count" id="serviceHistoryCount">0 Records</span>
                    <div class="kp-sort-group" id="sortControlGroup">
                        <button type="button" class="kp-sort-btn" id="openSortModalBtn" aria-haspopup="dialog" aria-controls="sortModal">
                            <ion-icon name="funnel-outline" class="kp-sort-btn-icon"></ion-icon>
                            <span id="currentSortLabel">Sort</span>
                        </button>
                        <button type="button" class="kp-sort-dir-btn" id="toggleSortDirBtn" aria-label="Toggle sort direction" hidden>
                            <ion-icon name="arrow-down-outline" id="currentSortDirIcon"></ion-icon>
                        </button>
                    </div>
                </div>

                <!-- Service History list container -->
                <div id="serviceHistoryList" class="mt-3"></div>
            </main>

            <!-- Slide-Up Sort Modal -->
            <div class="kp-modal-backdrop" id="sortModalBackdrop" aria-hidden="true"></div>
            <div class="kp-slideup-modal" id="sortModal" role="dialog" aria-modal="true" aria-labelledby="sortModalTitle" aria-hidden="true">
                <div class="kp-modal-handle"></div>
                <div class="kp-modal-header">
                    <h3 id="sortModalTitle" class="kp-modal-title">Sort By</h3>
                </div>
                <div class="kp-modal-body">
                    <button type="button" class="kp-sort-option is-selected" data-field="default" data-dir="asc" data-label="Sort">
                        <span class="kp-sort-text">Default order</span>
                        <span class="kp-sort-indicator" aria-hidden="true">
                            <ion-icon name="checkmark-outline"></ion-icon>
                        </span>
                    </button>
                    <button type="button" class="kp-sort-option" data-field="date" data-dir="desc" data-label="Schedule Date">
                        <span class="kp-sort-text">Schedule date</span>
                        <span class="kp-sort-indicator" aria-hidden="true"></span>
                    </button>
                    <button type="button" class="kp-sort-option" data-field="status" data-dir="asc" data-label="Status">
                        <span class="kp-sort-text">Status</span>
                        <span class="kp-sort-indicator" aria-hidden="true"></span>
                    </button>
                </div>
            </div>

            <!-- Bottom Nav Bar -->
            <?php require dirname(__DIR__) . '/bottom_nav_bar.php'; ?>
        </div>
    </body>

    <script>const API_Asset = <?php echo json_encode(API_ASSET); ?>;</script>
    <script src="assets/js/lib/jquery-3.4.1.min.js"></script>
    <script src="<?php echo asset('assets/js/pages/service_history.js'); ?>"></script>
</html>