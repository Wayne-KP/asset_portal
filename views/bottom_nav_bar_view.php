<?php
    $currentActive = isset($activeTab) ? $activeTab : '';
?>

<!-- Bottom Navigation Bar -->
<nav class="kp-nav" aria-label="Main">
    <?php foreach ($navItems as $n): ?>
        <?php $isScan = (isset($n['action']) ? $n['action'] : '') === 'scan-qr'; ?>
        <a href="<?php echo htmlspecialchars($n['href'], ENT_QUOTES); ?>"
            class="kp-nav-item<?php echo $n['key'] === $currentActive ? ' is-active' : ''; ?>"
            <?php echo $isScan ? 'data-action="scan-qr"' : ''; ?>
            <?php echo $n['key'] === $currentActive ? 'aria-current="page"' : ''; ?>
        >
            <?php if ($isScan): ?>
                <span class="kp-nav-scan-circle">
                    <ion-icon name="<?php echo htmlspecialchars($n['icon'], ENT_QUOTES); ?>"></ion-icon>
                </span>
            <?php else: ?>
                <ion-icon name="<?php echo htmlspecialchars($n['icon'], ENT_QUOTES); ?>"></ion-icon>
            <?php endif; ?>
        </a>
    <?php endforeach; ?>
</nav>

<div class="kp-toast" id="kpToast" role="status" aria-live="polite"></div>

<?php if (empty($GLOBALS['kpScannerLoaded'])): $GLOBALS['kpScannerLoaded'] = true; ?>
    <link rel="stylesheet" href="<?php echo asset('assets/css/error_notification.css'); ?>">
    <link rel="stylesheet" href="<?php echo asset('assets/css/qr_scanner.css'); ?>">
    <script src="assets/js/lib/jsQR.js"></script>
    <script src="<?php echo asset('assets/js/notification.js'); ?>"></script>
    <script src="<?php echo asset('assets/js/pages/qr_scanner.js'); ?>"></script>

    <!-- 1. Firebase Compat SDK (must match v10.14.1 in sw.js) -->
    <script src="https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js"></script>
    <script src="https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js"></script>

    <!-- 2. Pass PHP config into the global AP object expected by push.js -->
    <script>
    window.AP = window.AP || {};
    AP.fcmConfig   = <?php echo AP_FCM_WEB_CONFIG; ?>;
    AP.fcmVapidKey = <?php echo json_encode(AP_FCM_VAPID_KEY); ?>;
    AP.pushSwUrl   = <?php echo json_encode(AP_APP_URL . '/sw.js'); ?>;
    </script>

    <!-- 3. Load push.js last (after jQuery, Firebase, and AP) -->
    <script src="<?php echo asset('push/push.js'); ?>"></script>
<?php endif; ?>