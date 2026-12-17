(function () {
    let hideTimer = null;

    function ensureToastEl() {
        let el = document.getElementById('kpErrorNotification');
        if (el) return el;

        el = document.createElement('div');
        el.id = 'kpErrorNotification';
        el.className = 'kp-error-toast';
        el.setAttribute('role', 'alert');
        el.setAttribute('aria-live', 'assertive');
        el.innerHTML = `
            <span class="kp-error-toast-icon">
                <ion-icon name="alert-circle-outline"></ion-icon>
            </span>
            <span class="kp-error-toast-msg" id="kpErrorNotificationMsg"></span>
            <button type="button" class="kp-error-toast-close" aria-label="Close">&times;</button>
        `;

        el.querySelector('.kp-error-toast-close').addEventListener('click', hideErrorNotification);
        document.body.appendChild(el);
        return el;
    }

    function showErrorNotification(message, durationMs) {
        const el = ensureToastEl();
        const msgEl = document.getElementById('kpErrorNotificationMsg');
        if (msgEl) {
            msgEl.textContent = message || 'Something went wrong.';
        }

        if (hideTimer) {
            clearTimeout(hideTimer);
            hideTimer = null;
        }

        // Force reflow so re-triggering animates cleanly
        void el.offsetWidth;
        el.classList.add('is-visible');

        const timeout = typeof durationMs === 'number' ? durationMs : 4000;
        if (timeout > 0) {
            hideTimer = setTimeout(hideErrorNotification, timeout);
        }
    }

    function hideErrorNotification() {
        const el = document.getElementById('kpErrorNotification');
        if (el) {
            el.classList.remove('is-visible');
        }
        if (hideTimer) {
            clearTimeout(hideTimer);
            hideTimer = null;
        }
    }

    window.showErrorNotification = showErrorNotification;
    window.hideErrorNotification = hideErrorNotification;
})();
