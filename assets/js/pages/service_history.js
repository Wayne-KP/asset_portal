(function () {
    // ----- Extract Asset ID from URL -----
    const urlParams = new URLSearchParams(window.location.search);
    const assetId =  urlParams.get('asset_id') || 0;

    function esc(s) {
        return String(s === null ? '' : s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }

    let serviceRecords = [];
    let sortField = 'default';
    let sortDir = 'asc';
    let currentPage = 1;
    const perPage = 5;

    const $modal = $('#sortModal');
    const $backdrop = $('#sortModalBackdrop');

    function loadServiceHistory() {
        if (!assetId) {
            $('#serviceHistoryList').html('<p class="text-center text-muted py-4">Invalid or missing Asset ID.</p>');
            return;
        }

        // ----- AJAX to get asset maintenance record by asset ID -----
        $.ajax({
            url: `${API_Asset}/getAssetMaintenanceByAssetId`,
            method: 'POST',
            contentType: 'application/json',
            data: JSON.stringify({ asset_id: Number(assetId) }),
            dataType: 'json',
            success: function (res) {
                if (res.error) {
                    $('#serviceHistoryList').html(`<p class="text-center text-danger py-4">${esc(res.error.text || 'Error loading data.')}</p>`);
                    return;
                }
                serviceRecords = Array.isArray(res.feedData) ? res.feedData : [];
                currentPage = 1;
                renderServiceHistory();
            },
            error: function () {
                $('#serviceHistoryList').html('<p class="text-center text-danger py-4">Failed to load service history.</p>');
            }
        });
    }

    function renderServiceHistory() {
        const sorted = sortRecords(serviceRecords);
        const container = document.getElementById('serviceHistoryList');
        const totalItems = sorted.length;
        const totalPages = Math.max(1, Math.ceil(totalItems / perPage));

        const startIdx = (currentPage - 1) * perPage;
        const pageItems = sorted.slice(startIdx, startIdx + perPage);

        $('#serviceHistoryCount').text(`${totalItems} Record${totalItems === 1 ? '' : 's'}`);

        if (!sorted.length) {
            container.innerHTML = '<p class="text-center text-muted py-4">No service history found.</p>';
            return;
        }

        container.innerHTML = `
            <ul class="kp-list" style="list-style: none; padding: 0; margin: 0; background: transparent; box-shadow: none; border: none;">
            ${pageItems.map(item => {
                const priority = item.priority || '';
                const prioritySlug = String(priority).toLowerCase();
                const isComplete = String(item.status === null ? '' : item.status).toLowerCase().includes('complete');                const badgeClass = statusBadgeClass(item.status);
                const scheduleDate = item.schedule_date || '';
                const completionDate = isComplete && item.completion_date ? item.completion_date : '';

                const target = getRecordTarget(item);
                const innerContent = `
                    <!-- Left Icon & Date -->
                    <div class="kp-sh-left">
                        <div class="kp-sh-type-icon">
                            <ion-icon name="${target.icon}"></ion-icon>
                        </div>
                        <div class="kp-sh-content">
                            <strong class="kp-sh-no">${esc(item.no || '-')}</strong>
                            <span class="kp-sh-title">${esc(item.title || '-')}</span>
                            <div class="kp-sh-dates-row">
                                <span class="kp-sh-date">${esc(scheduleDate)}</span>
                                ${completionDate ? `<span class="kp-sh-date-sep">&bull;</span><span class="kp-sh-complete-date">C : ${esc(completionDate)}</span>` : ''}
                            </div>
                        </div>
                    </div>

                    <!-- Right Two Status/Priority Pills -->
                    <div class="kp-sh-end">
                        <div class="kp-sh-badges">
                            <span class="kp-status ${badgeClass}">${esc(item.status || 'Open')}</span>
                            ${priority ? `<span class="kp-priority priority-${prioritySlug}">${esc(priority)}</span>` : ''}
                        </div>
                    </div>
                `;

                return `
                    <li class="kp-sh-item ${badgeClass} ${target.url ? 'is-clickable' : ''}">
                        ${target.url
                            ? `<a href="${target.url}" class="kp-sh-link">${innerContent}</a>`
                            : `<div class="kp-sh-link">${innerContent}</div>`
                        }
                    </li>
                `;
            }).join('')}
            </ul>
            ${renderPagination(totalPages)}
        `;
    }

    // For the sorting modal
    $('#openSortModalBtn').on('click', openSortModal);
    $('#closeSortModalBtn, #sortModalBackdrop').on('click', closeSortModal);

    function openSortModal() {
        $backdrop.addClass('is-open').attr('aria-hidden', 'false');
        $modal.addClass('is-open').attr('aria-hidden', 'false');
    }

    function closeSortModal() {
        if (document.activeElement && $modal[0].contains(document.activeElement)) {
            $('#openSortModalBtn').trigger('focus');
        }
        $backdrop.removeClass('is-open').attr('aria-hidden', 'true');
        $modal.removeClass('is-open').attr('aria-hidden', 'true');
    }

    function syncSortUI() {
        const $group = $('#sortControlGroup');
        const $dirBtn = $('#toggleSortDirBtn');
        const $dirIcon = $('#currentSortDirIcon');

        $('.kp-sort-option').removeClass('is-selected');
        $('.kp-sort-indicator').empty();

        const $activeOpt = $(`.kp-sort-option[data-field="${sortField}"]`).addClass('is-selected');

        if (sortField === 'default') {
            $activeOpt.find('.kp-sort-indicator').html('<ion-icon name="checkmark-outline"></ion-icon>');
            $('#currentSortLabel').text('Sort');
            $group.removeClass('has-dir');
            $dirBtn.prop('hidden', true);
        } else {
            const arrowIcon = sortDir === 'asc' ? 'arrow-up-outline' : 'arrow-down-outline';
            $activeOpt.find('.kp-sort-indicator').html(`<ion-icon name="${arrowIcon}"></ion-icon>`);
            $('#currentSortLabel').text($activeOpt.data('label'));
            $dirIcon.attr('name', arrowIcon);
            $group.addClass('has-dir');
            $dirBtn.prop('hidden', false);
        }
    }

    // Handle sort selection
    $('.kp-sort-option').on('click', function () {
        const $btn = $(this);
        const clickedField = $btn.data('field');

        if (clickedField === 'default') {
            sortField = 'default';
            sortDir = 'asc';
        } else if (sortField === clickedField) {
            // Flip direction if tapping the currently active sort option
            sortDir = sortDir === 'asc' ? 'desc' : 'asc';
        } else {
            sortField = clickedField;
            sortDir = $btn.data('dir') || 'desc';
        }

        syncSortUI();
        currentPage = 1;
        closeSortModal();
        renderServiceHistory();
    });

    // Direct arrow button click on the toolbar pill
    $('#toggleSortDirBtn').on('click', function (e) {
        e.stopPropagation();
        if (sortField === 'default') return;

        sortDir = sortDir === 'asc' ? 'desc' : 'asc';
        syncSortUI();
        currentPage = 1;
        renderServiceHistory();
    });

    // Sorting data by date, priority and status
    function sortRecords(data) {
        if (sortField === 'default') {
            return [...data];
        }

        const multiplier = sortDir === 'asc' ? 1 : -1;

        return [...data].sort((a, b) => {
            switch (sortField) {
                case 'date': {
                    const aTime = new Date(a.schedule_date || 0).getTime();
                    const bTime = new Date(b.schedule_date || 0).getTime();
                    return (aTime - bTime) * multiplier;
                }
                case 'status': {
                    // Open (1) -> In Progress (2) -> Complete (3) so 'asc' puts Open first
                    const rank = s => {
                        const val = String(s === null ? '' : s).toLowerCase();
                        if (val.includes('complete')) return 3;
                        if (val.includes('progress')) return 2;
                        return 1;
                    };
                    return (rank(a.status) - rank(b.status)) * multiplier;
                }
                default:
                    return 0;
            }
        });
    }

    function renderPagination(totalPages) {
        if (totalPages <= 1) return '';

        return `
            <nav class="kp-pagination" aria-label="Service History Pagination">
                <button type="button" class="kp-page-btn" data-page="${currentPage - 1}" ${currentPage === 1 ? 'disabled' : ''} aria-label="Previous Page">
                    &lsaquo;
                </button>
                <span class="kp-page-indicator">${currentPage} / ${totalPages}</span>
                <button type="button" class="kp-page-btn" data-page="${currentPage + 1}" ${currentPage === totalPages ? 'disabled' : ''} aria-label="Next Page">
                    &rsaquo;
                </button>
            </nav>
        `;
    }

    // Handle pagination click
    $('#serviceHistoryList').on('click', '.kp-page-btn', function (e) {
        e.preventDefault();
        e.stopPropagation();

        if ($(this).prop('disabled')) return;

        const page = Number($(this).attr('data-page'));
        if (!page || page === currentPage) return;

        currentPage = page;
        renderServiceHistory();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // ----- Helper Function -----
    function statusBadgeClass(status) {
        const s = String(status === null ? '' : status).toLowerCase();
        if (s.includes('complete')) return 'status-complete';
        if (s.includes('progress')) return 'status-progress';
        return 'status-open';
    }

    // To differentiate work request & work order
    function getRecordTarget(item) {
        const type = String(item.maintenance_type === null ? '' : item.maintenance_type).toLowerCase();
        const encodedId = encodeURIComponent(item.id);

        if (type.includes('wr')) {
            return {
                url: `view_work_request.php?id=${encodedId}`,
                icon: 'construct-outline'
            };
        }

        if (type.includes('wo')) {
            return {
                url: `view_work_order.php?id=${encodedId}`,
                icon: 'calendar-outline'
            };
        }

        return {
            url: null,
            icon: 'clipboard-outline'
        };
    }

    loadServiceHistory();
})();