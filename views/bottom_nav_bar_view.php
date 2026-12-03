<?php
    $currentActive = $activeTab ?? '';
?>

<!-- Floating Home Button -->
<a href="dashboard.php" class="kp-fab-home" aria-label="Home">
    <ion-icon name="home-sharp"></ion-icon>
</a>

<!-- Bottom Navigation Bar -->
<nav class="kp-nav" aria-label="Main">
    <?php foreach ($navItems as $n): ?>
        <a href="<?php echo htmlspecialchars($n['href'], ENT_QUOTES); ?>"
            class="kp-nav-item<?php echo $n['key'] === $currentActive ? ' is-active' : ''; ?>"
            <?php echo $n['key'] === $currentActive ? 'aria-current="page"' : ''; ?>
        >
            <ion-icon name="<?php echo htmlspecialchars($n['icon'], ENT_QUOTES); ?>"></ion-icon>
            <span><?php echo htmlspecialchars($n['label'], ENT_QUOTES); ?></span>
        </a>
    <?php endforeach; ?>
</nav>
<div class="kp-toast" id="kpToast" role="status" aria-live="polite"></div>