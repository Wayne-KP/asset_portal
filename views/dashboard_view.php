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
        <link rel="manifest" href="/asset_portal/manifest.json">
    </head>

    <!-- kp-dashboard-page for hide the arrow -->
    <body class="kp-body kp-dashboard-page">
        <div class="kp-app" data-user-id="<?php echo htmlspecialchars((isset($user['ID']) ? $user['ID'] : ''), ENT_QUOTES); ?>">
            <!-- Header -->
            <?php require __DIR__ . '/header_view.php'; ?>

            <main class="kp-main">
                <!-- Action Menu Tiles -->
                <section class="kp-tiles" aria-label="Quick Actions">
                    <?php foreach($tiles as $t): ?>
                        <a href="<?php echo htmlspecialchars($t['href'], ENT_QUOTES); ?>" class="kp-tile"<?php if (!empty($t['action'])): ?> data-action="<?php echo htmlspecialchars($t['action'], ENT_QUOTES); ?>"<?php endif; ?>>
                            <?php if (!empty($t['type'])): ?>
                                <span class="kp-badge" data-type="<?php echo htmlspecialchars($t['type'], ENT_QUOTES); ?>" hidden>0</span>
                            <?php endif; ?>
                            <span class="kp-tile-icon kp-tone-blue">
                                <ion-icon name="<?php echo htmlspecialchars($t['icon'], ENT_QUOTES); ?>"></ion-icon>
                            </span>
                            <span class="kp-tile-label"><?php echo htmlspecialchars($t['label'], ENT_QUOTES); ?></span>
                        </a>
                    <?php endforeach; ?>
                </section>

                <!-- Upcoming Schedules -->
                <section class="kp-schedule" id="kpSchedule" data-visible="<?php echo (int)$scheduleVisible; ?>">
                    <div class="kp-section-head">
                        <h2>Upcoming Schedule <span id="kpScheduleCount" class="kp-schedule-count"></span></h2>
                        <button type="button" class="kp-link-btn" id="kpViewAll" hidden>View All</button>
                    </div>
                    <ul class="kp-list" id="kpScheduleList"></ul>
                </section>
            </main>

            <!-- Bottom Nav Bar -->
            <?php require dirname(__DIR__) . '/bottom_nav_bar.php'; ?>
        </div>
        
        <script>const API_Asset = <?php echo json_encode(API_ASSET); ?>;</script>
        <script src="assets/js/lib/jquery-3.4.1.min.js"></script>
        <script src="assets/js/pwa.js"></script>
        <script src="<?php echo asset('assets/js/pages/dashboard.js'); ?>"></script>
        <script src="<?php echo asset('assets/js/notification.js'); ?>"></script>
    </body>
</html>