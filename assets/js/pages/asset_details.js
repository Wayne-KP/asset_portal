(function () {    
    const userId = $('.kp-app').data('userId') || '';

    function esc(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }

    // ----- Extract Asset ID from URL -----
    const urlParams = new URLSearchParams(window.location.search);
    const assetIdNo = urlParams.get('asset_id') || '';

    // ----- AJAX to fetch asset details by the id -----
    function fetchAssetDetails(id) {
        $.ajax({
            url: API_Asset + '/findAssetById',
            type: 'POST',
            contentType: 'application/json',
            data: JSON.stringify({ asset_id: id }),
            dataType: 'json',
            success: function (res) {
                if (res.error) {
                    showErrorNotification(res.error.text || 'Failed to load asset');
                    return;
                }

                if (res.feedData) {
                    renderAssetDetails(res.feedData);
                }
            },
            error: function (xhr, status, err) {
                showErrorNotification('Something went wrong. Please try again.');
            }
        });
    }

    function renderAssetDetails(asset) {
        const defaultIcon = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%233b5bdb' stroke-width='1.8'%3E%3Cpath d='M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z'/%3E%3Cpolyline points='3.27 6.96 12 12.01 20.73 6.96'/%3E%3Cline x1='12' y1='22.08' x2='12' y2='12'/%3E%3C/svg%3E";
        $('#assetImage').attr({
            src: asset.photo || defaultIcon,
            alt: asset.asset_name || 'Asset Image'
        });
        $('#assetName').text(asset.asset_name || 'N/A');
        
        // Status Badge
        const statusText = (asset.status || 'N/A').trim();
        const statusKey = statusText.toLowerCase();
        const $badge = $('#assetStatusBadge');

        $badge
            .text(statusText)
            .removeClass('is-standby is-occupy is-damaged is-dispose');

        if (statusKey === 'standby') {
            $badge.addClass('is-standby');
        } else if (statusKey === 'occupy') {
            $badge.addClass('is-occupy');
        } else if (statusKey === 'damaged') {
            $badge.addClass('is-damaged');
        } else if (statusKey === 'dispose') {
            $badge.addClass('is-dispose');
        }

        $('#assetSN').text(asset.sn || 'N/A');
        $('#assetCategory').text(asset.category || 'N/A');
        $('#assetBrand').text(asset.brand || 'N/A');
        $('#assetModel').text(asset.model_name || 'N/A');
        $('#assetSupplier').text(asset.supplier || 'N/A');

        // Location
        if (asset.location) {
            const formattedLocation = esc(asset.location).replace(
                /\s*\(([^()]+)\)\s*$/,
                '<br><span>($1)</span>'
            );
            $('#assetLocation').html(formattedLocation);
        } else {
            $('#assetLocation').text('N/A');
        }

        $('#assetWarranty').text(asset.warranty || 'N/A');
        $('#assetNextService').text(asset.next_service_date || 'N/A');
        $('#assetDesc').text(asset.description || 'N/A');

        // Make Report Breakdown grey and unclickable if status is Dispose
        const isDispose = statusKey === 'dispose';
        $('#btnReportBreakdown')
            .toggleClass('is-disabled', isDispose)
            .attr('aria-disabled', isDispose ? 'true' : 'false')
            .attr('tabindex', isDispose ? '-1' : '0');
    }
    

    fetchAssetDetails(assetIdNo);
})();
