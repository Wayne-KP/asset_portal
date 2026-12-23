(function () {
    const byId = (id) => document.getElementById(id);
    const userId = document.querySelector('.kp-app')?.dataset.userId || '';

    function esc(s) {
        return String(s === null ? '' : s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }
    // ----- Extract Work Order ID from URL -----
    const urlParams = new URLSearchParams (window.location.search);
    const woNo = urlParams.get('id') || '';

    const container = byId('checklistContainer');
    const counterEl = byId('checklistCounter');
    let isComplete = false;
    let currentItem = null;
    let activeCllId = null;

    // ----- AJAX Load Work Order Details -----
    function loadWorkOrderDetail() {
        if (!woNo) return;

        $.ajax({
            url: API_Asset + "/findAssetMaintenanceById",
            type: 'POST',
            contentType: 'application/json; charset=utf-8',
            data: JSON.stringify({ am_id: woNo }),
            success: function (raw) {
                try {
                    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
                    const item = parsed.feedData || ''; 
                    currentItem = item;
                    $('.kp-wo-no').text(item.no || '-');
                    $('.kp-wo-asset-location').text(item.location || '-');
                    $('.kp-wo-asset-name').text(item.asset_name || '-');
                    if (remarksField && item.remark) {
                        remarksField.value = item.remark;
                        if (typeof updateRemarkCounter === 'function') {
                            updateRemarkCounter();
                        }
                    }
                    
                    const statusStr = String(item.status === null ? '' : item.status).trim().toLowerCase();
                    isComplete = statusStr.includes('complete');

                    const dateLabel = isComplete ? 'Completion Date: ' : 'Scheduled Date: ';
                    const targetDate = isComplete 
                        ? (item.completion_date || item.schedule_date || '-') 
                        : (item.schedule_date || '-');

                    $('.kp-wo-date').text(dateLabel + targetDate);

                    if(isComplete){
                        renderCompleteWO();
                    }else{
                        renderPendingWO();
                    }

                    loadWorkOrderChecklistDetail();

                } catch (err) {
                    showErrorNotification('Something went wrong. Please try again.');
                }
            },
            error: function (xhr, status, error) {
                showErrorNotification('Something went wrong. Please try again.');
            }
        });
    }

    // ----- AJAX Load Work Order Checklist -----
    function loadWorkOrderChecklistDetail(){
        $.ajax({
            url: API_Asset + "/findAllWoChecklistLogByAssetMaintenanceId",
            type: 'POST',
            contentType: 'application/json; charset=utf-8',
            data: JSON.stringify({ am_id: woNo }),
            success: function (raw) {
                try {
                    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
                    const checklists = parsed.feedData || []; 
                    renderCheckList(checklists);

                } catch (err) {
                    showErrorNotification('Something went wrong. Please try again.');
                    container.innerHTML = `
                        <li class="kp-check-row">
                            <div class="kp-checkbox-label kp-loading-row">Failed to load...</div>
                        </li>
                    `;
                }
            },
            error: function (xhr, status, error) {
                showErrorNotification('Something went wrong. Please try again.');
                container.innerHTML = `
                    <li class="kp-check-row">
                        <div class="kp-checkbox-label kp-loading-row">Failed to load...</div>
                    </li>
                `;
            }
        });
    }

    // ----- AJAX to load existing photo into checklist -----
    function loadChecklistPhotos(cllId) {
        const $previewContainer = $(`#photoPreviewContainer_${cllId}`);
        if (!$previewContainer.length) return;

        $.ajax({
            url: API_Asset + "/findAllWoChecklistPhotoByChecklistLogId",
            type: 'POST',
            contentType: 'application/json; charset=utf-8',
            data: JSON.stringify({ 
                cll_id: cllId || 0 
            }),
            dataType: 'json',
            success: function (raw) {
                const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
                const photos = parsed.feedData || [];

                $previewContainer.empty();

                if (!photos.length) {
                    if (isComplete) {
                        $previewContainer.html(`
                            <div class="kp-wo-empty-photo" style="display: flex; flex-direction: column; align-items: center; justify-content: center; width: 100%; padding: 16px 0; color: #94a3b8; text-align: center;">
                                <ion-icon name="image-outline" style="font-size: 36px; color: #cbd5e1; margin-bottom: 4px;"></ion-icon>
                                <span style="font-size: 13px; font-weight: 500;">No photo available</span>
                            </div>
                        `);
                    }
                    return;
                }

                photos.forEach(photo => {
                    const photoId = photo.id || '';
                    const fileUrl = photo.file || '';
                    if (!fileUrl) return;

                    const separator = fileUrl.includes('?') ? '&' : '?';
                    const freshUrl = `${fileUrl}${separator}t=${Date.now()}`;

                    $previewContainer.append(`
                        <div class="kp-wo-thumb-card" data-photo-id="${esc(photoId)}" data-cll-id="${esc(cllId)}">
                            <img src="${esc(freshUrl)}" alt="Checklist Photo" loading="lazy" decoding="async">
                            <button type="button" class="kp-wo-thumb-remove" title="Remove photo" ${isComplete ? 'style="display:none;"' : ''}>&times;</button>
                        </div>
                    `);
                });
            },
            error: function (xhr, status, error) {
                showErrorNotification(`Failed to load photos for checklist ${cllId}:`, status, error);
            }
        });
    }

    // ----- Render Checklist -----
    function renderCheckList(checklists) {
        if(!container) return;

        if (!checklists || !checklists.length) {
            container.innerHTML = `
                <li class="kp-check-row">
                    <div class="kp-checkbox-label kp-loading-row">No checklist items found.</div>
                </li>
            `;
            return;
        }

        container.innerHTML = checklists.map((item, index) => {
            const isCompleted = String(item.status === null ? '' : item.status).trim().toLowerCase() === 'complete';
            const disabledAttr = isComplete ? 'disabled' : '';

            return `
                <li class="kp-check-row" data-id="${esc(item.id)}">
                    <div class="kp-check-main">
                        <div class="kp-checkbox-main">
                            <label class="kp-checkbox-label" style="padding: 0; margin: 0;">
                                <input type="checkbox" name="checklist[]" value="${esc(item.id)}" ${isCompleted ? 'checked' : ''} ${disabledAttr} data-index="${index}">
                                <span class="kp-checkbox-custom">
                                    <ion-icon name="checkmark-sharp"></ion-icon>
                                </span>
                            </label>
                            <span class="kp-check-text">${esc(item.checklist_item)}</span>
                        </div>
                        <button type="button" class="kp-accordion-toggle" title="Toggle photo upload">
                            <ion-icon name="image-outline" class="kp-toggle-icon"></ion-icon>
                        </button>
                    </div>
                    <!-- Hidden Photo Upload Drawer -->
                    <div class="kp-checklist-photo-drawer" style="display: none;">
                        <div class="kp-photo-preview-container" id="photoPreviewContainer_${esc(item.id)}"></div>
                        <div class="kp-wo-add-photo-section" style="${isComplete ? 'display: none;' : 'display: flex;'}; gap: 8px; align-items: center;">
                            <button type="button" class="kp-upload-box kp-wo-upload-trigger" data-cll-id="${esc(item.id)}" style="flex-grow: 1; margin-bottom: 0;">
                                <ion-icon name="camera-outline"></ion-icon>
                                <span>Add Photo</span>
                            </button>
                        </div>
                    </div>
                </li>
            `;
            }).join('');

        updateCounter();

        checklists.forEach(item => {
            if (item.id) {
                loadChecklistPhotos(item.id);
            }
        });

        // For the checklist arrow logic
        container.querySelectorAll('.kp-check-row').forEach(row => {
            row.addEventListener('click', function(e) {
                // Exclude click on the checkbox, label, upload trigger, and thumbnails
                if (e.target.closest('input[type="checkbox"]') || 
                    e.target.closest('.kp-checkbox-custom') || 
                    e.target.closest('.kp-checkbox-label') ||
                    e.target.closest('.kp-wo-upload-trigger') ||
                    e.target.closest('.kp-wo-thumb-card')) {
                    return;
                }

                const checkbox = this.querySelector('input[type="checkbox"]');
                if (!checkbox || !checkbox.checked) {
                    return; 
                }

                const $currentRow = $(this);
                const $drawer = $currentRow.find('.kp-checklist-photo-drawer');
                const isOpen = this.classList.contains('is-expanded');

                // Close all other open rows and slide up their drawers first
                container.querySelectorAll('.kp-check-row.is-expanded').forEach(otherRow => {
                    if (otherRow !== this) {
                        otherRow.classList.remove('is-expanded');
                        $(otherRow).find('.kp-checklist-photo-drawer').stop(true, false).slideUp(150);
                        $(otherRow).find('.kp-toggle-icon').attr('name', 'image-outline');
                    }
                });

                // Toggle current row
                if (isOpen) {
                    this.classList.remove('is-expanded');
                    $drawer.stop(true, false).slideUp(150);
                    $currentRow.find('.kp-toggle-icon').attr('name', 'image-outline');
                } else {
                    this.classList.add('is-expanded');
                    $drawer.stop(true, false).slideDown(150);
                    $currentRow.find('.kp-toggle-icon').attr('name', 'image-sharp');
                }
            });
        });

        // Prevent clicks for photo drawer
        container.querySelectorAll('.kp-checklist-photo-drawer').forEach(drawer => {
            drawer.addEventListener('click', function(e) {
                if (!e.target.closest('.kp-wo-upload-trigger') &&
                    !e.target.closest('input[type="file"]') &&
                    !e.target.closest('.kp-wo-thumb-card')
                ) {
                    e.stopPropagation();
                }
            });
        });

        // If complete, do not attach change listeners
        if (isComplete) {
            return;
        }

        // For checkbox changes to update status in DB
        container.querySelectorAll('input[type="checkbox"]').forEach(chk => {
            chk.addEventListener('change', function () {
                updateCounter();

                const checkbox = this;
                const $row = $(checkbox).closest('.kp-check-row');
                const $drawer = $row.find('.kp-checklist-photo-drawer');
                const label = checkbox.closest('.kp-checkbox-label');
                const customBox = label ? label.querySelector('.kp-checkbox-custom') : null;
                const cllId = parseInt(checkbox.value, 10) || 0;
                const newStatus = checkbox.checked ? 'Complete' : 'Pending';

                if (!checkbox.checked) {
                    $row.removeClass('is-expanded');
                    $drawer.stop(true, false).slideUp(150);
                }

                if (!cllId) return;

                // Disable and show spinner inside the checkbox
                checkbox.disabled = true;
                if (customBox) customBox.classList.add('is-loading');

                // Stop loading spinner, revert checkbox if failed, enable back the input
                function finish(success, errorMsg) {
                    setTimeout(() => {
                        if (customBox) customBox.classList.remove('is-loading');

                        if (!success) {
                            checkbox.checked = !checkbox.checked;
                            if (!checkbox.checked) {
                                $row.removeClass('is-expanded');
                                $drawer.stop(true, false).slideUp(150);
                            }
                            updateCounter();
                            if (errorMsg) showErrorNotification(errorMsg);
                        }

                        // Make a delay after the spinner finish loading
                        setTimeout(() => {
                            checkbox.disabled = false;
                        }, 800);

                    }, 1000);
                }

                // ----- AJAX Update Checklist Status -----
                $.ajax({
                    url: API_Asset + "/updateWoChecklistLogStatus",
                    type: 'POST',
                    contentType: 'application/json; charset=utf-8',
                    data: JSON.stringify({
                        cll_id: cllId,
                        status: newStatus
                    }),
                    dataType: 'json',
                    success: function (raw) {
                        const res = typeof raw === 'string' ? JSON.parse(raw) : raw;
                        if (!res || res.error) {
                            finish(false, 'Failed to update status: ' + (res?.error?.text || 'Unknown error'));
                            return;
                        }

                        // If unchecked, delete all photos under this checklist item
                        if (!checkbox.checked) {
                            const $previewContainer = $(`#photoPreviewContainer_${cllId}`);
                            if ($previewContainer.children('.kp-wo-thumb-card').length > 0) {

                                // ----- AJAX to delete all photo in the checklist -----
                                $.ajax({
                                    url: API_Asset + "/deleteWoChecklistPhoto",
                                    type: 'POST',
                                    contentType: 'application/json; charset=utf-8',
                                    data: JSON.stringify({
                                        cll_id: cllId,
                                        action: 'checklist'
                                    }),
                                    dataType: 'json',
                                    success: function (delRaw) {
                                        const delRes = typeof delRaw === 'string' ? JSON.parse(delRaw) : delRaw;
                                        if (delRes && (delRes.success || delRes.deleted > 0)) {
                                            $previewContainer.empty();
                                            finish(true);
                                        } else {
                                            finish(false, 'Failed to delete checklist photos: ' + (delRes?.error?.text || 'Unknown error'));
                                        }
                                    },
                                    error: function () {
                                        finish(false, 'Error deleting checklist photos. Please try again.');
                                    }
                                });
                            } else {
                                finish(true);
                            }
                        } else {
                            finish(true);
                        }
                    },
                    error: function (xhr, status, error) {
                        finish(false, 'Error updating status. Please try again.');
                    }
                });
            });
        });
    }

    // When "Add Photo" button inside any checklist row is clicked, open modal and store active cllId
    $(document).on('click', '.kp-wo-upload-trigger', function() {
        activeCllId = $(this).data('cll-id');
        $('#kpWoSourceModal').fadeIn(200);
    });

    // Handle "Take Photo" button click inside modal
    $('#kpWoBtnCamera').on('click', function() {
        $('#kpWoSourceModal').fadeOut(150);
        const $input = $('#kpWoFileUploader');
        $input.attr('capture', 'environment'); // Opens camera directly on mobile
        $input.val('').click();
    });

    // Handle "Choose from Album" button click inside modal
    $('#kpWoBtnAlbum').on('click', function() {
        $('#kpWoSourceModal').fadeOut(150);
        const $input = $('#kpWoFileUploader');
        $input.removeAttr('capture');
        $input.click();
    });

    // Close modal on Cancel or click elsewhere
    $('#kpWoBtnCancel, #kpWoSourceModal').on('click', function(e) {
        if (e.target.id === 'kpWoSourceModal' || e.target.id === 'kpWoBtnCancel') {
            $('#kpWoSourceModal').fadeOut(150);
            activeCllId = null;
        }
    });

    // When user select/snap a photo to upload 
    $('#kpWoFileUploader').on('change', function () {
        const file = this.files ? this.files[0] : null;
        if (!file || !activeCllId) return;

        const cllId = parseInt(activeCllId, 10) || 0;
        const currentUserId = parseInt(userId, 10) || 0;
        const $uploadBtn = $(`.kp-wo-upload-trigger[data-cll-id="${cllId}"]`);
        const originalBtnHtml = $uploadBtn.html();

        const formData = new FormData();
        formData.append('cll_id', cllId);
        formData.append('user_id', currentUserId);
        formData.append('photos[]', file);

        $uploadBtn.prop('disabled', true).html(`
            <span class="spinner-border spinner-border-sm" role="status" aria-hidden="true" style="width: 1rem; height: 1rem; border: 0.15em solid currentColor; border-right-color: transparent; border-radius: 50%; animation: kpCheckboxSpin .5s linear infinite; display: inline-block;"></span>
            <span>Uploading...</span>
        `);

        // ----- AJAX to post the uploaded photo to db and folder -----
        $.ajax({
            url: API_Asset + "/insertWoChecklistPhoto",
            type: 'POST',
            data: formData,
            processData: false,
            contentType: false,
            dataType: 'json',
            success: function (raw) {
                const res = typeof raw === 'string' ? JSON.parse(raw) : raw;

                if (res && res.success) {
                    loadChecklistPhotos(cllId);
                } else {
                    const errMsg = res?.error?.text || 'Failed to upload photo.';
                    showErrorNotification(errMsg);
                }
            },
            error: function (xhr, status, error) {
                showErrorNotification('An error occurred while uploading the photo. Please try again.');
            },
            complete: function () {
                $uploadBtn.prop('disabled', false).html(originalBtnHtml);
                $('#kpWoFileUploader').val('');
                activeCllId = null;
            }
        });
    });

    // Remove photo card on 'x' button click
    $(document).on('click', '.kp-wo-thumb-remove', function(e) {
        e.preventDefault();
        e.stopPropagation();

        if(isComplete) return;

        const $btn = $(this);
        const $card = $btn.closest('.kp-wo-thumb-card');
        const photoId = parseInt($card.attr('data-photo-id'), 10) || 0;
        const cllId = parseInt($card.attr('data-cll-id'), 10) || 0;
        const imgSrc = $card.find('img').attr('src');

        // Disable remove button while deleting
        $btn.prop('disabled', true).css('pointer-events', 'none');
        $card.css('opacity', '0.5');

        // ----- AJAX to delete the checklist photo -----
        $.ajax({
            url: API_Asset + "/deleteWoChecklistPhoto",
            type: 'POST',
            contentType: 'application/json; charset=utf-8',
            data: JSON.stringify({
                cll_id: cllId,
                photo_id: photoId,
                action: 'photo'
            }),
            dataType: 'json',
            success: function (raw) {
                const res = typeof raw === 'string' ? JSON.parse(raw) : raw;

                if (res && (res.success || res.deleted > 0)) {
                    if (imgSrc && imgSrc.startsWith('blob:')) {
                        URL.revokeObjectURL(imgSrc);
                    }
                    $card.remove();
                } else {
                    $btn.prop('disabled', false).css('pointer-events', 'auto');
                    $card.css('opacity', '1');
                    showErrorNotification('Failed to delete photo.');
                }
            },
            error: function (xhr, status, error) {
                $btn.prop('disabled', false).css('pointer-events', 'auto');
                $card.css('opacity', '1');
                showErrorNotification('Error deleting photo. Please try again.');
            }
        });
    });

    // Open zoom modal on thumbnail click (excluding click on remove button)
    $(document).on('click', '.kp-wo-thumb-card', function(e) {
        if ($(e.target).closest('.kp-wo-thumb-remove').length) return;
        const imgSrc = $(this).find('img').attr('src');
        if (imgSrc) {
            $('#kpWoZoomImage').attr('src', imgSrc);
            $('#kpWoZoomModal').css('display', 'flex');
        }
    });

    // Close zoom modal on close button or background click
    $('#kpWoZoomModal, .kp-wo-zoom-close').on('click', function(e) {
        if (e.target.id === 'kpWoZoomModal' || $(e.target).hasClass('kp-wo-zoom-close')) {
            $('#kpWoZoomModal').hide();
            $('#kpWoZoomImage').attr('src', '');
        }
    });

    // ----- Counter for checklist -----
    function updateCounter() {
        if (!counterEl || !container) return;
        const total = container.querySelectorAll('input[type="checkbox"]').length;
        const checked = container.querySelectorAll('input[type="checkbox"]:checked').length;
        counterEl.textContent = `${checked}/${total} completed`;
    }

    // Remarks section (Update remarks counter)
    const remarksField = byId('maintenanceRemarks');
    const remarksCounter = byId('remarksCounter');
    const maxLength = 250;

    function updateRemarkCounter(){
        if (!remarksField || !remarksCounter) return;
        const currentLength = remarksField.value.length;
        remarksCounter.textContent = `${currentLength}/${maxLength}`;
        if (remarksField.value.trim()) {
            remarksField.classList.remove('is-error');
        }
    }

    if(remarksField && remarksCounter){
        remarksField.addEventListener('input', updateRemarkCounter);
        updateRemarkCounter();
    }

    // Render work order page with "Complete" status
    function renderCompleteWO(){
        $('#wosaveRemarksBtn').hide();
        $('#wosubmitBtn').hide();
        $('#wobackBtn').show();

        // Disable remarks textarea
        if (remarksField) {
            remarksField.disabled = true;
        }

        // Disable all checkboxes in UI and block clicks
        if (container) {
            container.querySelectorAll('input[type="checkbox"]').forEach(chk => {
                chk.disabled = true;
            });
            container.querySelectorAll('.kp-checkbox-label').forEach(label => {
                label.classList.add('is-disabled');
            });
            $('.kp-wo-thumb-remove').hide();
            $('.kp-wo-add-photo-section').hide();
            $('.kp-wo-upload-trigger').hide();
            $('#woCreateWrBtn').hide();

            // If a checklist drawer has no photo cards, show empty photo icon placeholder
            $('.kp-photo-preview-container').each(function() {
                if (!$(this).find('.kp-wo-thumb-card').length && !$(this).find('.kp-wo-empty-photo').length) {
                    $(this).html(`
                        <div class="kp-wo-empty-photo" style="display: flex; flex-direction: column; align-items: center; justify-content: center; width: 100%; padding: 16px 0; color: #94a3b8; text-align: center;">
                            <ion-icon name="image-outline" style="font-size: 36px; color: #cbd5e1; margin-bottom: 4px;"></ion-icon>
                            <span style="font-size: 13px; font-weight: 500;">No photo available</span>
                        </div>
                    `);
                }
            });
        }
    }

    // Render work order page with "Pending" status
    function renderPendingWO(){
        $('#wosaveRemarksBtn').show();
        $('#wosubmitBtn').show();
        $('#woCreateWrBtn').show();
        $('#wobackBtn').hide();

        // Enable remarks textarea
        if (remarksField) {
            remarksField.disabled = false;
        }

        if (container) {
            container.querySelectorAll('input[type="checkbox"]').forEach(chk => {
                chk.disabled = false;
            });
            container.querySelectorAll('.kp-checkbox-label').forEach(label => {
                label.classList.remove('is-disabled');
            });
            $('.kp-wo-empty-photo').remove();
            $('.kp-wo-thumb-remove').show();
            $('.kp-wo-add-photo-section').css('display', 'flex');
            $('.kp-wo-upload-trigger').show();
        }
    }

    // Save Remarks Button Click Handler
    $('#wosaveRemarksBtn').on('click', function(e) {
        e.preventDefault();

        const remarkText = (remarksField ? remarksField.value : '').trim();
        const amId = woNo || 0;
        const currentUserId = userId || 0;
        const $btn = $(this);
        const originalHtml = $btn.html();

        if (remarkText.length === 0) {
            if (remarksField) {
                remarksField.classList.add('is-error');
                remarksField.focus();
            }
            showErrorNotification('Please enter remarks before saving.');
            return;
        }
        if (remarksField) remarksField.classList.remove('is-error');

        // Disable Save Remarks button with spinner
        $btn.prop('disabled', true).css('pointer-events', 'none').html(`
            <span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" style="width: 1rem; height: 1rem; border-width: 0.15em; display: inline-block; vertical-align: -0.125em; border: 0.15em solid currentColor; border-right-color: transparent; border-radius: 50%; animation: kpCheckboxSpin .5s linear infinite;"></span>
            <span>Saving...</span>
        `);

        // Disable other field to make the user cannot spam other button
        remarksField.disabled = true;
        $('#wosubmitBtn').prop('disabled', true).css('pointer-events', 'none');
        container.querySelectorAll('input[type="checkbox"]').forEach(chk => chk.disabled = true);
        container.querySelectorAll('.kp-checkbox-label').forEach(lbl => lbl.classList.add('is-disabled'));

        // Function to unlock all field
        function unlockAll() {
            $btn.prop('disabled', false).css('pointer-events', 'auto').html(originalHtml);
            if (remarksField) remarksField.disabled = false;
            $('#wosubmitBtn').prop('disabled', false).css('pointer-events', 'auto');
            if (container) {
                container.querySelectorAll('input[type="checkbox"]').forEach(chk => chk.disabled = false);
                container.querySelectorAll('.kp-checkbox-label').forEach(lbl => lbl.classList.remove('is-disabled'));
            }
        }

        // ----- AJAX to update the remarks of the work order -----
        $.ajax({
            url: API_Asset + "/updateAssetMaintenanceByStatus",
            type: 'POST',
            contentType: 'application/json; charset=utf-8',
            data: JSON.stringify({
                am_id: amId,
                user_id: currentUserId,
                status: 'Open',
                remark: remarkText,
            }),
            dataType: 'json',
            success: function(raw) {
                const res = typeof raw === 'string' ? JSON.parse(raw) : raw;

                setTimeout(() => {
                    unlockAll();

                    if (res.success || res.updated > 0) {
                        if (currentItem) currentItem.remark = remarkText;
                        showSuccessNotification('Remarks saved successfully!');
                    } else {
                        showErrorNotification('Error saving remarks: ' + (res.error ? res.error.text : 'Unknown error'));
                    }
                }, 1000);
            },
            error: function(xhr, status, error) {
                setTimeout(() => {
                    unlockAll();
                    showErrorNotification('An error occurred while saving remarks. Please try again.');
                }, 1000);
            }
        });
    });

    // Submit Button Click Handler
    $('#wosubmitBtn').on('click', function(e) {
        e.preventDefault();

        const remarkText = (remarksField ? remarksField.value : '').trim();
        const amId = woNo || 0;
        const currentUserId = userId || 0;
        const $btn = $(this);
        const originalHtml = $btn.html();

        // Check whether remarks length is > 0
        if (remarkText.length === 0) {
            if (remarksField) {
                remarksField.classList.add('is-error');
                remarksField.focus();
            }
            showErrorNotification('Please enter remarks before submitting.');
            return;
        }
        if (remarksField) remarksField.classList.remove('is-error');

        // Check whether all checklist items are checked
        const totalChecks = container ? container.querySelectorAll('input[type="checkbox"]').length : 0;
        const checkedCount = container ? container.querySelectorAll('input[type="checkbox"]:checked').length : 0;

        if (totalChecks === 0) {
            showErrorNotification('No checklist items found to complete.');
            return;
        }

        if (checkedCount < totalChecks) {
            showErrorNotification(`Please complete all checklist items before submitting (${checkedCount}/${totalChecks} completed).`);
            return;
        }

        // Format today's date YYYY-MM-DD
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const completionDate = `${year}-${month}-${day}`;

        // Disable Submit button with spinner
        $btn.prop('disabled', true).css('pointer-events', 'none').html(`
            <span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" style="width: 1rem; height: 1rem; border-width: 0.15em; display: inline-block; vertical-align: -0.125em; border: 0.15em solid currentColor; border-right-color: transparent; border-radius: 50%; animation: kpCheckboxSpin .5s linear infinite;"></span>
            <span>Submitting...</span>
        `);

        // Disable other controls to prevent double submissions
        if (remarksField) remarksField.disabled = true;
        $('#wosaveRemarksBtn').prop('disabled', true).css('pointer-events', 'none');
        if (container) {
            container.querySelectorAll('input[type="checkbox"]').forEach(chk => chk.disabled = true);
            container.querySelectorAll('.kp-checkbox-label').forEach(lbl => lbl.classList.add('is-disabled'));
        }

        function unlockAll() {
            $btn.prop('disabled', false).css('pointer-events', 'auto').html(originalHtml);
            if (remarksField) remarksField.disabled = false;
            $('#wosaveRemarksBtn').prop('disabled', false).css('pointer-events', 'auto');
            if (container) {
                container.querySelectorAll('input[type="checkbox"]').forEach(chk => chk.disabled = false);
                container.querySelectorAll('.kp-checkbox-label').forEach(lbl => lbl.classList.remove('is-disabled'));
            }
        }

        // ----- AJAX to update asset maintenance to Complete -----
        $.ajax({
            url: API_Asset + "/updateAssetMaintenanceByStatus",
            type: 'POST',
            contentType: 'application/json; charset=utf-8',
            data: JSON.stringify({
                am_id: amId,
                user_id: currentUserId,
                status: 'Complete',
                remark: remarkText,
                completion_date: completionDate
            }),
            dataType: 'json',
            success: function(raw) {
                const res = typeof raw === 'string' ? JSON.parse(raw) : raw;

                setTimeout(() => {
                    if (res.success || res.updated > 0) {
                        isComplete = true;
                        if (currentItem) {
                            currentItem.status = 'Complete';
                            currentItem.remark = remarkText;
                            currentItem.completion_date = completionDate;
                        }
                        $('.kp-wo-date').text('Completion Date: ' + completionDate);
                        renderCompleteWO();
                        window.location.href = `complete_work.php?id=${encodeURIComponent(amId)}`;
                    } else {
                        unlockAll();
                        showErrorNotification('Error submitting work order: ' + (res.error ? res.error.text : 'Unknown error'));
                    }
                }, 1000);
            },
            error: function(xhr, status, error) {
                setTimeout(() => {
                    unlockAll();
                    showErrorNotification('An error occurred while submitting work order. Please try again.');
                }, 1000);
            }
        });
    });

    // Navigate to Create Work Request page
    $('#woCreateWrBtn').on('click', function(e) {
        e.preventDefault();
        const amId = woNo || '';
        window.location.href = `create_work_request.php?id=${encodeURIComponent(amId)}`;
    });

    // Replace base.js goback function 
    $('#wobackBtn').off('click').on('click', function(e) {
        e.preventDefault();
        if (window.history.length > 1 && document.referrer) {
            window.history.back();
        } else {
            window.location.href = 'my_work_order.php';
        }
    });
    loadWorkOrderDetail();
})()