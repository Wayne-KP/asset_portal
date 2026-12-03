(function () {
    const byId = (id) => document.getElementById(id);
    const userId = document.querySelector('.kp-app').dataset.userId || '';
    const container = byId('workRequestList');

    function esc(s) {
        return String(s ?? '').replace(/[&<>"']/g, c =>
            ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    };

    let allRequests = [];
    let currentFilter = "all";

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

    // ---------- Render work requests ----------
    function renderWRList(){
        if(!container){
            return;
        }

        // Sort Complete Work Request by completion date
        const sortedRequests = [...allRequests].sort((a, b) => {
            const isAComplete = String(a.status ?? '').toLowerCase().includes('complete');
            const isBComplete = String(b.status ?? '').toLowerCase().includes('complete');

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

            const itemStatus = String(item.status ?? '').trim().toLowerCase();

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
            return;
        }

        container.innerHTML = `
            <ul class="kp-list" style="list-style: none; padding: 0; margin: 0; background: transparent; box-shadow: none; border:none;">
            ${filtered.map(item => {
                const priority = item.priority || 'High'; // default or item.priority
                const prioritySlug = String(priority).toLowerCase();
                const isComplete = String(item.status ?? '').toLowerCase().includes('complete');
                const displayDate = isComplete 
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
    };

    function statusBadgeClass(status) {
        const slug = String(status ?? '')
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
