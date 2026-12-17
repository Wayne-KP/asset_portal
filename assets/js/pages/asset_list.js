(function () {
    const userId = $('.kp-app').data('userId') || '';

    function esc(s) {
        return String(s ?? '').replace(/[&<>"']/g, c =>
            ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    }

    let allAssets = [];
    let searchQuery = '';
    let currentPage = 1;
    const perPage = 4;

    // Active applied filters
    let selectedStatus = 'all';
    let selectedCategories = [];
    let selectedBrands = [];
    let selectedResidents = [];

    // ---------- Fetch Asset Data ----------
    function fetchAssets() {
        $('#assetList').html(`
            <div class="kp-asset-empty-state">
                <span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" style="width: 2rem; height: 2rem; border-width: 0.18em; border: 0.18em solid #cbd5e1; border-right-color: var(--kp-blue, #1f5fd6); border-radius: 50%; animation: kpAssetSpin .6s linear infinite; margin-bottom: 12px; display: inline-block;"></span>
                <div class="kp-asset-empty-text">Loading assets...</div>
            </div>
        `);

        $.ajax({
            url: API_Asset + "/getAssetList",
            type: "POST",
            contentType: 'application/json',
            data: JSON.stringify({ user_id: userId }),
            dataType: 'text',
            success: function (raw) {
                try {
                    const parsed = JSON.parse(raw);
                    allAssets = Array.isArray(parsed.feedData) ? parsed.feedData : [];
                    renderAssetList();
                } catch (err) {
                    console.error('Failed to parse asset data', err, raw);
                    $('#assetList').html('<div class="text-center text-danger py-4">Failed to load asset list.</div>');
                }
            },
            error: function (xhr, status, error) {
                console.error('API error fetching assets:', status, error);
                $('#assetList').html('<div class="text-center text-danger py-4">Error connecting to server.</div>');
            }
        });
    }

    // ---------- Render Asset List ----------
    function renderAssetList() {
        const $container = $('#assetList');
        if (!$container.length) return;

        const filtered = allAssets.filter(item => {
            // Status filter
            if (selectedStatus !== 'all') {
                const itemStatus = String(item.status || '').trim().toLowerCase();
                if (itemStatus !== selectedStatus.toLowerCase()) return false;
            }

            // Categories filter (multi-select)
            if (selectedCategories.length > 0) {
                const itemCat = String(item.category || '').trim();
                if (!selectedCategories.includes(itemCat)) return false;
            }

            // Brand filter (multi-select)
            if (selectedBrands.length > 0) {
                const itemBrand = String(item.brand || '').trim();
                if (!selectedBrands.includes(itemBrand)) return false;
            }

            // Resident / Location filter (multi-select)
            if (selectedResidents.length > 0) {
                const itemRes = String(item.resident || '').trim();
                if (!selectedResidents.includes(itemRes)) return false;
            }

            // Search query filter
            if (searchQuery) {
                const name = String(item.asset_name || '').toLowerCase();
                const resident = String(item.resident || '').toLowerCase();
                const cat = String(item.category || '').toLowerCase();
                const brand = String(item.brand || '').toLowerCase();

                const match = name.includes(searchQuery) ||
                              resident.includes(searchQuery) ||
                              cat.includes(searchQuery) ||
                              brand.includes(searchQuery);
                if (!match) return false;
            }

            return true;
        });

        if (!filtered.length) {
            $container.html(`
                <div class="kp-asset-empty-state">
                    <ion-icon name="cube-outline" class="kp-asset-empty-icon"></ion-icon>
                    <div class="kp-asset-empty-text">No assets found.</div>
                </div>
            `);
            $('#assetPagination').html('');
            return;
        }

        const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
        if (currentPage > totalPages) currentPage = totalPages;

        const startIdx = (currentPage - 1) * perPage;
        const pageItems = filtered.slice(startIdx, startIdx + perPage);

        let html = '';
        pageItems.forEach(asset => {
            const id = asset.id || 'N/A';
            const name = asset.asset_name || 'Unnamed Asset';
            const category = asset.category || 'N/A';
            const brand = asset.brand || 'N/A';
            const resident = String(asset.resident || '').trim();
            const status = asset.status || 'N/A';

            html += `
                <a href="asset_details.php?asset_id=${encodeURIComponent(id)}" class="kp-asset-item" data-id="${esc(id)}">
                    <div class="kp-asset-icon">
                        <ion-icon name="cube-outline"></ion-icon>
                    </div>
                    <div class="kp-asset-details">
                        <h4 class="kp-asset-title">${esc(name)}</h4>
                        ${brand && brand !== 'N/A' ? `<span class="kp-asset-brand">${esc(category)} &bull; ${esc(brand)}</span>` : `<span class="kp-asset-brand">${esc(category)}</span>`}
                        ${resident && resident !== 'N/A' ? `
                            <div class="kp-asset-resident">
                                <ion-icon name="location-outline"></ion-icon>
                                <span>${esc(resident)}</span>
                            </div>
                        ` : ''}
                    </div>
                    ${status && status !== 'N/A' ? `
                        <span class="kp-asset-status ${statusClass(status)}">
                            ${esc(status)}
                        </span>
                    ` : ''}
                </a>
            `;
        });

        $container.html(html);
        $('#assetPagination').html(renderPagination(totalPages));
    }

    function renderPagination(totalPages) {
        if (totalPages <= 1) return '';

        return `
            <nav class="kp-pagination" aria-label="Asset List Pagination">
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

    $(document).on('click', '#assetPagination .kp-page-btn', function () {
        if (this.disabled) return;
        const page = parseInt($(this).data('page'), 10);
        if (!isNaN(page) && page >= 1) {
            currentPage = page;
            renderAssetList();
        }
    });

    // ---------- Filter Overlay Sheet (Slide-up) ----------
    function openFilterModal() {
        const $overlay = $('#assetFilterOverlay');
        if (!$overlay.length) return;

        renderModalFilterControls();

        $overlay.css('display', 'flex');
        void $overlay[0].offsetWidth;
        $overlay.addClass('is-open');
        $('body').css('overflow', 'hidden');
    }

    function closeFilterModal() {
        const $overlay = $('#assetFilterOverlay');
        if (!$overlay.length) return;
        $overlay.removeClass('is-open');
        setTimeout(() => {
            $overlay.hide();
            $('body').css('overflow', '');
        }, 250);
    }

    function updateFilterBtnActiveState() {
        const hasActiveFilter = 
            selectedStatus !== 'all' || 
            selectedCategories.length > 0 || 
            selectedBrands.length > 0 || 
            selectedResidents.length > 0;
        $('#assetFilterBtn').toggleClass('is-active', hasActiveFilter);
    }

    function renderModalFilterControls() {
        // Status pills
        $('#filterStatusGroup .kp-filter-pill').each(function () {
            const st = $(this).data('status');
            $(this).toggleClass('is-active', st === selectedStatus);
        });

        // Aggregate Categories with counts
        const catMap = {};
        allAssets.forEach(a => {
            const c = String(a.category || a.category_name || '').trim();
            if (c && c !== 'N/A') {
                catMap[c] = (catMap[c] || 0) + 1;
            }
        });

        let catHtml = '';
        Object.keys(catMap).sort().forEach(cat => {
            const isChecked = selectedCategories.includes(cat);
            catHtml += `
                <label class="kp-check-item">
                    <input type="checkbox" name="filterCat" value="${esc(cat)}" ${isChecked ? 'checked' : ''}>
                    <span class="kp-custom-checkbox">
                        <ion-icon name="checkmark-outline"></ion-icon>
                    </span>
                    <span class="kp-check-label">${esc(cat)}</span>
                    <span class="kp-check-count">(${catMap[cat]})</span>
                </label>
            `;
        });
        $('#filterCategoryList').html(catHtml || '<div style="color:#94a3b8; font-size:13px;">No categories available</div>');

        // Aggregate Brands with counts
        const brandMap = {};
        allAssets.forEach(a => {
            const b = String(a.brand || '').trim();
            if (b && b !== 'N/A') {
                brandMap[b] = (brandMap[b] || 0) + 1;
            }
        });

        let brandHtml = '';
        Object.keys(brandMap).sort().forEach(brand => {
            const isChecked = selectedBrands.includes(brand);
            brandHtml += `
                <label class="kp-check-item">
                    <input type="checkbox" name="filterBrand" value="${esc(brand)}" ${isChecked ? 'checked' : ''}>
                    <span class="kp-custom-checkbox">
                        <ion-icon name="checkmark-outline"></ion-icon>
                    </span>
                    <span class="kp-check-label">${esc(brand)}</span>
                    <span class="kp-check-count">(${brandMap[brand]})</span>
                </label>
            `;
        });
        $('#filterBrandList').html(brandHtml || '<div style="color:#94a3b8; font-size:13px;">No brands available</div>');
        
        // Aggregate Residents / Locations with counts
        const resMap = {};
        allAssets.forEach(a => {
            const r = String(a.resident || a.location || '').trim();
            if (r && r !== 'N/A') {
                resMap[r] = (resMap[r] || 0) + 1;
            }
        });

        let resHtml = '';
        Object.keys(resMap).sort().forEach(res => {
            const isChecked = selectedResidents.includes(res);
            resHtml += `
                <label class="kp-check-item">
                    <input type="checkbox" name="filterRes" value="${esc(res)}" ${isChecked ? 'checked' : ''}>
                    <span class="kp-custom-checkbox">
                        <ion-icon name="checkmark-outline"></ion-icon>
                    </span>
                    <span class="kp-check-label">${esc(res)}</span>
                    <span class="kp-check-count">(${resMap[res]})</span>
                </label>
            `;
        });
        $('#filterResidentList').html(resHtml || '<div style="color:#94a3b8; font-size:13px;">No locations available</div>');
    }

    // ---------- Event Listeners ----------

    // Search Input
    $('#assetSearchInput').on('input', function () {
        searchQuery = this.value.trim().toLowerCase();
        $('#assetSearchClear').toggle(Boolean(searchQuery));
        renderAssetList();
    });

    // Search Clear
    $('#assetSearchClear').on('click', function () {
        $('#assetSearchInput').val('').focus();
        searchQuery = '';
        $(this).hide();
        renderAssetList();
    });

    // Filter Button click (open sheet)
    $('#assetFilterBtn').on('click', openFilterModal);

    // Modal Close
    $('#assetFilterClose').on('click', closeFilterModal);

    // Overlay outside click
    $('#assetFilterOverlay').on('click', function (e) {
        if (e.target.id === 'assetFilterOverlay') {
            closeFilterModal();
        }
    });

    // Toggle collapsible sections
    $(document).on('click', '.kp-section-toggle', function () {
        const $toggle = $(this);
        $toggle.toggleClass('is-collapsed');
        $toggle.next('.kp-checkbox-list').stop(true, true).slideToggle(180);
    });

    // Reset filters
    $('#assetFilterReset, #assetFilterClose').on('click', function () {
        selectedStatus = 'all';
        selectedCategories = [];
        selectedBrands = [];
        selectedResidents = [];
        updateFilterBtnActiveState();
        renderModalFilterControls();
        renderAssetList();
    });

    // Apply / Done button
    $('#assetFilterApply').on('click', function () {
        closeFilterModal();
    });

    // Modal Status Pill Click (Immediate filter)
    $(document).on('click', '#filterStatusGroup .kp-filter-pill', function () {
        $('#filterStatusGroup .kp-filter-pill').removeClass('is-active');
        $(this).addClass('is-active');
        selectedStatus = $(this).attr('data-status') || 'all';
        updateFilterBtnActiveState();
        renderAssetList();
    });

    // Modal Category Checkbox Change (Immediate filter)
    $(document).on('change', 'input[name="filterCat"]', function () {
        const val = this.value;
        if (this.checked) {
            if (!selectedCategories.includes(val)) selectedCategories.push(val);
        } else {
            selectedCategories = selectedCategories.filter(c => c !== val);
        }
        updateFilterBtnActiveState();
        renderAssetList();
    });

    // Modal Brand Checkbox Change (Immediate filter)
    $(document).on('change', 'input[name="filterBrand"]', function () {
        const val = this.value;
        if (this.checked) {
            if (!selectedBrands.includes(val)) selectedBrands.push(val);
        } else {
            selectedBrands = selectedBrands.filter(c => c !== val);
        }
        updateFilterBtnActiveState();
        renderAssetList();
    });

    // Modal Resident Checkbox Change (Immediate filter)
    $(document).on('change', 'input[name="filterRes"]', function () {
        const val = this.value;
        if (this.checked) {
            if (!selectedResidents.includes(val)) selectedResidents.push(val);
        } else {
            selectedResidents = selectedResidents.filter(r => r !== val);
        }
        updateFilterBtnActiveState();
        renderAssetList();
    });

    // ---------- Helper Function: Status Badge Class ----------
    function statusClass(status) {
        const s = String(status || '').trim().toLowerCase();
        if (s === 'occupy') return 'kp-status-occupy';
        if (s === 'damaged') return 'kp-status-damaged';
        if (s === 'standby') return 'kp-status-standby';
        if (s === 'dispose') return 'kp-status-dispose';
        return 'kp-status-default';
    }

    // Header Back Button
    $('.goBack').off('click').on('click', function (e) {
        e.preventDefault();
        window.location.href = 'dashboard.php';
    });

    fetchAssets();
})();
