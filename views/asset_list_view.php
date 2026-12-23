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
        <link rel="stylesheet" href="<?php echo asset('assets/css/asset_list.css'); ?>">
        <link rel="manifest" href="/asset_portal/manifest.json">
    </head>

    <body class="kp-body">
        <div class="kp-app" data-user-id="<?php echo htmlspecialchars((isset($user['ID']) ? $user['ID'] : ''), ENT_QUOTES); ?>">
            <!-- Header -->
            <?php require __DIR__ . '/header_view.php'; ?>

            <main class="kp-main">
                <!-- Search & Filter Bar Row -->
                <div class="kp-search-filter-row">
                    <div class="kp-search-box">
                        <ion-icon name="search-outline" class="kp-search-icon"></ion-icon>
                        <input type="text" id="assetSearchInput" class="kp-search-input" placeholder="Search asset name, code, location..." autocomplete="off">
                        <button type="button" id="assetSearchClear" class="kp-search-clear" style="display: none;" aria-label="Clear search">
                            <ion-icon name="close-circle"></ion-icon>
                        </button>
                    </div>
                    <button type="button" id="assetFilterBtn" class="kp-filter-icon-btn" aria-label="Filter">
                        <ion-icon name="options-outline"></ion-icon>
                    </button>
                </div>
                 
                <!-- Asset List container -->
                <div id="assetList" class="mt-3"></div>

                <!-- Pagination -->
                <div id="assetPagination"></div>

                <!-- Slide-Up Filter Modal / Bottom Sheet -->
                <div id="assetFilterOverlay" class="kp-filter-overlay" style="display: none;">
                    <div class="kp-filter-sheet" id="assetFilterSheet">
                        <!-- Sheet Header -->
                        <div class="kp-sheet-header">
                            <button type="button" class="kp-sheet-close" id="assetFilterClose" aria-label="Close">
                                <ion-icon name="close-outline"></ion-icon>
                            </button>
                            <h3 class="kp-sheet-title">Filter</h3>
                            <button type="button" class="kp-sheet-reset" id="assetFilterReset">Reset</button>
                        </div>

                        <!-- Sheet Body (Scrollable) -->
                        <div class="kp-sheet-body">
                            <!-- Type / Quick Filters (Pills) -->
                            <div class="kp-filter-section">
                                <h4 class="kp-filter-heading">Status</h4>
                                <div class="kp-pill-group" id="filterStatusGroup">
                                    <button type="button" class="kp-filter-pill is-active" data-status="all">All</button>
                                    <button type="button" class="kp-filter-pill" data-status="occupy">Occupy</button>
                                    <button type="button" class="kp-filter-pill" data-status="damaged">Damaged</button>
                                    <button type="button" class="kp-filter-pill" data-status="standby">Standby</button>
                                    <button type="button" class="kp-filter-pill" data-status="dispose">Dispose</button>
                                </div>
                            </div>

                            <!-- Category Filter -->
                            <div class="kp-filter-section">
                                <div class="kp-section-toggle" id="toggleCategorySection">
                                    <h4 class="kp-filter-heading">Category</h4>
                                    <ion-icon name="chevron-down-outline" class="kp-toggle-arrow"></ion-icon>
                                </div>
                                <div class="kp-checkbox-list" id="filterCategoryList">
                                    <!-- Populated dynamically via JS -->
                                </div>
                            </div>

                            <!-- Brand Filter -->
                            <div class="kp-filter-section">
                                <div class="kp-section-toggle" id="toggleBrandSection">
                                    <h4 class="kp-filter-heading">Brand</h4>
                                    <ion-icon name="chevron-down-outline" class="kp-toggle-arrow"></ion-icon>
                                </div>
                                <div class="kp-checkbox-list" id="filterBrandList">
                                    <!-- Populated dynamically via JS -->
                                </div>
                            </div>

                            <!-- Resident / Location Filter -->
                            <div class="kp-filter-section">
                                <div class="kp-section-toggle" id="toggleResidentSection">
                                    <h4 class="kp-filter-heading">Resident / Location</h4>
                                    <ion-icon name="chevron-down-outline" class="kp-toggle-arrow"></ion-icon>
                                </div>
                                <div class="kp-checkbox-list" id="filterResidentList">
                                    <!-- Populated dynamically via JS -->
                                </div>
                            </div>
                        </div>

                        <!-- Sheet Footer (Fixed Apply Button) -->
                        <div class="kp-sheet-footer">
                            <button type="button" class="kp-apply-filter-btn" id="assetFilterApply">
                                Apply Filter
                            </button>
                        </div>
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
    <script src="<?php echo asset('assets/js/pages/asset_list.js'); ?>?v=<?php echo time(); ?>"></script>
</html>
