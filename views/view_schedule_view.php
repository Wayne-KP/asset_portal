<!doctype html>
<html lang="en">

    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, minimum-scale=1, maximum-scale=1, viewport-fit=cover" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
        <meta name="theme-color" content="#1f5fd6">

        <title><?php echo htmlspecialchars($pageTitle, ENT_QUOTES); ?></title>

        <link rel="icon" type="image/png" href="assets/img/favicon.png?v=2" sizes="32x32">
        <link rel="apple-touch-icon" sizes="180x180" href="assets/img/icon/192x192.png">
        <link rel="stylesheet" href="<?php echo asset('assets/css/dashboard.css'); ?>">
        <link rel="stylesheet" href="<?php echo asset('assets/css/view_schedule.css'); ?>">
        <link rel="manifest" href="/asset_portal/manifest.json">
    </head>

    <body class="kp-body">
        <div class="kp-app" data-user-id="<?php echo htmlspecialchars((isset($user['ID']) ? $user['ID'] : ''), ENT_QUOTES); ?>">

            <!-- Header -->
            <?php require __DIR__ . '/header_view.php'; ?>

            <main class="kp-main">
                <!-- Schedule / Asset Summary Card -->
                <div class="kp-card kp-sch-summary-card" id="scheduleSummaryCard" style="display: none;">
                    <div class="kp-sch-summary-icon">
                        <ion-icon name="calendar-outline"></ion-icon>
                    </div>
                    <div class="kp-sch-summary-info">
                        <h3 class="kp-sch-summary-title" id="summaryTitle">-</h3>
                        <p class="kp-sch-summary-sub" id="summarySubcon">-</p>
                        <p class="kp-sch-summary-meta" id="summaryPeriod">-</p>
                    </div>
                </div>

                <!-- Checklist Card -->
                <div class="kp-card kp-sch-detail-card" id="checklistCard">
                    <div class="kp-sch-card-header">
                        <div class="kp-sch-card-icon-title">
                            <span class="kp-tile-icon kp-tone-blue">
                                <ion-icon name="checkbox-outline"></ion-icon>
                            </span>
                            <div>
                                <h3 class="kp-sch-card-title">Maintenance Checklist</h3>
                            </div>
                        </div>
                    </div>

                    <hr class="kp-sch-divider">

                    <div id="checklistContainer"></div>
                </div>

                <!-- Error / Empty State -->
                <div id="scheduleError" class="kp-card kp-sch-detail-card" style="display: none;">
                    <p class="text-center text-muted py-4" id="scheduleErrorMsg">Unable to load schedule checklist.</p>
                </div>

                <!-- Back Button -->
                <button type="button" class="kp-sch-back-btn" onclick="history.back()">
                    <ion-icon name="arrow-back-outline"></ion-icon>
                    Back
                </button>
            </main>

            <!-- Bottom Nav Bar -->
            <?php require dirname(__DIR__) . '/bottom_nav_bar.php'; ?>
        </div>

        <script>const API_Asset = <?php echo json_encode(API_ASSET); ?>;</script>
        <script src="assets/js/lib/jquery-3.4.1.min.js"></script>
        <script type="module" src="https://unpkg.com/ionicons@7.1.0/dist/ionicons/ionicons.esm.js"></script>
        <script nomodule src="https://unpkg.com/ionicons@7.1.0/dist/ionicons/ionicons.js"></script>
        <script src="<?php echo asset('assets/js/pages/view_schedule.js'); ?>"></script>
    </body>
</html>