/* QR scanner overlay for the dashboard "Scan QR Code" tile.
 * - Opens the rear camera with getUserMedia (needs HTTPS or localhost).
 * - Decodes with the native BarcodeDetector when available, else jsQR.
 * - QR text like "A_0230" -> asset_id "230" -> asset_details.php?asset_id=230
 */
(function () {
    'use strict';

    // ---------- Config ----------
    var ASSET_DETAILS_PAGE = 'asset_details.php';
    var FOUND_POPUP_MS     = 500;  // how long the "Found" popup shows up  
    var SCAN_INTERVAL_MS   = 120;   // ~8 decodes/second is plenty and saves battery
    var MAX_DECODE_WIDTH   = 640;   // downscale frames before decoding

    /**
     * QR codes look like "A_0230". The asset_id is the 4 digits after the
     * underscore with leading zeros stripped ("0230" -> "230").
     * Anything that doesn't match returns '' and is rejected by the scanner.
     */
    function parseAssetId(text) {
        var m = /^A+_(\d{4})$/.exec(String(text || '').trim());
        return m ? String(parseInt(m[1], 10)) : '';
    }

    // ---------- State ----------
    var overlay, video, canvas, ctx, statusEl, stream, detector;
    var running = false, lastScan = 0, rafId = 0, redirectTimer = 0, foundEl;

    function toast(msg) {
        if (typeof showErrorNotification === 'function') {
            showErrorNotification(msg);
            return;
        }
        var el = document.getElementById('kpToast');
        if (!el) { alert(msg); return; }
        el.textContent = msg;
        el.classList.add('show');
        setTimeout(function () { el.classList.remove('show'); }, 2500);
    }

    function buildOverlay() {
        if (overlay) return;
        overlay = document.createElement('div');
        overlay.className = 'kp-qr';
        overlay.hidden = true;
        overlay.innerHTML =
            '<video class="kp-qr-video" playsinline muted autoplay></video>' +
            '<div class="kp-qr-frame"><i></i><i></i><i></i><i></i><span class="kp-qr-line"></span></div>' +
            '<button type="button" class="kp-qr-close" aria-label="Close scanner">&times;</button>' +
            '<p class="kp-qr-status" role="status" aria-live="polite"></p>' +
            '<div class="kp-qr-found" role="alert" hidden>' +
                '<div class="kp-qr-found-icon">&#10003;</div>' +
                '<div class="kp-qr-found-text"></div>' +
            '</div>';
        document.body.appendChild(overlay);

        video    = overlay.querySelector('video');
        statusEl = overlay.querySelector('.kp-qr-status');
        foundEl  = overlay.querySelector('.kp-qr-found');
        canvas   = document.createElement('canvas');
        ctx      = canvas.getContext('2d', { willReadFrequently: true });

        overlay.querySelector('.kp-qr-close').addEventListener('click', closeScanner);
    }

    function setStatus(msg) { if (statusEl) statusEl.textContent = msg; }

    // ---------- Camera ----------
    function cameraErrorMessage(err) {
        switch (err && err.name) {
            case 'NotAllowedError':
            case 'SecurityError':
                return 'Camera permission denied. Allow camera access in your browser settings and try again.';
            case 'NotFoundError':
            case 'OverconstrainedError':
                return 'No camera found on this device.';
            case 'NotReadableError':
                return 'The camera is in use by another app.';
            default:
                return 'Unable to start the camera.';
        }
    }

    async function openScanner() {
        if (running) return;

        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            toast(window.isSecureContext
                ? 'This browser does not support camera access.'
                : 'Camera needs a secure (HTTPS) connection.');
            return;
        }

        buildOverlay();
        foundEl.hidden = true;
        overlay.hidden = false;
        document.body.classList.add('kp-qr-open');
        setStatus('Starting camera…');

        try {
            stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
                audio: false
            });
        } catch (err) {
            closeScanner();
            toast(cameraErrorMessage(err));
            return;
        }

        video.srcObject = stream;
        try { await video.play(); } catch (e) { /* autoplay handled by attributes */ }

        if ('BarcodeDetector' in window) {
            try { detector = new BarcodeDetector({ formats: ['qr_code'] }); } catch (e) { detector = null; }
        }

        running = true;
        setStatus('Point the camera at a QR code');
        rafId = requestAnimationFrame(tick);
    }

    function closeScanner() {
        running = false;
        clearTimeout(redirectTimer);
        cancelAnimationFrame(rafId);
        if (stream) {
            stream.getTracks().forEach(function (t) { t.stop(); });
            stream = null;
        }
        if (video) video.srcObject = null;
        if (overlay) overlay.hidden = true;
        document.body.classList.remove('kp-qr-open');
    }

    // ---------- Decode loop ----------
    async function decodeFrame() {
        var vw = video.videoWidth, vh = video.videoHeight;
        if (!vw || !vh) return '';

        if (detector) {
            try {
                var codes = await detector.detect(video);
                if (codes.length) return codes[0].rawValue || '';
                return '';
            } catch (e) { detector = null; /* fall back to jsQR */ }
        }

        if (typeof jsQR !== 'function') return '';
        var scale = Math.min(1, MAX_DECODE_WIDTH / vw);
        canvas.width = Math.round(vw * scale);
        canvas.height = Math.round(vh * scale);
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        var img = ctx.getImageData(0, 0, canvas.width, canvas.height);
        var res = jsQR(img.data, img.width, img.height, { inversionAttempts: 'dontInvert' });
        return res ? res.data : '';
    }

    async function tick(now) {
        if (!running) return;
        if (now - lastScan >= SCAN_INTERVAL_MS) {
            lastScan = now;
            var text = '';
            try { text = await decodeFrame(); } catch (e) { /* ignore frame errors */ }
            if (text && running) { handleResult(text); return; }
        }
        rafId = requestAnimationFrame(tick);
    }

    function handleResult(text) {
        var id = parseAssetId(text);
        if (!id) {
            // Unknown QR: tell the user, then keep scanning
            setStatus('Not an asset QR code. Try another.');
            if (navigator.vibrate) navigator.vibrate(120);
            setTimeout(function () { if (running) setStatus('Point the camera at a QR code'); }, 1800);
            rafId = requestAnimationFrame(tick);
            return;
        }
        // Success -> Stop decode, freeze camera image, show popup (2s), redirect
        running = false;
        cancelAnimationFrame(rafId);
        if (navigator.vibrate) navigator.vibrate(60);
        if (video) video.pause();
        setStatus('');
        foundEl.querySelector('.kp-qr-found-text').textContent = 'Found ' + String(text).trim();
        foundEl.hidden = false;

        redirectTimer = setTimeout(function () {
            closeScanner();
            window.location.href = ASSET_DETAILS_PAGE + '?asset_id=' + encodeURIComponent(id);
        }, FOUND_POPUP_MS);
    }

    // ---------- Wiring ----------
    document.addEventListener('click', function (e) {
        var tile = e.target.closest('[data-action="scan-qr"]');
        if (!tile) return;
        e.preventDefault();
        openScanner();
    });

    // Always release the camera if the page is hidden / navigated away
    document.addEventListener('visibilitychange', function () { if (document.hidden) closeScanner(); });
    window.addEventListener('pagehide', closeScanner);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeScanner(); });
})();