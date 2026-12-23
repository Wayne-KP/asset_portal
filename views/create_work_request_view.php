<!doctype html>
<html lang="en">
    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, minimum-scale=1, maximum-scale=1, viewport-fit=cover" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
        <meta name="theme-color" content="#1f5fd6">

        <title><?php echo htmlspecialchars("Create Work Request", ENT_QUOTES); ?></title>
        
        <link rel="icon" type="image/png" href="assets/img/favicon.png?v=2" sizes="32x32">
        <link rel="apple-touch-icon" sizes="180x180" href="assets/img/icon/192x192.png">
        <link rel="stylesheet" href="<?php echo asset('assets/css/dashboard.css'); ?>">
        <link rel="stylesheet" href="<?php echo asset('assets/css/create_work_request.css'); ?>">
        <link rel="stylesheet" href="<?php echo asset('assets/css/error_notification.css'); ?>">
        <link rel="manifest" href="/asset_portal/manifest.json">
    </head>

    <body class="kp-body">
        <div class="kp-app" data-user-id="<?php echo htmlspecialchars((isset($user['ID']) ? $user['ID'] : ''), ENT_QUOTES); ?>">
            <!-- Header -->
            <?php require __DIR__ . '/header_view.php'; ?>

            <main class="kp-main">
                <!-- Asset Info Summary -->
                <div class="kp-summary-card" id="assetSummaryCard" style="display: none;">
                    <div class="kp-summary-icon kp-tone-red">
                        <ion-icon name="construct-outline"></ion-icon>
                    </div>
                    <div class="kp-summary-details">
                        <strong class="kp-wo-ref">-</strong>
                        <span class="kp-wo-asset">-</span>
                        <span class="kp-wo-loc">-</span>
                    </div>
                </div>

                <form id="createWrForm" class="kp-create-form" novalidate>
                    <!-- Title Text Area Section -->
                    <div class="kp-form-card">
                        <div class="kp-form-group">
                            <label for="wrTitle" class="kp-form-label">
                                Title / Issue Description <span class="kp-required">*</span>
                            </label>
                            <textarea id="wrTitle" name="title" class="kp-textarea" maxlength="250" rows="3" placeholder="Describe the issue or repair needed..." required></textarea>
                            <div class="kp-counter-wrap">
                                <span class="kp-counter" id="titleCounter">0/250</span>
                            </div>
                        </div>
                    </div>

                    <!-- Priority Radiobox Section -->
                    <div class="kp-form-card">
                        <label class="kp-form-label">
                            Priority <span class="kp-required">*</span>
                        </label>
                        <div class="kp-priority-options">
                            <label class="kp-priority-card kp-prio-low">
                                <input type="radio" name="priority" value="Low">
                                <span class="kp-priority-radio"></span>
                                <span class="kp-priority-text">Low</span>
                            </label>
                            <label class="kp-priority-card kp-prio-normal is-selected">
                                <input type="radio" name="priority" value="Normal" checked>
                                <span class="kp-priority-radio"></span>
                                <span class="kp-priority-text">Normal</span>
                            </label>
                            <label class="kp-priority-card kp-prio-high">
                                <input type="radio" name="priority" value="High">
                                <span class="kp-priority-radio"></span>
                                <span class="kp-priority-text">High</span>
                            </label>
                        </div>
                    </div>

                    <!-- Assigned To Dropbox Section -->
                    <div class="kp-form-card">
                        <div class="kp-form-group">
                            <label for="wrAssignedTo" class="kp-form-label">
                                Assigned To <span class="kp-required">*</span>
                            </label>
                            <div class="kp-custom-select" id="customAssignedSelect">
                                <div class="kp-select-trigger" id="wrSelectTrigger">
                                    <ion-icon name="search-outline" class="kp-select-search-icon"></ion-icon>
                                    <input type="text"
                                        id="wrSelectInput"
                                        class="kp-select-input"
                                        placeholder="Loading assignees..."
                                        autocomplete="off"
                                        disabled>
                                    <ion-icon name="chevron-down-outline" class="kp-select-arrow" id="wrSelectArrow"></ion-icon>
                                </div>

                                <div class="kp-select-dropdown" id="wrSelectDropdown" style="display: none;">
                                    <ul class="kp-select-options" id="wrSelectOptions">
                                        <li class="kp-select-option is-loading">Loading assignees...</li>
                                    </ul>
                                </div>

                                <input type="hidden" id="wrAssignedTo" name="assigned_to" required>
                            </div>
                        </div>
                    </div>

                    <!-- Upload Photo Section -->
                    <div class="kp-form-card">
                        <label class="kp-form-label">
                            Upload Photos
                        </label>
                        <p class="kp-form-help">Upload photos of the damaged or abnormal asset.</p>

                        <!-- Attachments Grid -->
                        <div class="kp-attachments-grid" id="wrAttachmentsGrid"></div>

                        <!-- Add Photo Trigger Button -->
                        <button type="button" class="kp-upload-box" id="btnTriggerPhotoUpload">
                            <ion-icon name="camera-outline"></ion-icon>
                            <span>Add Photo</span>
                        </button>

                        <!-- Error Message Box -->
                        <div id="kpWrError" class="kp-upload-error" style="display: none;"></div>
                    </div>

                    <!-- Submit Button -->
                    <div class="kp-form-actions">
                        <button type="submit" class="kp-btn kp-btn-primary" id="btnSubmitWr">
                            <ion-icon name="paper-plane-outline"></ion-icon>
                            <span>Submit Work Request</span>
                        </button>
                    </div>
                </form>

                <!-- Photo Source Modal (Camera / Album) -->
                <div id="kpWrSourceModal" class="kp-source-modal-overlay" style="display: none;">
                    <div class="kp-source-modal-sheet">
                        <div class="kp-source-modal-title">Select Photo Source</div>
                        <button type="button" id="kpWrBtnCamera" class="kp-source-btn">
                            <ion-icon name="camera-outline" style="font-size: 20px;"></ion-icon>
                            <span>Take Photo</span>
                        </button>
                        <button type="button" id="kpWrBtnAlbum" class="kp-source-btn">
                            <ion-icon name="images-outline" style="font-size: 20px;"></ion-icon>
                            <span>Choose from Album</span>
                        </button>
                        <button type="button" id="kpWrBtnCancel" class="kp-source-btn kp-source-cancel">
                            Cancel
                        </button>
                    </div>
                </div>

                <!-- Hidden Native File Input -->
                <input type="file" id="kpWrFileInput" accept="image/*" style="display: none;">
            </main>

            <!-- Bottom Nav Bar -->
            <?php require dirname(__DIR__) . '/bottom_nav_bar.php'; ?>
        </div>

        <script>const API_Asset = <?php echo json_encode(API_ASSET ? API_ASSET : ''); ?>;</script>
        <script src="assets/js/lib/jquery-3.4.1.min.js"></script>
        <script type="module" src="https://unpkg.com/ionicons@5.5.2/dist/ionicons/ionicons.esm.js"></script>
        <script src="<?php echo asset('assets/js/notification.js'); ?>"></script>
        <?php if (!empty($_GET['id'])): ?>
            <script src="<?php echo asset('assets/js/pages/create_work_request.js'); ?>?v=<?php echo time(); ?>"></script>
        <?php else: ?>
            <script src="<?php echo asset('assets/js/pages/create_asset_work_request.js'); ?>?v=<?php echo time(); ?>"></script>
        <?php endif; ?>
    </body>
</html>
