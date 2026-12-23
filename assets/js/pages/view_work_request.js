(function () {
    const byId = (id) => document.getElementById(id);
    const userId = document.querySelector('.kp-app')?.dataset.userId || '';

    function esc(s) {
        return String(s === null ? '' : s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }

    // ----- Extract Work Reqeust ID from URL -----
    const urlParams = new URLSearchParams (window.location.search);
    const wrNo = urlParams.get('id') || '';
    
    // Some Global Variables
    let currentFiles = [];

    // ----- AJAX Load Work Request Details -----
    function loadWorkRequestDetail() {
        if (!wrNo) return;

        $.ajax({
            url: API_Asset + "/findAssetMaintenanceById",
            type: 'POST',
            contentType: 'application/json; charset=utf-8',
            data: JSON.stringify({ am_id: wrNo }),
            success: function (raw) {
                try {
                    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
                    const item = parsed.feedData || ''; 

                    if (item) {
                        if(item.status === 'Open'){
                            renderOpenWorkRequestDetails(item);
                        }
                        if(item.status === 'In Progress'){
                            renderProgressWorkRequestDetails(item)
                        }
                        if(item.status === 'Complete'){
                            renderCompleteWorkRequestDetails(item)
                        }
                    } else {
                        showErrorNotification('Work request not found');
                    }
                } catch (err) {
                    showErrorNotification('Something went wrong. Please try again.');
                }
            },
            error: function (xhr, status, error) {
                showErrorNotification('Something went wrong. Please try again.');
            }
        });
    }

    // ----- AJAX Load Work Request Photo & Attachments (BEFORE) -----
    function loadAttachments(item, isEditable){
        $.ajax({
            url: API_Asset + "/findAllWrFileByAssetMaintenanceId",
            type: 'POST',
            contentType: 'application/json; charset=utf-8',
            data: JSON.stringify({ am_id: item.id, type: 'Before'}),
            success: function (raw) {
                try {
                    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
                    const files = parsed.feedData || [];
                    const $grid = $('.kp-attachments-grid');
                    $grid.empty();

                    if (files.length > 0) {
                        // SORT FILES: Push images to the front, keep documents behind
                        files.sort((a, b) => {
                            const urlA = typeof a === 'string' ? a : (a.file || '');
                            const urlB = typeof b === 'string' ? b : (b.file || '');
                            
                            const extA = urlA.split('/').pop().split('?')[0].split('.').pop().toLowerCase();
                            const extB = urlB.split('/').pop().split('?')[0].split('.').pop().toLowerCase();
                            
                            const isImgA = ['jpg', 'jpeg', 'png'].includes(extA);
                            const isImgB = ['jpg', 'jpeg', 'png'].includes(extB);

                            if (isImgA && !isImgB) return -1; // A comes first
                            if (!isImgA && isImgB) return 1;  // B comes first
                            return 0; // Keep original order relative to each other
                        });

                        files.forEach((fileEntry, index) => {
                            const fileUrl = typeof fileEntry === 'string' ? fileEntry : (fileEntry.file || fileEntry.url || '');
                            const fileName = fileUrl.split('/').pop().split('?')[0] || 'Attachment';
                            const fileId = typeof fileEntry === 'object' && fileEntry.id ? fileEntry.id : null;

                            const cardHtml = renderFileCard(fileUrl, fileName, fileId, index);
                            $grid.append(cardHtml);
                        });
                        
                        if(!isEditable){
                            $('.kp-thumb-remove').hide();
                        }
                        
                    } else {
                        $grid.html(`
                            <div class="kp-empty-attachments">
                                <ion-icon name="folder-open-outline" style="font-size: 2rem; color: #adb5bd;"></ion-icon>
                                <p class="text-muted small mt-2 mb-0">No photos or documents attached.</p>
                            </div>
                        `);
                    }
                } catch (err) {
                    showErrorNotification('Something went wrong. Please try again.');
                }
            },
            error: function (xhr, status, error) {
                showErrorNotification('Something went wrong. Please try again.');
            }
        });
    }

    // ----- Update the page with fetched data (common data) -----
    function renderCommonDetails(item){

        // Work Request Title and Asset Details
        $('.kp-card-title').text(item.no);
        $('.kp-card-subtitle').text(item.asset_name + ' - ' + item.category);

        // Status
        const statusText = item.status || 'Open';
        const $statusBadge = $('.kp-card-status');
        $statusBadge.text(statusText);
        $statusBadge.attr('class', 'kp-status-badge kp-status-' + statusSlug(statusText));

        // Work Request Title
        $('.kp-card-wr-title').text(item.title);

        // Work Request: Asset Location
        const rawLocation = item.location || '';
        const parts = rawLocation.split('(');
        const mainLocation = parts[0].trim();
        const subLocation = parts[1] ? '(' + parts[1].trim() : '';

        const formattedLocation = subLocation ? `${esc(mainLocation)}<br>${esc(subLocation)}` : esc(mainLocation);

        $('.kp-card-wr-location').html(formattedLocation);

        // Work Request Priority
        const $prioVal = $('.kp-card-priority');
        const prio = item.priority || 'High';
        $prioVal.text(prio);
        $prioVal.attr('class', 'kp-value kp-card-priority kp-priority-' + String(prio).trim().toLowerCase());

        // Work Reqeust Created By
        $('.kp-card-reported').text(item.create_by);

        // Work Request Created Date
        $('.kp-card-date').text(item.create_date);
    }

    // ----- For "Open" Work Request -----
    function renderOpenWorkRequestDetails(item){
        renderCommonDetails(item);
        loadAttachments(item,false);

        const identifier = item.id || '';
        const nextUrl = `view_work_request.php?id=${encodeURIComponent(identifier)}`;
        const $proceedbtn = $('.kp-btn-section');
        
        $proceedbtn.html(`
            <a href="${nextUrl}" class="kp-btn kp-btn-primary kp-proceed-btn">
                <span>Proceed</span>
                <ion-icon name="arrow-forward-outline"></ion-icon>
            </a>
        `);
    }

    // Handle click on "Open" work request Proceed button to update status to "In-Progress"
    $(document).on('click', '.kp-proceed-btn', function(e) {
        e.preventDefault();
        const targetHref = $(this).attr('href');
        
        const amId = wrNo || 0;
        const currentUserId = userId || 0;

        $.ajax({
            url: API_Asset + "/updateAssetMaintenanceByStatus",
            type: 'POST',
            contentType: 'application/json; charset=utf-8',
            data: JSON.stringify({
                am_id: amId,
                user_id: currentUserId,
                status: 'In Progress',
                remark: '',
                completion_date: ''
            }),
            dataType: 'json',
            success: function(response) {
                const parsed = typeof response === 'string' ? JSON.parse(response) : response;
                if (parsed.success || parsed.updated > 0) {
                    window.location.href = targetHref;
                } else {
                    showErrorNotification('Error updating status: ' + (parsed.error ? parsed.error.text : 'Unknown error'));
                }
            },
            error: function(xhr, status, error) {
                showErrorNotification('Something went wrong. Please try again.');
            }
        });
    });

    // ----- For "In Progress" Work Request -----
    function renderProgressWorkRequestDetails(item){
        renderCommonDetails(item);
    
        const identifier = item.id || '';
        const completeUrl = `complete_work.php?id=${encodeURIComponent(identifier)}`;
        const $submitbtn = $('.kp-btn-section');
        
        $submitbtn.html(`
            <a href="${completeUrl}" class="kp-btn kp-btn-primary kp-initial-btn kp-submit-btn">
                <span>Submit</span>
                <ion-icon name="checkmark-outline"></ion-icon>
            </a>
        `);
        
        $('.kp-progress-only').show();
        $('.kp-remark-container').show();
    }

    
    // ---------- Handle Submit Button to Two-Button Toggle ----------
    $(document).on('click', '.kp-initial-btn', function(e) {
        e.preventDefault();

        const remarkText = $('#kpRemarkText').val().trim();
        if (!remarkText) {
            showErrorNotification('Please enter remarks or description before submitting.');
            $('#kpRemarkText').addClass('is-error').focus();
            return;
        }

        const $btn = $(this);
        const completeUrl = $btn.attr('href');
        const $wrap = $('.kp-btn-section');

        // Swap the single button immediately with Cancel and Confirm buttons side-by-side
        const twoButtonsHtml = `
            <div class="kp-dual-btns" style="display: flex; gap: 10px;">
                <button type="button" class="kp-btn kp-btn-secondary kp-cancel-btn" style="flex: 1;">Cancel</button>
                <a href="${completeUrl}" class="kp-btn kp-btn-primary kp-confirm-btn" style="flex: 1; text-align: center; text-decoration: none;">Confirm</a>
            </div>
        `;

        $wrap.fadeOut(150, function() {
            $wrap.html(twoButtonsHtml).fadeIn(150);
        });
    });

    // Handle click on "In Progress" work request Confirm button
    $(document).on('click', '.kp-confirm-btn', function(e) {
        e.preventDefault();

        const confirmUrl = $(this).attr('href');
        const remarkText = $('#kpRemarkText').val().trim();

        if (!remarkText) {
            showErrorNotification('Please enter remarks or description.');
            $('#kpRemarkText').addClass('is-error').focus();
            return;
        }

        // Validate total size of photo array does not exceed 200MB
        const MAX_TOTAL_SIZE = 200 * 1024 * 1024; // 200MB in bytes
        let totalSize = 0;
        if (Array.isArray(currentFiles)) {
            for (let i = 0; i < currentFiles.length; i++) {
                totalSize += currentFiles[i].size || 0;
            }
        }

        if (totalSize > MAX_TOTAL_SIZE) {
            const sizeInMB = (totalSize / (1024 * 1024)).toFixed(2);
            const errorMsg = `Total photo size (${sizeInMB} MB) exceeds the 200MB limit. Please remove some photos.`;
            showErrorNotification(errorMsg);
            return;
        }

        const $btn = $(this);
        const $cancelBtn = $('.kp-cancel-btn');

        // Disable buttons & show spinner
        $btn.addClass('is-disabled').css('pointer-events', 'none').html(`
            <span class="kp-spinner" role="status" aria-hidden="true"></span>
            <span>Processing...</span>
        `);
        $cancelBtn.addClass('is-disabled').prop('disabled', true);

        // Function to reset buttons if an error occurs
        function resetButtons() {
            $btn.css('pointer-events', 'auto').removeClass('is-disabled').text('Confirm');
            $cancelBtn.removeClass('is-disabled').prop('disabled', false);
        }

        // Function to complete work request status
        function updateStatus() {
            const today = new Date().toISOString().slice(0, 10);
            $.ajax({
                url: API_Asset + "/updateAssetMaintenanceByStatus",
                type: 'POST',
                contentType: 'application/json; charset=utf-8',
                data: JSON.stringify({
                    am_id: wrNo || 0,
                    user_id: userId || 0,
                    status: 'Complete',
                    remark: remarkText,
                    completion_date: today
                }),
                dataType: 'json',
                success: function(statusRes) {
                    const parsedStatus = typeof statusRes === 'string' ? JSON.parse(statusRes) : statusRes;
                    if (parsedStatus.success || parsedStatus.updated > 0) {
                        window.location.href = confirmUrl;
                    } else {
                        showErrorNotification('Error updating status: ' + (parsedStatus.error ? parsedStatus.error.text : 'Unknown error'));
                        resetButtons();
                    }
                },
                error: function(xhr, status, err) {
                    showErrorNotification('Failed to update work request status.');
                    resetButtons();
                }
            });
        }

        // Spin 2 seconds then process sequence
        setTimeout(function() {
            // If files exist, upload them sequentially; otherwise just update status
            if (typeof currentFiles !== 'undefined' && currentFiles.length > 0) {
                let index = 0;

                function uploadNextFile() {
                    // When all files have uploaded successfully, proceed to update status
                    if (index >= currentFiles.length) {
                        updateStatus();
                        return;
                    }

                    const file = currentFiles[index];

                    // If file is an image, compress and constrain dimensions
                    if (file.type && file.type.startsWith('image/')) {
                        const objectUrl = URL.createObjectURL(file);
                        const img = new Image();

                        img.onload = function() {
                            const maxDimension = 1280; // Limit max width or height to 1280px
                            let width = img.width;
                            let height = img.height;

                            if (width > maxDimension || height > maxDimension) {
                                if (width > height) {
                                    height = Math.round((height * maxDimension) / width);
                                    width = maxDimension;
                                } else {
                                    width = Math.round((width * maxDimension) / height);
                                    height = maxDimension;
                                }
                            }

                            const canvas = document.createElement('canvas');
                            canvas.width = width;
                            canvas.height = height;

                            const ctx = canvas.getContext('2d');
                            ctx.drawImage(img, 0, 0, width, height);
                            URL.revokeObjectURL(objectUrl);

                            // 0.8 = 80% quality JPEG
                            canvas.toBlob(function(blob) {
                                const cleanName = (file.name || `photo_${index + 1}`).replace(/\.[^.]+$/, '') + '.jpg';
                                sendFile(blob || file, cleanName);
                            }, 'image/jpeg', 0.8);
                        };
                        img.onerror = function() {
                            URL.revokeObjectURL(objectUrl);
                            sendFile(file, file.name); // Fallback if image parsing fails
                        };
                        img.src = objectUrl;
                    } else {
                        // Non-image files (PDF, DOCX) uploaded as-is
                        sendFile(file, file.name);
                    }

                    function sendFile(fileOrBlob, fileName) {
                        const formData = new FormData();
                        formData.append('am_id', wrNo || 0);
                        formData.append('user_id', userId || 0);
                        formData.append('type', 'After');
                        formData.append('files[]', fileOrBlob, fileName);

                        $.ajax({
                            url: API_Asset + "/insertWrFile",
                            type: 'POST',
                            data: formData,
                            processData: false,
                            contentType: false,
                            dataType: 'json',
                            success: function(res) {
                                const parsedRes = typeof res === 'string' ? JSON.parse(res) : res;
                                if (parsedRes.success || parsedRes.inserted > 0) {
                                    index++;
                                    uploadNextFile(); // Proceed to next file in queue
                                } else {
                                    showErrorNotification('Server rejected file #' + (index + 1) + '. Status update cancelled.');
                                    resetButtons();
                                }
                            },
                            error: function(xhr, status, err) {
                                showErrorNotification('Network error uploading file #' + (index + 1) + '. Status update cancelled.');
                                resetButtons();
                            }
                        });
                    }
                }
                uploadNextFile(); // Kick off the sequential upload queue
            } else {
                updateStatus();
            }
        }, 2000);
    });

    // Remove the red border as soon as the user starts typing
    $('#kpRemarkText').on('input', function () {
        if ($(this).val().trim()) {
            $(this).removeClass('is-error');
        }
    });

    // Handle Cancel click to revert back to the original single button
    $(document).on('click', '.kp-cancel-btn', function(e) {
        e.preventDefault();
        
        const currentWrNo = wrNo ||'';
        const completeUrl = `complete_work.php?id=${encodeURIComponent(currentWrNo)}`;
        
        const singleButtonHtml = `
            <a href="${completeUrl}" class="kp-btn kp-btn-primary kp-initial-btn kp-submit-btn">
                <span>Submit</span>
                <ion-icon name="checkmark-outline"></ion-icon>
            </a>
        `;

        const $wrap = $('.kp-btn-section');
        $wrap.fadeOut(150, function() {
            $wrap.html(singleButtonHtml).fadeIn(150);
        });
    });

    // ----- For "Complete" Work Request -----
    function renderCompleteWorkRequestDetails(item) {
        renderCommonDetails(item);

        $.ajax({
        url: API_Asset + "/findAllWrFileByAssetMaintenanceId",
        type: 'POST',
        contentType: 'application/json; charset=utf-8',
        data: JSON.stringify({ am_id: item.id, type: 'After'}),
        success: function (raw) {
            try {
                const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
                const files = parsed.feedData || [];
                const $grid = $('.kp-attachments-grid');
                $grid.empty();

                if (files.length > 0) {
                    files.forEach((fileEntry, index) => {
                        const fileUrl = typeof fileEntry === 'string' ? fileEntry : (fileEntry.file || fileEntry.url || '');
                        const fileName = fileUrl.split('/').pop().split('?')[0] || 'Attachment';
                        const fileId = typeof fileEntry === 'object' && fileEntry.id ? fileEntry.id : null;

                        const cardHtml = renderFileCard(fileUrl, fileName, fileId, index);
                        $grid.append(cardHtml);
                    });
                    
                    // Hide delete buttons since it's in complete view
                    $('.kp-thumb-remove').hide();
                } else {
                    $grid.html(`
                        <div class="kp-empty-attachments">
                            <ion-icon name="folder-open-outline" style="font-size: 2rem; color: #adb5bd;"></ion-icon>
                            <p class="text-muted small mt-2 mb-0">No completion photos attached.</p>
                        </div>
                    `);
                }
            } catch (err) {
                showErrorNotification('Something went wrong. Please try again.');
            }
        },
        error: function (xhr, status, error) {
            showErrorNotification('Something went wrong. Please try again.');
        }
    });
        
        const $actionWrap = $('.kp-complete-details');
        const $backbtn = $('.kp-btn-section')
        const completedDate = item.completion_date ||'N/A';
        const remark = item.remark || 'N/A';
        const backUrl = `my_work_request.php`;
        
        $actionWrap.html(`
            <div class="kp-detail-card">
                <div class="kp-success-title">
                    <ion-icon name="checkmark-circle-outline" style="font-size: 1.2rem; margin-right: 6px;"></ion-icon>
                    <strong style="font-size: 1rem;">Completed Request</strong>
                </div>
                <ul class="kp-details-list mb-0">
                    <li>
                        <span class="kp-label">Completed On:</span>
                        <span class="kp-value">${esc(completedDate)}</span>
                    </li>
                    <li class="kp-detail-column">
                        <span class="kp-label">Remark:</span>
                        <p class="kp-detail-remarks mb-0">${esc(remark)}</p>
                    </li>
                </ul>
            </div>
        `);

        $backbtn.html(`
            <button type="button" class="kp-btn kp-btn-primary kp-back-btn">
                <ion-icon name="arrow-back-outline"></ion-icon>
                <span>Back</span>
            </button>
        `);

        $backbtn.off('click', '.kp-back-btn').on('click', '.kp-back-btn', function () {
            if (window.history.length > 1 && document.referrer) {
                window.history.back();
            } else {
                window.location.href = backUrl;
            }
        });
    }

    // Render photo & document
    function renderFileCard(fileUrl, fileName, fileId = null, index = 0) {
        var fileNameLower = fileName.toLowerCase();
        
        var isImage = fileNameLower.endsWith('.jpg') || fileNameLower.endsWith('.jpeg') || fileNameLower.endsWith('.png') || fileNameLower.endsWith('.gif') || fileNameLower.endsWith('.webp');
        var isPdf = fileNameLower.endsWith('.pdf');
        var isWord = fileNameLower.endsWith('.doc') || fileNameLower.endsWith('.docx');
    
        var dbAttr = fileId ? `data-db-file-id="${fileId}"` : `data-index="${index}"`;
        var urlAttr = fileUrl ? `data-file-url="${fileUrl}"` : '';
        var themeImgPath = 'https://attend.volv.my/wp-content/themes/twentyeleven/assets/images/';
    
        if (isImage) {
            return `
                <div class="kp-thumb-card clickable-preview kp-image-preview" ${dbAttr} ${urlAttr} data-filename="${fileName}" title="Click to preview">
                    <div class="kp-thumb-slot" style="width:100%; height:100%;">
                        ${fileUrl ? `<img src="${fileUrl}" class="kp-thumb-img" alt="${fileName}">` : ''}
                    </div>
                    <button type="button" class="kp-thumb-remove" title="Remove">✕</button>
                </div>
            `;
        } else if (isPdf) {
            return `
                <div class="kp-thumb-card clickable-preview" ${dbAttr} ${urlAttr} data-filename="${fileName}" title="Click to preview" style="background: #ffffff; display: flex; flex-direction: column; justify-content: center; align-items: center; position: relative;">
                    <div style="position: relative; display: flex; align-items: center; justify-content: center; margin-top: -6px;">
                        <img src="${themeImgPath}pdf.png" alt="PDF" style="width: 42px; height: 50px; object-fit: contain;">
                    </div>
                    <span title="${fileName}" style="font-size: 9.5px; color: #475569; font-weight: 500; max-width: 400px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; position: absolute; bottom: 5px;">${fileName}</span>
                    <button type="button" class="kp-thumb-remove" title="Remove">✕</button>
                </div>
            `;
        } else if (isWord) {
            return `
                <div class="kp-thumb-card clickable-preview" ${dbAttr} ${urlAttr} data-filename="${fileName}" title="Click to preview" style="background: #ffffff; display: flex; flex-direction: column; justify-content: center; align-items: center; position: relative;">
                    <div style="position: relative; display: flex; align-items: center; justify-content: center; margin-top: -6px;">
                        <img src="${themeImgPath}docx.png" alt="DOC" style="width: 42px; height: 50px; object-fit: contain;">
                    </div>
                    <span title="${fileName}" style="font-size: 9.5px; color: #475569; font-weight: 500; max-width: 400px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; position: absolute; bottom: 5px;">${fileName}</span>
                    <button type="button" class="kp-thumb-remove" title="Remove">✕</button>
                </div>
            `;
        } else {
            // Everything else uses the general file icon layout
            return `
                <div class="kp-thumb-card clickable-preview" ${dbAttr} ${urlAttr} data-filename="${fileName}" title="Click to preview" style="position: relative;">
                    <div style="display: flex; align-items: center; gap: 10px; overflow: hidden; width: 100%; padding: 0 8px;">
                        <img src="${themeImgPath}file-icon.png" alt="File" style="width: 20px; height: 20px; object-fit: contain; flex-shrink: 0;">
                        <span class="kp-file-name" title="${fileName}" style="color: #1e293b; font-size: 14px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 400px;">${fileName}</span>
                    </div>
                    <button type="button" class="kp-thumb-remove" title="Remove">✕</button>
                </div>
            `;
        }
    }

    // ----- Handle for open image and file download -----
    $(document).on('click', '.kp-thumb-card.clickable-preview', function(e) {
        if ($(e.target).closest('.kp-thumb-remove').length > 0) return;

        const fileUrl = $(this).attr('data-file-url');
        const fileName = $(this).attr('data-filename') || '';
        const lowerName = fileName.toLowerCase();
        
        const isImage = lowerName.endsWith('.jpg') || lowerName.endsWith('.jpeg') || lowerName.endsWith('.png');

        if (isImage && fileUrl) {
            showImageZoomModal(fileUrl, fileName);
        } else if (fileUrl) {
            window.open(fileUrl, '_blank');
        }
    });

    // ----- Modal for displaying image -----
    function showImageZoomModal(url, name) {
        $('#kpImageZoomModal').remove();

        const modalHtml = `
            <div id="kpImageZoomModal" class="kp-zoom-modal-overlay">
                <div class="kp-zoom-modal-container">
                    <div class="kp-zoom-toolbar">
                        <button type="button" id="kpCloseZoom" class="kp-zoom-close-btn" title="Close">×</button>
                    </div>
                    <img src="${url}" alt="${name}" class="kp-zoom-modal-img">
                    <span class="kp-zoom-modal-caption">${name}</span>
                </div>
            </div>
        `;

        $('body').append(modalHtml);

        $('#kpCloseZoom, #kpImageZoomModal').on('click', function(e) {
            if (e.target.id === 'kpImageZoomModal' || e.target.id === 'kpCloseZoom') {
                $('#kpImageZoomModal').remove();
            }
        });
    }

    // Handle Button Click For "Add Photo" Section to render modal
    $(document).on('click', '.kp-upload-trigger', function() {
        $('#kpSourceModal').fadeIn(200);
    });

    // Handle Button CLick for "Take Photo"
    $('#kpBtnCamera').on('click', function() {
        $('#kpSourceModal').fadeOut(150);
        const $input = $('#kpFileUploader');
        $input.attr('capture', 'environment'); // Opens camera directly on mobile
        $input.val('').click();
    });

    //Handle Button Click for "Choose from Album"
    $('#kpBtnAlbum').on('click', function() {
        $('#kpSourceModal').fadeOut(150);
        const $input = $('#kpFileUploader');
        $input.removeAttr('capture');
        $input.click();
    });

    // Close modal on Cancel or click otherwhere
    $('#kpBtnCancel, #kpSourceModal').on('click', function(e) {
        if (e.target.id === 'kpSourceModal' || e.target.id === 'kpBtnCancel') {
            $('#kpSourceModal').fadeOut(150);
        }
    });

    function updateFileInfo(files) {
        const newFilesAdded = [];
        
        for (let i = 0; i < files.length; i++) {
            const f = files[i];

            // Validation for the file size
            if (files[i].size > 10 * 1024 * 1024) {
                showErrorNotification('One or more files exceed the 10MB limit.');
                return;
            }
            
            var isDuplicate = currentFiles.some(existing => existing.name === files[i].name && existing.size === files[i].size);
            if (!isDuplicate) {
                currentFiles.push(files[i]);
                newFilesAdded.push({ file: f, index: currentFiles.length - 1 });
            }
        }
        
        var dataTransfer = new DataTransfer();
        currentFiles.forEach(file => dataTransfer.items.add(file));
        $('#kpFileUploader')[0].files = dataTransfer.files;
    
        var $grid = $('.kp-attachments-grid');
    
        newFilesAdded.forEach(item => {
            const file = item.file;
            const index = item.index;
            var fileNameLower = file.name.toLowerCase();
            var isImage = file.type.startsWith('image/') || fileNameLower.endsWith('.jpg') || fileNameLower.endsWith('.jpeg') || fileNameLower.endsWith('.png') || fileNameLower.endsWith('.gif') || fileNameLower.endsWith('.webp');
            
            let cardHtml = '';
            if (isImage) {
                const imageUrl = URL.createObjectURL(file);
                cardHtml = renderFileCard(imageUrl, file.name, null, index);
            } else {
                cardHtml = renderFileCard('', file.name, null, index);
            }

            if ($('.kp-upload-trigger').length > 0) {
                $('.kp-upload-trigger').before(cardHtml);
            } else {
                $grid.append(cardHtml);
            }
        });
    }

    // Cancel/Remove local card via (✕) button
    $(document).on('click', '.kp-thumb-remove', function(e) {
        e.preventDefault();
        e.stopPropagation();

        let $card = $(this).closest('.kp-thumb-card');
        let index = $card.attr('data-index');

        if (index !== undefined && index !== '') {
            currentFiles.splice(parseInt(index, 10), 1);
            let dataTransfer = new DataTransfer();
            currentFiles.forEach(file => dataTransfer.items.add(file));
            $('#kpFileUploader')[0].files = dataTransfer.files;
        }

        $card.remove();

        $('.kp-attachments-grid').find('.kp-thumb-card[data-index]').each(function(newIdx) {
            $(this).attr('data-index', newIdx);
        });

        if (currentFiles.length === 0) {
            $('#kpFileUploader')[0].value = '';
        }
    });

    // When photo is chosen from camera or album
    $('#kpFileUploader').on('change', function() {
        if (this.files && this.files.length > 0) {
            updateFileInfo(this.files);
        }
    });

    // ----- Helper Function -----
    function statusSlug(status) {
        return String(status === null ? '' : status)
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '') || 'open';
    }

    loadWorkRequestDetail();
})();