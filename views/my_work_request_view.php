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
        <link rel="stylesheet" href="<?php echo asset('assets/css/my_work_request.css'); ?>">
        <link rel="manifest" href="/asset_portal/manifest.json">
    </head>

    <body class="kp-body">
        <div class="kp-app" data-user-id="<?php echo htmlspecialchars((isset($user['ID']) ? $user['ID'] : ''), ENT_QUOTES); ?>">
            <!-- Header -->
            <?php require __DIR__ . '/header_view.php'; ?>

            <main class="kp-main">
                <!-- Filter Tabs / Buttons -->
                <div class="kp-filters" role="tablist" aria-label="Work Request Filters">
                    <button type="button" class="kp-filter-btn is-active" data-filter="all">All</button>
                    <button type="button" class="kp-filter-btn" data-filter="open">Open</button>
                    <button type="button" class="kp-filter-btn" data-filter="in progress">In Progress</button>
                    <button type="button" class="kp-filter-btn" data-filter="complete">Complete</button>
                </div>

                <!-- Work request list container -->
                <div id="workRequestList" class="mt-3"></div>

                <!-- Pagination -->
                <div id="workRequestPagination"></div>
            </main>

            <!-- Bottom Nav Bar -->
            <?php require dirname(__DIR__) . '/bottom_nav_bar.php'; ?>
        </div>
    </body>

    <script>const API_Asset = <?php echo json_encode(API_ASSET); ?>;</script>
    <script src="assets/js/lib/jquery-3.4.1.min.js"></script>
    <script src="<?php echo asset('assets/js/pages/my_work_request.js'); ?>"></script>
</html>
