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
        <link rel="stylesheet" href="<?php echo asset('assets/css/view_work_request.css'); ?>">
        <link rel="stylesheet" href="<?php echo asset('assets/css/error_notification.css'); ?>">
        <link rel="manifest" href="/asset_portal/manifest.json">
    </head>

   <body class="kp-body">
        <div class="kp-app" data-user-id="<?php echo htmlspecialchars((isset($user['ID']) ? $user['ID'] : ''), ENT_QUOTES); ?>">
            
            <!-- Header -->
            <?php require __DIR__ . '/header_view.php'; ?>

            <main class="kp-main">
                <!-- Detail Card Container -->
                <div class="kp-card kp-detail-card">
                    
                    <!-- Card Top Info -->
                    <div class="kp-card-header">
                        <div class="kp-card-icon-title">
                            <span class="kp-tile-icon kp-tone-red">
                                <ion-icon name="construct-outline"></ion-icon>
                            </span>
                            <div>
                                <h3 class="kp-card-title"></h3>
                                <p class="kp-card-subtitle"></p>
                            </div>
                        </div>
                        <span class='kp-card-status'></span>
                    </div>

                    <hr class="kp-divider">

                    <!-- Detail Rows -->
                    <ul class="kp-details-list">
                        <li>
                            <span class="kp-label">Title:</span>
                            <span class="kp-value kp-card-wr-title"></span>
                        </li>
                        <li>
                            <span class="kp-label">Location:</span>
                            <span class="kp-value kp-card-wr-location"></span>
                        </li>
                        <li>
                            <span class="kp-label">Priority:</span>
                            <span class="kp-value kp-card-priority"></span>
                        </li>
                        <li>
                            <span class="kp-label">Reported By:</span>
                            <span class="kp-value kp-card-reported"></span>
                        </li>
                        <li>
                            <span class="kp-label">Created Date:</span>
                            <span class="kp-value kp-card-date"></span>
                        </li>
                    </ul>
                </div>

                <!-- For Complete Status (Display complete date & remark) -->
                <div class="kp-complete-details"></div>

                <!-- Photos & Documents Card (Display Only) -->
                <div class="kp-card kp-detail-card">
                    <div class="kp-section-head">
                        <h3 class="kp-card-photo-title">Photos & Documents</h3>
                    </div>
                    
                    <!-- Attachment Grid / List Preview (For In Progress Only) -->
                    <div class="kp-attachments-grid">
                        <div class="kp-thumb-card kp-upload-trigger kp-progress-only" title="Add Photo" style="display: none;">
                            <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; width: 100%; height: 100%;">
                                <ion-icon name="camera-outline" style="font-size: 24px; color: #6c757d;"></ion-icon>
                                <span style="font-size: 11px; color: #6c757d; margin-top: 4px; font-weight: 500;">Add Photo</span>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Hidden Remark Section (For In Progress Only) (Display only for Complete) -->
                <div id="kpRemarkContainer" class="kp-remark-container">
                    <label for="kpRemarkText" class="kp-card-photo-title">
                        Remarks <span class="kp-required">*</span>
                    </label>
                    <textarea id="kpRemarkText" class="kp-remark-textarea" rows="5" placeholder="Enter work description or remarks here..."></textarea>
                </div>

                <!-- Custom Photo Source Choice Modal -->
                <div id="kpSourceModal" class="kp-source-modal-overlay" style="display: none;">
                    <div class="kp-source-modal-sheet">
                        <div class="kp-source-modal-title">Select Photo Source</div>
                        <button type="button" class="kp-source-btn" id="kpBtnCamera">
                            <ion-icon name="camera-outline" style="font-size: 20px;"></ion-icon> 
                            Take Photo
                        </button>
                        <button type="button" class="kp-source-btn" id="kpBtnAlbum">
                            <ion-icon name="images-outline" style="font-size: 20px;"></ion-icon> 
                            Choose from Album
                        </button>
                        <button type="button" class="kp-source-btn kp-source-cancel" id="kpBtnCancel">Cancel</button>
                    </div>
                </div>

                <!-- Hidden File Input -->
                <input type="file" id="kpFileUploader" accept="image/*" style="display: none;">
                <input type="file" id="galleryInput" accept="image/*" capture="environment" style="display: none;">

                <!-- Submit / Action Button Outside the Card -->
                <div class="kp-action-buttons-wrap kp-btn-section"></div>
            </main>

            <!-- Bottom Nav Bar -->
            <?php require dirname(__DIR__) . '/bottom_nav_bar.php'; ?>
        </div>
        
        <script>const API_Asset = <?php echo json_encode(API_ASSET ? API_ASSET : ''); ?>;</script>
        <script src="assets/js/lib/jquery-3.4.1.min.js"></script>
        <script type="module" src="https://unpkg.com/ionicons@5.5.2/dist/ionicons/ionicons.esm.js"></script>
        <script src="<?php echo asset('assets/js/notification.js'); ?>"></script>
        <script src="<?php echo asset('assets/js/pages/view_work_request.js'); ?>?v=<?php echo time(); ?>"></script>
    </body>
</html>