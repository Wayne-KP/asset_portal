(function () {
    const byId = (id) => document.getElementById(id);
    const userId = document.querySelector('.kp-app')?.dataset.userId || '';

    function esc(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }

    // ----- Extract Asset ID from URL -----
    const urlParams = new URLSearchParams(window.location.search);
    const refAssetId = urlParams.get('asset_id') || '';

    if (refAssetId) {
        $('#wrAssetId').val(refAssetId);
        loadAssetSummary(refAssetId);
    } else {
        loadSubconList();
    }

    let allSubcons = [];

    function loadAssetSummary(assetId) {
        $.ajax({
            url: API_Asset + "/findAssetById",
            type: 'POST',
            contentType: 'application/json; charset=utf-8',
            data: JSON.stringify({ asset_id: assetId }),
            dataType: 'json',
            success: function (raw) {
                const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
                const item = parsed?.feedData || null;

                if (item) {
                    $('#wrAssetId').val(item.id || assetId);

                    // Swap the red/pink WO wrench icon box to the blue Asset cube icon box
                    const $iconBox = $('#assetSummaryCard').find('.kp-wo-icon, [class*="icon"]').first();
                    if ($iconBox.length) {
                        $iconBox
                            .css({
                                'background-color': '#eef2ff',
                                'color': '#3b5bdb'
                            })
                            .html('<ion-icon name="cube-outline" style="font-size: 26px;"></ion-icon>');
                    }

                    // Populate Asset Name, Category • Brand, and Location
                    const catBrand = [item.category, item.brand].filter(Boolean).join(' • ') || '-';
                    $('.kp-wo-ref').text(item.asset_name || '-');
                    $('.kp-wo-asset').text(catBrand);
                    $('.kp-wo-loc').text(item.location || '-');
                    $('#assetSummaryCard').show();

                    // Fill in the assigned to dropdown box with asset's subcon_id and subcon name
                    const defaultSubconId = item.subcon_id || '';
                    const defaultSubconName = item.subcon || '';
                    if (defaultSubconId && defaultSubconName) {
                        $('#wrAssignedTo').val(defaultSubconId);
                        $('#wrSelectInput')
                            .val('')
                            .attr('placeholder', defaultSubconName)
                            .removeClass('has-selected-assignee')
                            .data('default-name', defaultSubconName)
                            .data('default-id', defaultSubconId)
                            .data('is-chosen', false);
                    }
                }

                loadSubconList();
            },
            error: function (xhr, status, error) {
                showErrorNotification('Something went wrong. Please try again.');
                loadSubconList();
            }
        });
    }

    function loadSubconList() {
        const $input = $('#wrSelectInput');
        const $optionsList = $('#wrSelectOptions');

        // ----- AJAX to load all the Subcon into dropdown box -----
        $.ajax({
            url: API_Asset + "/getSubconList",
            type: 'POST',
            contentType: 'application/json; charset=utf-8',
            dataType: 'text',
            success: function (raw) {
                try {
                    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
                    allSubcons = Array.isArray(parsed?.feedData) ? parsed.feedData : [];

                    if (!allSubcons.length) {
                        $input.attr('placeholder', 'No assignees available').prop('disabled', true);
                        $optionsList.html('<li class="kp-select-option is-empty">No assignees available</li>');
                        return;
                    }
                    const defaultPlaceholder = $input.data('default-name') || 'Select Assignee...';
                    $input.attr('placeholder', defaultPlaceholder).prop('disabled', false);
                    renderSubconOptions();
                } catch (err) {
                    $input.attr('placeholder', 'Failed to load assignees');
                    $optionsList.html('<li class="kp-select-option is-empty">Failed to load assignees</li>');
                }
            },
            error: function (xhr, status, error) {
                $input.attr('placeholder', 'Failed to load assignees');
                $optionsList.html('<li class="kp-select-option is-empty">Failed to load assignees</li>');
            }
        });
    }

    loadSubconList();

    // Render all subcon into dropdown box
    function renderSubconOptions(filterText = '') {
        const $optionsList = $('#wrSelectOptions');
        const filter = String(filterText || '').toLowerCase().trim();
        const currentSelectedId = $('#wrAssignedTo').val();

        const filtered = allSubcons.filter(item => {
            const label = String(item.name || '');
            if (!filter) return true;
            return label.toLowerCase().includes(filter);
        });

        if (!allSubcons.length) {
            $optionsList.html('<li class="kp-select-option is-empty">No assignees available</li>');
            return;
        }

        if (!filtered.length) {
            $optionsList.html('<li class="kp-select-option is-empty">No matches found</li>');
            return;
        }

        let html = '';
        filtered.forEach(item => {
            const subconId = item.id != null ? item.id : '';
            const subconName = item.name != null ? item.name : '';
            const isSelected = String(subconId) === String(currentSelectedId) && subconId !== '';

            html += `
                <li class="kp-select-option ${isSelected ? 'is-selected' : ''}" 
                    data-id="${esc(subconId)}" 
                    data-name="${esc(subconName)}">
                    ${esc(subconName)}
                </li>
            `;
        });
        $optionsList.html(html);
    }

    // Open/Close dropdown when clicking the box or arrow
    $(document).on('click', '#wrSelectArrow', function (e) {
        e.preventDefault();
        e.stopImmediatePropagation();

        const $dropdown = $('#wrSelectDropdown');
        const $trigger = $('#wrSelectTrigger');

        if ($dropdown.is(':visible')) {
            $dropdown.slideUp(150);
            $trigger.removeClass('is-active');
        } else {
            $('#wrSelectInput').trigger('click');
        }
    });

    // Clicking the input box clears placeholder so user can type immediately and opens dropdown
    $(document).on('click', '#wrSelectInput', function (e) {
        e.stopImmediatePropagation();

        const $input = $(this);
        $input
            .removeClass('has-selected-assignee')
            .attr('placeholder', 'Select Assignee...');

        if (!$('#wrSelectDropdown').is(':visible')) {
            $('#wrSelectDropdown').slideDown(150);
            $('#wrSelectTrigger').addClass('is-active');
            renderSubconOptions($input.val());
        }
    });

    // Filter options when typing in #wrSelectInput
    $(document).on('input', '#wrSelectInput', function () {
        $(this).removeClass('has-selected-assignee');
        $('#wrAssignedTo').val('');
        $('#wrSelectDropdown').slideDown(150);
        $('#wrSelectTrigger').addClass('is-active');
        renderSubconOptions(this.value);
    });

    // Restore selected/default assignee placeholder if user leaves input empty on blur
    $(document).on('blur', '#wrSelectInput', function () {
        const $input = $(this);
        if (!$input.val().trim()) {
            const defaultName = $input.data('default-name') || '';
            const defaultId = $input.data('default-id') || '';
            const isChosen = !!$input.data('is-chosen');

            if (defaultName) {
                $input
                    .attr('placeholder', defaultName)
                    .toggleClass('has-selected-assignee', isChosen);
                $('#wrAssignedTo').val(defaultId);
            } else {
                $input
                    .attr('placeholder', 'Select Assignee...')
                    .removeClass('has-selected-assignee');
                $('#wrAssignedTo').val('');
            }
        }
    });

    // Select a subcon item (mousedown fires before input blur)
    $(document).on('mousedown', '#wrSelectOptions .kp-select-option', function (e) {
        e.preventDefault();
        e.stopImmediatePropagation();

        if ($(this).hasClass('is-empty') || $(this).hasClass('is-loading')) return;

        var subconId = $(this).data('id');
        var subconName = $(this).data('name');

        $('#wrAssignedTo').val(subconId);
        $('#wrSelectInput')
            .val('')
            .attr('placeholder', subconName)
            .addClass('has-selected-assignee')
            .data('default-name', subconName)
            .data('default-id', subconId)
            .data('is-chosen', true);

        $('#wrSelectTrigger').removeClass('is-error');
        $('#wrSelectOptions .kp-select-option').removeClass('is-selected');
        $(this).addClass('is-selected');
        $('#wrSelectDropdown').slideUp(150);
        $('#wrSelectTrigger').removeClass('is-active');
    });

    // Close dropdown when clicking outside
    $(document).on('click', function (e) {
        if (!$(e.target).closest('#customAssignedSelect').length) {
            $('#wrSelectDropdown').slideUp(150);
            $('#wrSelectTrigger').removeClass('is-active');
        }
    });

    // Title Textarea Character Counter
    const titleField = byId('wrTitle');
    const titleCounter = byId('titleCounter');

    if (titleField && titleCounter) {
        titleField.addEventListener('input', function () {
            titleCounter.textContent = `${this.value.length}/250`;
            if (this.value.trim()) {
                this.classList.remove('is-error');
            }
        });
    }

    // Priority Radio Button Selection Styling
    $('input[name="priority"]').on('change', function () {
        $('.kp-priority-card').removeClass('is-selected');
        $(this).closest('.kp-priority-card').addClass('is-selected');
    });

    // ----- Photo & File Upload Handling -----
    let currentFiles = [];

    function renderFileCard(fileUrl, fileName, fileId = null, index = 0) {
        var dbAttr = fileId ? `data-db-file-id="${fileId}"` : `data-index="${index}"`;
        var urlAttr = fileUrl ? `data-file-url="${fileUrl}"` : '';
        return `
            <div class="kp-thumb-card clickable-preview kp-image-preview" ${dbAttr} ${urlAttr} data-filename="${fileName}" title="Click to preview">
                <div class="kp-thumb-slot" style="width:100%; height:100%;">
                    ${fileUrl ? `<img src="${fileUrl}" class="kp-thumb-img" alt="${fileName}">` : ''}
                </div>
                <button type="button" class="kp-thumb-remove" title="Remove">✕</button>
            </div>
        `;
    }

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

        $('#kpCloseZoom, #kpImageZoomModal').on('click', function (e) {
            if (e.target.id === 'kpImageZoomModal' || e.target.id === 'kpCloseZoom') {
                $('#kpImageZoomModal').remove();
            }
        });
    }

    $(document).on('click', '.kp-thumb-card.clickable-preview', function (e) {
        if ($(e.target).closest('.kp-thumb-remove').length > 0) return;

        const fileUrl = $(this).attr('data-file-url');
        const fileName = $(this).attr('data-filename') || '';
        const lowerName = fileName.toLowerCase();

        const isImage = lowerName.endsWith('.jpg') || lowerName.endsWith('.jpeg') || lowerName.endsWith('.png') || lowerName.endsWith('.gif') || lowerName.endsWith('.webp');

        if (isImage && fileUrl) {
            showImageZoomModal(fileUrl, fileName);
        } else if (fileUrl) {
            window.open(fileUrl, '_blank');
        }
    });

    $(document).on('click', '#btnTriggerPhotoUpload, .kp-upload-trigger', function () {
        $('#kpWrSourceModal').fadeIn(200);
    });

    $('#kpWrBtnCamera').on('click', function () {
        $('#kpWrSourceModal').fadeOut(150);
        const $input = $('#kpWrFileInput');
        $input.attr('capture', 'environment');
        $input.val('').click();
    });

    $('#kpWrBtnAlbum').on('click', function () {
        $('#kpWrSourceModal').fadeOut(150);
        const $input = $('#kpWrFileInput');
        $input.removeAttr('capture');
        $input.val('').click();
    });

    $('#kpWrBtnCancel, #kpWrSourceModal').on('click', function (e) {
        if (e.target.id === 'kpWrSourceModal' || e.target.id === 'kpWrBtnCancel') {
            $('#kpWrSourceModal').fadeOut(150);
        }
    });

    function updateFileInfo(files) {
        const newFilesAdded = [];

        for (let i = 0; i < files.length; i++) {
            const f = files[i];

            if (f.size > 10 * 1024 * 1024) {
                showErrorNotification(`"${f.name}" exceeds the 10MB per-photo limit.`);
                return;
            }

            var isDuplicate = currentFiles.some(existing => existing.name === f.name && existing.size === f.size);
            if (!isDuplicate) {
                currentFiles.push(f);
                newFilesAdded.push({ file: f, index: currentFiles.length - 1 });
            }
        }

        var dataTransfer = new DataTransfer();
        currentFiles.forEach(file => dataTransfer.items.add(file));
        $('#kpWrFileInput')[0].files = dataTransfer.files;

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

    $(document).on('click', '.kp-thumb-remove', function (e) {
        e.preventDefault();
        e.stopPropagation();

        let $card = $(this).closest('.kp-thumb-card');
        let index = $card.attr('data-index');

        if (index !== undefined && index !== '') {
            currentFiles.splice(parseInt(index, 10), 1);
            let dataTransfer = new DataTransfer();
            currentFiles.forEach(file => dataTransfer.items.add(file));
            $('#kpWrFileInput')[0].files = dataTransfer.files;
        }

        $card.remove();

        $('.kp-attachments-grid').find('.kp-thumb-card[data-index]').each(function (newIdx) {
            $(this).attr('data-index', newIdx);
        });

        if (currentFiles.length === 0) {
            $('#kpWrFileInput')[0].value = '';
        }
    });

    $('#kpWrFileInput').on('change', function () {
        if (this.files && this.files.length > 0) {
            updateFileInfo(this.files);
        }
    });

    // ----- Form Submit Handler (Normal Asset Work Request Only) -----
    $('#createWrForm').on('submit', function (e) {
        e.preventDefault();

        const assetId = $('#wrAssetId').val() || refAssetId || 0;
        const title = (titleField ? titleField.value : '').trim();
        const assignedTo = $('#wrAssignedTo').val();
        const priority = $('input[name="priority"]:checked').val() || 'Normal';

        // Validation
        if (!title) {
            showErrorNotification('Please enter a title or issue description.');
            $('#wrTitle').addClass('is-error').focus();
            return;
        }
        $('#wrTitle').removeClass('is-error');

        if (!assignedTo) {
            $('#wrSelectTrigger').addClass('is-error');
            showErrorNotification('Please select an assignee from the dropdown.');
            $('#wrSelectTrigger').focus();
            return;
        }
        $('#wrSelectTrigger').removeClass('is-error');

        const MAX_TOTAL_SIZE = 200 * 1024 * 1024;
        let totalSize = 0;
        if (Array.isArray(currentFiles)) {
            for (let i = 0; i < currentFiles.length; i++) {
                totalSize += currentFiles[i].size || 0;
            }
        }

        if (totalSize > MAX_TOTAL_SIZE) {
            const sizeInMB = (totalSize / (1024 * 1024)).toFixed(2);
            showErrorNotification(`Total photo size (${sizeInMB} MB) exceeds the 200MB limit. Please remove some photos.`);
            return;
        }

        const $btn = $('#btnSubmitWr');
        const originalHtml = $btn.html();

        function resetButtons() {
            $btn.prop('disabled', false).css('pointer-events', '').html(originalHtml);
        }

        $btn.prop('disabled', true).css('pointer-events', 'none').html(`
            <span class="kp-cr-wr-spinner" role="status" aria-hidden="true"></span>
            <span>Submitting...</span>
        `);

        const resolvedAssetId = Number(assetId || 0);

        setTimeout(function () {
            $.ajax({
                url: API_Asset + '/insertWorkRequest',
                type: "POST",
                data: JSON.stringify({
                    asset_id: resolvedAssetId,
                    title: title,
                    subcon_id: assignedTo,
                    priority: priority,
                    user_id: userId,
                }),
                contentType: "application/json",
                dataType: "JSON",
                success: function (res) {
                    const parsed = typeof res === 'string' ? JSON.parse(res) : res;
                    if (parsed?.error) {
                        showErrorNotification(parsed.error.text || 'Failed to create work request.');
                        resetButtons();
                        return;
                    }

                    const newAmId = Number(parsed?.am_id || 0);

                    function onFinish() {
                        showSuccessNotification('Work request created successfully!');
                        setTimeout(function () {
                            window.location.replace('my_work_request.php');
                        }, 1500);
                    }

                    // If files exist, upload sequentially via FormData
                    if (currentFiles.length > 0 && newAmId) {
                        let index = 0;

                        function uploadNextFile() {
                            if (index >= currentFiles.length) {
                                onFinish();
                                return;
                            }

                            const file = currentFiles[index];

                            if (file.type && file.type.startsWith('image/')) {
                                const objectUrl = URL.createObjectURL(file);
                                const img = new Image();
                                img.onload = function () {
                                    const maxDimension = 1280;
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

                                    canvas.toBlob(function (blob) {
                                        const cleanName = (file.name || `photo_${index + 1}`).replace(/\.[^.]+$/, '') + '.jpg';
                                        sendFile(blob || file, cleanName);
                                    }, 'image/jpeg', 0.8);
                                };
                                img.onerror = function () {
                                    URL.revokeObjectURL(objectUrl);
                                    sendFile(file, file.name);
                                };
                                img.src = objectUrl;
                            } else {
                                sendFile(file, file.name);
                            }

                            function sendFile(fileOrBlob, fileName) {
                                const formData = new FormData();
                                formData.append('am_id', newAmId || 0);
                                formData.append('user_id', userId || 0);
                                formData.append('type', 'Before');
                                formData.append('files[]', fileOrBlob, fileName);

                                $.ajax({
                                    url: API_Asset + "/insertWrFile",
                                    type: 'POST',
                                    data: formData,
                                    processData: false,
                                    contentType: false,
                                    dataType: 'json',
                                    success: function (fres) {
                                        const parsedfRes = typeof fres === 'string' ? JSON.parse(fres) : fres;
                                        if (parsedfRes.success || parsedfRes.inserted > 0) {
                                            index++;
                                            uploadNextFile();
                                        } else {
                                            showErrorNotification(parsedfRes?.error?.text || ('Server rejected file #' + (index + 1) + '.'));
                                            resetButtons();
                                        }
                                    },
                                    error: function () {
                                        showErrorNotification('Network error uploading file #' + (index + 1) + '.');
                                        resetButtons();
                                    }
                                });
                            }
                        }
                        uploadNextFile();
                    } else {
                        onFinish();
                    }
                },
                error: function (xhr, status, error) {
                    showErrorNotification('An error occurred while submitting work request.');
                    resetButtons();
                }
            });
        }, 1500);
    });

    // Header Back Button
    $('.goBack').off('click').on('click', function (e) {
        e.preventDefault();
        window.history.back();
    });
})();