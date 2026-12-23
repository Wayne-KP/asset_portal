(function () {
    function esc(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }

    // ----- Extract Asset ID from URL -----
    const urlParams = new URLSearchParams(window.location.search);
    const assetId = urlParams.get('asset_id') || 0;

    let schedules = [];
    let currentPage = 1;
    const perPage = 5;

    function loadSchedules() {
        if (!assetId) {
            $('#scheduleList').html('<p class="text-center text-muted py-4">Invalid or missing Asset ID.</p>');
            return;
        }

        // ----- AJAX to fetch all work order schedule by asset id -----
        $.ajax({
            url: `${API_Asset}/findAllWoScheduleByAssetId`,
            method: 'POST',
            contentType: 'application/json',
            data: JSON.stringify({ asset_id: Number(assetId) }),
            dataType: 'json',
            success: function (res) {
                if (res.error) {
                    $('#scheduleList').html(`<p class="text-center text-danger py-4">${esc(res.error.text || 'Error loading schedules.')}</p>`);
                    return;
                }
                schedules = Array.isArray(res.feedData) ? res.feedData : [];
                currentPage = 1;
                renderSchedules();
            },
            error: function () {
                $('#scheduleList').html('<p class="text-center text-danger py-4">Failed to load maintenance schedules.</p>');
            }
        });
    }

    function renderSchedules() {
        const container = document.getElementById('scheduleList');
        const paginationContainer = document.getElementById('schedulePagination');
        const totalItems = schedules.length;
        const totalPages = Math.max(1, Math.ceil(totalItems / perPage));

        if (currentPage > totalPages) currentPage = totalPages;

        const startIdx = (currentPage - 1) * perPage;
        const pageItems = schedules.slice(startIdx, startIdx + perPage);

        $('#scheduleCount').text(`${totalItems} Schedule${totalItems === 1 ? '' : 's'}`);

        if (!schedules.length) {
            container.innerHTML = '<p class="text-center text-muted py-4">No maintenance schedule found.</p>';
            paginationContainer.innerHTML = '';
            return;
        }

        container.innerHTML = `
            <ul class="kp-list" style="list-style: none; padding: 0; margin: 0; background: transparent; box-shadow: none; border: none;">
            ${pageItems.map(item => {
                const subcon = item.subcon || 'Unassigned';
                const upcomingDate = item.upcoming_schedule_date || '-';

                // To seperate the number and word from the period
                const period = String(item.maintenance_period === null ? '' : item.maintenance_period)
                    .trim()
                    .replace(/^(\d+)\s*([a-zA-Z]).*$/, function (_, n, u) {
                        return n + ' ' + u.toUpperCase();
                    }) || '-';

                return `
                    <li class="kp-ms-item">
                        <a href="view_schedule.php?sch_id=${encodeURIComponent(item.sch_id)}&asset_id=${encodeURIComponent(assetId)}" class="kp-ms-link">
                            <!-- Left Icon, Upcoming Date (Primary) & Subcon (Secondary) -->
                            <div class="kp-ms-left">
                                <div class="kp-ms-type-icon">
                                    <ion-icon name="calendar-outline"></ion-icon>
                                </div>
                                <div class="kp-ms-content">
                                    <strong class="kp-ms-date-title">Upcoming: ${esc(upcomingDate)}</strong>
                                    <span class="kp-ms-subcon-sub">${esc(subcon)}</span>
                                </div>
                            </div>

                            <!-- Right Maintenance Period Pill -->
                            <div class="kp-ms-end">
                                <span class="kp-ms-period-badge">
                                    <ion-icon name="repeat-outline"></ion-icon>
                                    ${esc(period)}
                                </span>
                            </div>
                        </a>
                    </li>
                `;
            }).join('')}
            </ul>
        `;

        paginationContainer.innerHTML = renderPagination(totalPages);
    }

    function renderPagination(totalPages) {
        if (totalPages <= 1) return '';

        return `
            <nav class="kp-pagination" aria-label="Maintenance Schedule Pagination">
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

    // Pagination click
    $('#schedulePagination').on('click', '.kp-page-btn', function (e) {
        e.preventDefault();
        e.stopPropagation();

        if ($(this).prop('disabled')) return;

        const page = Number($(this).attr('data-page'));
        if (!page || page === currentPage) return;

        currentPage = page;
        renderSchedules();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    loadSchedules();
})();