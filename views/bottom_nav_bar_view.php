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
<?php endif; ?>