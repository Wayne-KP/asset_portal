<!-- Header -->
<header class="kp-header">
    <button type="button" class="kp-icon-btn goBack" aria-label="Back">
        <ion-icon name="chevron-back-outline"></ion-icon>
    </button>
    <h1 class="kp-title"><?php echo htmlspecialchars(isset($pageTitle) ? $pageTitle : 'Asset Maintenance', ENT_QUOTES); ?></h1>
    <button type="button" class="kp-icon-btn" id="kpMenuBtn" aria-label="Menu" area-expanded="false">
        <ion-icon name="person-circle"></ion-icon>
    </button>
</header>

<!-- Menu (hamburger) -->
<div class="kp-menu" id="kpMenu">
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
<div class="kp-scrim" id="kpScrim"></div>

<script src="assets/js/lib/jquery-3.4.1.min.js"></script>
<script type="module" src="https://unpkg.com/ionicons@5.0.0/dist/ionicons/ionicons.js"></script>
<script src="assets/js/base.js"></script>
<script src="assets/js/pages/header.js"></script>