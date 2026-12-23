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
        <link rel="stylesheet" href="<?php echo asset('assets/css/view_work_order.css'); ?>">
        <link rel="stylesheet" href="<?php echo asset('assets/css/error_notification.css'); ?>">
        <link rel="manifest" href="/asset_portal/manifest.json">
    </head>

   <body class="kp-body">
        <div class="kp-app" data-user-id="<?php echo htmlspecialchars((isset($user['ID']) ? $user['ID'] : ''), ENT_QUOTES); ?>">
            
            <!-- Header -->
            <?php require __DIR__ . '/header_view.php'; ?>

            <main class="kp-main">
                <!-- Asset Summary Card -->
                <div class="kp-summary-card">
                    <div class="kp-summary-icon kp-tone-blue">
                        <ion-icon name="calendar-outline"></ion-icon>
                    </div>
                    <div class="kp-summary-details">
                        <strong class="kp-wo-no"></strong>
                        <span class="kp-wo-asset-name"></span>
                        <span class="kp-wo-asset-location"></span>
                        <span class="kp-wo-date"></span>
                    </div>
                </div>

                <!-- Maintenance Checklist Section -->
                <section class="kp-checklist-section">
                    <div class="kp-section-head">
                        <h2>Maintenance Checklist</h2>
                        <span class="kp-counter" id="checklistCounter">0/0 completed</span>
                    </div>

                    <form id="maintenanceForm">
                        <!-- Dynamic Checklist Container -->
                        <ul class="kp-checklist" id="checklistContainer">
                            <li class="kp-check-row">
                                <div class="kp-checkbox-label kp-loading-row">
                                    Loading checklist...
                                </div>
                            </li>
                        </ul>

                        <!-- Remarks Section -->
                        <section class="kp-remarks-section">
                            <div class="kp-section-head">
                                <h2>Remarks <span class="kp-required">*</span> </h2>
                            </div>
                            <div class="kp-remarks-box">
                                <textarea id="maintenanceRemarks" class="kp-textarea" maxlength="250" placeholder="Enter any remarks here..."></textarea>
                                <span class="kp-counter" id="remarksCounter">0/250</span>
                            </div>
                        </section>

                        <!-- Action Buttons -->
                        <div class="kp-form-actions">

                            <button type="button" class="kp-btn kp-btn-primary" id="wosaveRemarksBtn" style="display: none;">
                                <ion-icon name="save-sharp"></ion-icon>
                                <span>Save Remarks</span>
                            </button>
                            <button type="button" class="kp-btn kp-btn-primary" id="wosubmitBtn" style="display: none;">
                                <ion-icon name="paper-plane-sharp"></ion-icon>
                                <span>Submit</span>
                            </button>
                            <!-- Create a Work Request Button -->
                            <button type="button" class="kp-btn kp-btn-primary" id="woCreateWrBtn" style="background-color: red; display: none;">
                                <ion-icon name="warning"></ion-icon>
                                <span>Need Immediate Repair?</span>
                            </button>
                            <button type="button" class="kp-btn kp-btn-primary" id="wobackBtn" style="display: none;">
                                <ion-icon name="arrow-back-outline"></ion-icon>
                                <span>Back</span>
                            </button>
                        </div>
                    </form>
                </section>

                <!-- Image Zoom Modal -->
                <div id="kpWoZoomModal" class="kp-wo-zoom-modal">
                    <button type="button" class="kp-wo-zoom-close">&times;</button>
                    <img class="kp-wo-zoom-content" id="kpWoZoomImage">
                </div>

                <!-- Bottom Sheet Modal for Photo Source Selection -->
                <div id="kpWoSourceModal" class="kp-wo-source-modal-overlay" style="display: none;">
                    <div class="kp-wo-source-modal-sheet">
                        <div class="kp-wo-source-modal-title">Select Photo Source</div>
                        <button type="button" id="kpWoBtnCamera" class="kp-wo-source-btn">
                            <ion-icon name="camera-outline" style="font-size: 20px;"></ion-icon>
                            <span>Take Photo</span>
                        </button>
                        <button type="button" id="kpWoBtnAlbum" class="kp-wo-source-btn">
                            <ion-icon name="images-outline" style="font-size: 20px;"></ion-icon>
                            <span>Choose from Album</span>
                        </button>
                        <button type="button" id="kpWoBtnCancel" class="kp-wo-source-btn kp-wo-source-cancel">
                            Cancel
                        </button>
                    </div>
                </div>

                <!-- Hidden File Uploader Input with Work Order Checklist Log ID attribute -->
                <input type="file" id="kpWoFileUploader" accept="image/*" style="display: none;">
            </main>

            <!-- Bottom Nav Bar -->
            <?php require dirname(__DIR__) . '/bottom_nav_bar.php'; ?>
        </div>
        
        <script>const API_Asset = <?php echo json_encode(API_ASSET ? API_ASSET : ''); ?>;</script>
        <script src="assets/js/lib/jquery-3.4.1.min.js"></script>
        <script type="module" src="https://unpkg.com/ionicons@5.5.2/dist/ionicons/ionicons.esm.js"></script>
        <script src="<?php echo asset('assets/js/notification.js'); ?>"></script>
        <script src="<?php echo asset('assets/js/pages/view_work_order.js'); ?>?v=<?php echo time(); ?>"></script>
    </body>
</html>