<!doctype html>
<html lang="en">

    <head>
        <meta cahrset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, minimum-scale=1, maximum-scale=1, viewport-fit=cover" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
        <meta name="theme-color" content="#1f5fd6">

        <title><?php echo htmlspecialchars($pageTitle, ENT_QUOTES); ?></title>
        
        <link rel="icon" type="image/png" href="assets/img/favicon.png?v=2" sizes="32x32">
        <link rel="apple-touch-icon" sizes="180x180" href="assets/img/icon/192x192.png">
        <link rel="stylesheet" href="<?php echo asset('assets/css/dashboard.css'); ?>">
        <link rel="manifest" href="__manifest.json">
    </head>

    <body class="kp-body">
        <div class="kp-app" data-user-id="<?php echo htmlspecialchars($user['ID'] ?? '', ENT_QUOTES); ?>">
            <!-- Header -->
            <header class="kp-header">
                <button type="button" class="kp-icon-btn" id="kpMenuBtn" aria-label="Menu" area-expanded="false">
                    <ion-icon name="menu-outline"></ion-icon>
                </button>
                <h1 class="kp-title"><?php echo htmlspecialchars($pageTitle, ENT_QUOTES); ?></h1>
            </header>

            <!-- Menu (hamburger) -->
            <div class="kp-menu" id="kpMenu" hidden>
                <div class="kp-menu-user">
                    <strong><?php echo htmlspecialchars($userName, ENT_QUOTES); ?></strong>
                    <?php if ($staffId): ?>
                        <span><?php echo htmlspecialchars($staffId, ENT_QUOTES); ?></span>
                    <?php endif; ?>
                </div>
                <a href="login.php?action=logout" class="kp-menu-link">
                    <ion-icon name="log-out-outline"></ion-icon> Logout
                </a>
            </div>
            <div class="kp-scrim" id="kpScrim" hidden></div>

            <main class="kp-main">
                <!-- Action Menu Tiles -->
                <section class="kp-tiles" aria-label="Quick Actions">
                    <?php foreach($tiles as $t): ?>
                        <a href="<?php echo htmlspecialchars($t['href'], ENT_QUOTES); ?>" class="kp-tile">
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
                        <h2>Upcoming Schedule</h2>
                        <button type="button" class="kp-link-btn" id="kpViewAll" hidden>View All</button>
                    </div>
                    <ul class="kp-list" id="kpScheduleList"></ul>
                </section>
             </main>

             <!-- Bottom Navigation Bar -->
             <nav class="kp-nav" aria-label="Main">
                <?php foreach ($navItems as $n): ?>
                    <a href="<?php echo htmlspecialchars($n['href'], ENT_QUOTES); ?>"
                       class="kp-nav-item<?php echo $n['key'] === $activeTab ? ' is-active' : ''; ?>"
                       <?php echo $n['key'] === $activeTab ? 'aria-current="page"' : ''; ?>
                    >
                        <ion-icon name="<?php echo htmlspecialchars($n['icon'], ENT_QUOTES); ?>"></ion-icon>
                        <span><?php echo htmlspecialchars($n['label'], ENT_QUOTES); ?></span>
                    </a>
                <?php endforeach; ?>
             </nav>
             <div class="kp-toast" id="kpToast" role="status" aria-live="polite"></div>
        </div>
        
        <script>const API_Asset = <?php echo json_encode(API_ASSET); ?>;</script>
        <script src="assets/js/lib/jquery-3.4.1.min.js"></script>
        <script type="module" src="https://unpkg.com/ionicons@5.0.0/dist/ionicons/ionicons.js"></script>
        <script src="assets/js/pwa.js"></script>
        <script src="<?php echo asset('assets/js/pages/dashboard.js'); ?>"></script>
    </body>
</html>