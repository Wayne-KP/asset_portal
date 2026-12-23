(function () {

    // ----- Extract Schedule ID & Asset ID from URL -----
    const urlParams = new URLSearchParams(window.location.search);
    const scheduleId = Number(urlParams.get('sch_id')) || 0;
    const assetId = Number(urlParams.get('asset_id')) || 0;

    function esc(s) {
        return String(s === null ? '' : s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }

    function showError(msg) {
        $('#scheduleSummaryCard').hide();
        $('#checklistCard').hide();
        $('#scheduleErrorMsg').text(msg);
        $('#scheduleError').show();
    }

    if (scheduleId <= 0) {
        showError('Invalid or missing Schedule ID.');
        return;
    }

    if (assetId > 0) {
        // ----- AJAX to fetch asset details by assetId -----
        $.ajax({
            url: API_Asset + '/findAssetById',
            method: 'POST',
            contentType: 'application/json',
            data: JSON.stringify({ asset_id: assetId }),
            dataType: 'json',
            success: function (res) {
                const asset = Array.isArray(res.feedData) ? res.feedData[0] : res.feedData;
                if (asset) {
                    $('#summaryTitle').text(asset.asset_name || '-');
                    $('#summarySubcon').text(asset.sn || '-');
                    $('#summaryPeriod').text(asset.location || '-');
                    $('#scheduleSummaryCard').show();
                } else {
                    $('#scheduleSummaryCard').hide();
                }
            },
            error: function () {
                $('#scheduleSummaryCard').hide();
            }
        });
    } else {
        $('#scheduleSummaryCard').hide();
    }

    $.ajax({
        // ----- AJAX to fetch related schedule checklist by schedule ID -----
        url: API_Asset + '/findAllWoScheduleChecklistByScheduleId',
        method: 'POST',
        contentType: 'application/json',
        data: JSON.stringify({ sch_id: scheduleId }),
        dataType: 'json',
        success: function (res) {
            if (res.error) {
                showError(res.error.text || 'Error loading schedule checklist.');
                return;
            }

            const items = Array.isArray(res.feedData) ? res.feedData : [];
            $('#checklistCount').text(`${items.length} Item${items.length === 1 ? '' : 's'}`);

            if (!items.length) {
                $('#checklistContainer').html('<p class="text-center text-muted py-4">No checklist items found.</p>');
                return;
            }

            const html = `
                <ul class="kp-sch-checklist">
                    ${items.map((item, idx) => `
                        <li class="kp-sch-checklist-item">
                            <span class="kp-sch-checklist-num">${idx + 1}</span>
                            <span class="kp-sch-checklist-text">${esc(item.checklist_item)}</span>
                        </li>
                    `).join('')}
                </ul>
            `;
            $('#checklistContainer').html(html);
        },
        error: function () {
            showError('Failed to load schedule checklist.');
        }
    });
})();