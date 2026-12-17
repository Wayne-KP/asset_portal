(function () {
    const byId = (id) => document.getElementById(id);
    const userId = document.querySelector('.kp-app').dataset.userId || '';
    const container = byId('workOrderList');

    function esc(s) {
        return String(s ?? '').replace(/[&<>"']/g, c =>
            ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    };

    let allOrders = [];
    let currentFilter = "all";
    let currentPage = 1;
    const perPage = 5;
    const paginationContainer = byId('workOrderPagination');

    // ---------- Fetch API data ----------
    function fetchWorkOrders() {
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
                    allOrders = items.filter(i => i.maintenance_type === 'WO');
                    renderWOList();
                }catch(err){
                    console.error('Failed to parse response', err);
                    if (container) {
                        container.innerHTML = '<div class="text-center text-danger py-4">Failed to load data.</div>';
                    }
                }
            },
            error: function(error){
                console.error('API error: ', error);
                if(container){
                    container.innerHTML = '<div class="text-center text-danger py-4">Error connecting to server.</div>';
                }
            } 
        })
    };

    // ---------- Render work orders ----------
    function renderWOList(){
        if(!container){
            return;
        }

        // Filter the items
        const filtered = allOrders.filter(item => {
            if(currentFilter === 'all') return true;

            const itemStatus = String(item.status ?? '').trim().toLowerCase();

            if(currentFilter === 'open') return itemStatus === 'open';

            if(currentFilter === 'complete') return itemStatus.includes('complete');
        })

        if(!filtered.length){
            container.innerHTML = `
                <div class="text-center text-muted py-5" style="color: var(--kp-muted, #888);">
                    No work orders found.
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
                const isComplete = String(item.status ?? '').toLowerCase().includes('complete');
                const displayDate = isComplete 
                    ? (item.completion_date || item.schedule_date || '') 
                    : (item.schedule_date || '');
                return `
                    <li class="wo-item ${statusBadgeClass(item.status)}">
                        <a href="view_work_order.php?id=${encodeURIComponent(item.id)}" class="wo-link">
                            <!-- Left Details -->
                            <div class="wo-content">
                                <strong class="wo-no">${esc(item.no || 'WO')}</strong>
                                <span class="wo-asset">${esc(item.asset_name || '-')}</span>
                                <span class="wo-date">${esc(displayDate)}</span>
                            </div>
                            <!-- Right Badges -->
                            <div class="wo-end">
                                <div class="wo-badges">
                                    <span class="kp-status ${statusBadgeClass(item.status)}">${esc(item.status)}</span>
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
            <nav class="kp-pagination" aria-label="Work Order Pagination">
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
                renderWOList();
            }
        });
    }

    function statusBadgeClass(status) {
        const slug = String(status ?? '')
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-');
            
        if (slug.includes('complete')) return 'badge-complete';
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
            renderWOList();
        });
    });

    fetchWorkOrders();
})();