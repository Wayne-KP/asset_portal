(function(){

    // ----- Extract Work Order / Request ID from URL -----
    const urlParams = new URLSearchParams (window.location.search);
    const wrNo = urlParams.get('id') || '';

     // ----- AJAX Load Work Details -----
    $.ajax({
        url: API_Asset + "/findAssetMaintenanceById",
        type: 'POST',
        contentType: 'application/json; charset=utf-8',
        data: JSON.stringify({ am_id: wrNo }),
        success: function (raw) {
            try {
                const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
                const item = parsed.feedData || ''; 
                const ref_no = item.no || 'N/A';
                const asset_name = item.asset_name || 'N/A';
                const complete_date = item.completion_date || 'N/A';
                const remark = item.remark || 'N/A';
                const isWO = String(item.maintenance_type || '').toUpperCase() === 'WO' || ref_no.startsWith('WO');

                $('.kp-detail-req-no').text(ref_no);
                $('.kp-detail-asset').text(asset_name);
                $('.kp-detail-date').text(complete_date);
                $('.kp-detail-remarks').text(remark);

                if (isWO) {
                    $('.kp-success-title').text('Work Order Completed!');
                    $('.kp-details-list li:first-child .kp-label').text('Order No.:');
                    $('.kp-back-btn').attr('href', 'my_work_order.php').html(`
                        <ion-icon name="arrow-back-outline"></ion-icon>
                        <span>Back to My Work Orders</span>
                    `);
                    $('.kp-title').text('Work Order');
                }
            } catch (err) {
                showErrorNotification('Unable to connect to the server. Please try again.');
            }
        },
        error: function (xhr, status, error) {
            showErrorNotification('Unable to connect to the server. Please try again.');
        }
    });
})();