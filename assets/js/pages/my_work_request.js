(function () {
    const byId = (id) => document.getElementById(id);
    const userId = document.querySelector('.kp-app').dataset.userId || '';
    const container = byId('workRequestList');

    function esc(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }

    let allRequests = [];
    let currentFilter = "all";
    let currentPage = 1;
    const perPage = 5;
    const paginationContainer = byId('workRequestPagination');

    // ---------- Fetch API data ----------
    function fetchWorkRequests() {
        if (container) {
            container.innerHTML = '<div class="text-center py-4" style="color: var(--kp-muted, #888);">Loading...</div>';
        }

        $.ajax({
            url: API_Asset + "/getAssetMaintenance",
            type: "POST",
            contentType: 'application/json',
            data: JSON.stringify({user_id: userId}),
            dataType: 'text',
            success: function(raw){
                try{
                    var parsed = JSON.parse(raw);
                    const items = Array.isArray(parsed.feedData) ? parsed.feedData : [];
                    allRequests = items.filter(i => i.maintenance_type === 'WR');
                    renderWRList();
                }catch(err){
                    if (container) {
                        container.innerHTML = '<div class="text-center text-danger py-4">Failed to load data.</div>';
                    }
                }
            },
            error: function(error){
                if(container){
                    container.innerHTML = '<div class="text-center text-danger py-4">Error connecting to server.</div>';
                }
            } 
        })
    };

    // ---------- Render work requests ----------
    function renderWRList(){
        if(!container){
            return;
        }

        // Sort Complete Work Request by completion date
        const sortedRequests = [...allRequests].sort((a, b) => {
            const isAComplete = String(a.status === null ? '' : a.status).toLowerCase().includes('complete');
            const isBComplete = String(b.status === null ? '' : b.status).toLowerCase().includes('complete');

            // If both are complete, sort by completion date descending
            if (isAComplete && isBComplete) {
                const dateA = new Date(a.completion_date || a.schedule_date || 0);
                const dateB = new Date(b.completion_date || b.schedule_date || 0);
                return dateB - dateA; // Latest first
            }
            
            return 0;
        });

        // Filter the items
        const filtered = sortedRequests.filter(item => {
            if(currentFilter === 'all') return true;

            const itemStatus = String(item.status === null ? '' : item.status).trim().toLowerCase();

            if(currentFilter === 'open') return itemStatus === 'open';

            if(currentFilter === 'in progress') return itemStatus.includes('progress');

            if(currentFilter === 'complete') return itemStatus.includes('complete');
        })

        if(!filtered.length){
            container.innerHTML = `
                <div class="text-center text-muted py-5" style="color: var(--kp-muted, #888);">
                    No work requests found.
                </div>
            `;
            if (paginationContainer) paginationContainer.innerHTML = '';
            return;
        }

        const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
        if (currentPage > totalPages) currentPage = totalPages;

        const startIdx = (currentPage - 1) * perPage;
        const pageItems = filtered.slice(startIdx, startIdx + perPage);

        container.innerHTML = `
            <ul class="kp-list" style="list-style: none; padding: 0; margin: 0; background: transparent; box-shadow: none; border:none;">
            ${pageItems.map(item => {
                const priority = item.priority || 'High'; // default or item.priority
                const prioritySlug = String(priority).toLowerCase();
                const isComplete = String(item.status === null ? '' : item.status).toLowerCase().includes('complete');                const displayDate = isComplete 
                    ? (item.completion_date || item.schedule_date || '') 
                    : (item.schedule_date || '');
                return `
                    <li class="wr-item ${statusBadgeClass(item.status)}">
                        <a href="view_work_request.php?id=${encodeURIComponent(item.id)}" class="wr-link">
                            <!-- Left Details -->
                            <div class="wr-content">
                                <strong class="wr-no">${esc(item.no || 'WR')}</strong>
                                <span class="wr-asset">${esc(item.asset_name || '-')}</span>
                                <span class="wr-date">${esc(displayDate)}</span>
                            </div>
                            <!-- Right Badges -->
                            <div class="wr-end">
                                <div class="wr-badges">
                                    <span class="kp-status ${statusBadgeClass(item.status)}">${esc(item.status)}</span>
                                    <span class="kp-priority priority-${prioritySlug}">${esc(priority)}</span>
                                </div>
                            </div>
                        </a>
                    </li>
                `;
            }).join('')}
            </ul>
        `;

        if (paginationContainer) {
            paginationContainer.innerHTML = renderPagination(totalPages);
        }
    };

    function renderPagination(totalPages) {
        if (totalPages <= 1) return '';

        return `
            <nav class="kp-pagination" aria-label="Work Request Pagination">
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

    if (paginationContainer) {
        paginationContainer.addEventListener('click', function (e) {
            const btn = e.target.closest('.kp-page-btn');
            if (!btn || btn.disabled) return;
            const page = parseInt(btn.dataset.page, 10);
            if (!isNaN(page) && page >= 1) {
                currentPage = page;
                renderWRList();
            }
        });
    }

    function statusBadgeClass(status) {
        const slug = String(status === null ? '' : status)
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-');

        if (slug.includes('complete')) return 'badge-complete';
        if (slug.includes('progress')) return 'badge-in-progress';
        if (slug.includes('open')) return 'badge-open';
        return slug ? 'badge-' + slug : '';
    }

    // ---------- Filter button click handlers ----------
    document.querySelectorAll('.kp-filter-btn').forEach(btn => {
        btn.addEventListener('click', function () {
            // Toggle active button
            document.querySelectorAll('.kp-filter-btn').forEach(b => b.classList.remove('is-active'));
            this.classList.add('is-active');
            currentFilter = this.dataset.filter;
            currentPage = 1;
            renderWRList();
        });
    });

    // ---------- Header Back Button Handler ----------
    $('.goBack').off('click').on('click', function (e) {
        e.preventDefault();
        window.location.href = 'dashboard.php';
    });

    fetchWorkRequests();
})();
