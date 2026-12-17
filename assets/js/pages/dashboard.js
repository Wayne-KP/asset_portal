(function () {
    const byId = (id) => document.getElementById(id);
    const userId = document.querySelector('.kp-app').dataset.userId || '';

    function esc(s) {
        return String(s ?? '').replace(/[&<>"']/g, c =>
            ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    }

    // ---------- Toast ----------
    let toastTimer;
    function toast(msg) {
        const el = byId('kpToast');
        el.textContent = msg;
        el.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => el.classList.remove('show'), 1800);
    }
    
    // ---------- View All / Show Less ----------
    const viewAll = byId('kpViewAll');
    if (viewAll) {
        let expanded = false;
        viewAll.addEventListener('click', () => { 
            expanded = !expanded;
            document.querySelectorAll('#kpSchedule .kp-extra').forEach((row) => { row.hidden = !expanded; });
            viewAll.textContent = expanded ? 'Show Less' : 'View All';
        });
    }

    // ---------- Asset API ----------
    function testAsset() {
        $.ajax({
            url: API_Asset + "/getAssetList",
            type: 'POST',
            contentType: 'application/json; charset=utf-8',
            data: JSON.stringify({ user_id: userId }),
            dataType: 'text',
            success: function (raw) {
                try {
                    var parsed = JSON.parse(raw);
                    $('#output').text(JSON.stringify(parsed, null, 2));
                    console.table(parsed.feedData);
                } catch (e) {
                    $('#output').text('Response is not valid JSON:\n\n' + raw);
                }
            },
            error: function (xhr, status, error) {
                show('AJAX failed: ' + status + ' ' + error + '\n\n' + xhr.responseText);
            }
        });
    }

    // ---------- Asset Maintenance API ----------
    function testAssetMaintenance() {
        $.ajax({
            url: API_Asset + "/getAssetMaintenance",
            type: 'POST',
            contentType: 'application/json; charset=utf-8',
            data: JSON.stringify({ user_id: userId }),
            success: function (raw) {
                try {
                    var parsed = JSON.parse(raw);
                    $('#output').text(JSON.stringify(parsed, null, 2));
                    console.table(parsed.feedData);
                } catch (e) {
                    $('#output').text('Response is not valid JSON:\n\n' + raw);
                }
            },
            error: function (xhr, status, error) {
                show('AJAX failed: ' + status + ' ' + error + '\n\n' + xhr.responseText);
            }
        });
    }

    // ---------- Upcoming Schedule ----------
    const typeIcon = { WO : 'calendar-outline', WR : 'construct-outline'};

    // Maintenance count for badge in WO and WR tiles
    function updateBadgesClass(items) {
        const counts = {};
        items.forEach(s => {
            counts[s.maintenance_type] = (counts[s.maintenance_type] || 0) + 1;
        });
        document.querySelectorAll('.kp-badge[data-type]').forEach(el => {
            const n = counts[el.dataset.type] || 0;
            el.textContent = n > 99 ? '99+' : n;
            el.hidden = n === 0;
        });
    }

    // Status Badge
    function statusBadgeClass(status) {
        const slug = String(status ?? '')
                        .trim()
                        .toLowerCase()
                        .replace(/[^a-z0-9]+/g, '-')
                        .replace(/^-+|-+$/g, '');
        return slug ? 'badge-' + slug : '';
    }

    function rowHtml(s) {
        const reflink = { 
            WO: `view_work_order.php?id=${encodeURIComponent(s.id || '')}`, 
            WR: `view_work_request.php?id=${encodeURIComponent(s.id || '')}`
        }
        
        return `
            <li class="kp-row">
                <a href="${reflink[s.maintenance_type]}" class="kp-row-link">
                    <span class="kp-row-icon">
                        <ion-icon name="${typeIcon[s.maintenance_type] || 'calendar-outline'}"></ion-icon>
                    </span>
                    <span class="kp-row-text">
                        <strong>${esc(s.no)}</strong>
                        <span>${esc(s.asset_name)}</span>
                        <span class="kp-when">${esc(s.schedule_date)}</span>
                    </span>
                    <span class="kp-pill ${statusBadgeClass(s.status)}">${esc(s.status)}</span>
                </a>
            </li>`;
    }
    
    function renderSchedule(items) {
        const list = byId('kpScheduleList');
        const viewAll = byId('kpViewAll');
        const visible = parseInt(byId('kpSchedule').dataset.visible, 10) || 3;
        const countEl = byId('kpScheduleCount');
        if (countEl) {
            const total = items.length;
            countEl.textContent = `(${total > 99 ? '99+' : total})`;
        }

        // Empty List
        if (!items.length) {
            list.innerHTML = '<li class="kp-row"><span class="kp-row-text">No Upcoming Schedule</span></li>';
            viewAll.hidden = true;
            return;
        }

        // ---------- View All / Show Less ----------
        if (viewAll) {
        viewAll.addEventListener('click', () => {
            const wrap = byId('kpExtraWrap');
            const scheduleEl = byId('kpSchedule');
            if (!wrap || !scheduleEl) return;

            const open = wrap.classList.toggle('open');
            viewAll.textContent = open ? 'Show Less' : 'View All';
            viewAll.setAttribute('aria-expanded', String(open));

            // Find the real scroll container (.kp-main, .kp-app, or documentElement)
            const scroller = [document.querySelector('.kp-main'), document.querySelector('.kp-app'), document.scrollingElement]
                .find(el => el && el.scrollHeight > el.clientHeight) || window;

            const headerOffset = 72; // Height of top blue bar + gap

            setTimeout(() => {
                if (open) {
                    const topPos = scheduleEl.offsetTop - headerOffset;
                    scroller.scrollTo({ top: Math.max(0, topPos), behavior: 'smooth' });
                } else {
                    scroller.scrollTo({ top: 0, behavior: 'smooth' });
                }
            }, 180); // Wait for .kp-extra-wrap expand animation so scroll room exists
        });
    }

        // Build Full HTML
        const firstHtml = items.slice(0, visible).map(rowHtml).join('');
        const rest = items.slice(visible);
        const extentHtml = rest.length 
                        ? `<li class="kp-extra-wrap" id="kpExtraWrap">
                                <div class="kp-extra-inner">
                                    <ul class="kp-extra-list">${rest.map(rowHtml).join('')}</ul>
                                </div>
                            </li>` 
                        : '';

        list.innerHTML = firstHtml + extentHtml;
        viewAll.textContent = 'View All';
        viewAll.setAttribute('area-expanded', false);
        viewAll.hidden = rest.length === 0;
    }

    async function loadSchedule() {
        const list = byId('kpScheduleList');
        list.innerHTML = '<li class="kp-row"><span class="kp-row-text">Loading...</span></li>';

        $.ajax({
            url: API_Asset + "/getAssetMaintenance",
            type: 'POST',
            contentType: 'application/json; charset=utf-8',
            data: JSON.stringify({ user_id: userId }),
            success: function (raw) {
                try {
                    const parsed = JSON.parse(raw);
                    const items = parsed.feedData || []; 
                    const activeItems = items.filter(item=>{
                        const status = String(item.status ?? '').trim().toLowerCase();
                        return !status.includes('complete');
                    });
                    renderSchedule(activeItems);
                    updateBadgesClass(activeItems);
                    } catch (err) {
                        console.error(err, raw);
                        list.innerHTML = '<li class="kp-row"><span class="kp-row-text">Failed to Load Schedule</span></li>';
                    }
            },
            error: function (xhr, status, error) {
                show('AJAX failed: ' + status + ' ' + error + '\n\n' + xhr.responseText);
            }
        });
    }
    loadSchedule();
})();