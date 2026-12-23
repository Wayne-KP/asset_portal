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

(function () {
    let successTimer = null;

    function ensureSuccessEl() {
        let el = document.getElementById('kpSuccessNotification');
        if (el) return el;

        el = document.createElement('div');
        el.id = 'kpSuccessNotification';
        el.className = 'kp-success-toast';
        el.setAttribute('role', 'status');
        el.setAttribute('aria-live', 'polite');
        el.innerHTML = `
            <span class="kp-success-toast-icon">
                <ion-icon name="checkmark-circle-outline"></ion-icon>
            </span>
            <span class="kp-success-toast-msg" id="kpSuccessNotificationMsg"></span>
            <button type="button" class="kp-success-toast-close" aria-label="Close">&times;</button>
        `;

        el.querySelector('.kp-success-toast-close').addEventListener('click', hideSuccessNotification);
        document.body.appendChild(el);
        return el;
    }

    function showSuccessNotification(message, durationMs) {
        const el = ensureSuccessEl();
        const msgEl = document.getElementById('kpSuccessNotificationMsg');
        if (msgEl) {
            msgEl.textContent = message || 'Success!';
        }

        if (successTimer) {
            clearTimeout(successTimer);
            successTimer = null;
        }

        void el.offsetWidth;
        el.classList.add('is-visible');

        const timeout = typeof durationMs === 'number' ? durationMs : 3000;
        if (timeout > 0) {
            successTimer = setTimeout(hideSuccessNotification, timeout);
        }
    }

    function hideSuccessNotification() {
        const el = document.getElementById('kpSuccessNotification');
        if (el) {
            el.classList.remove('is-visible');
        }
        if (successTimer) {
            clearTimeout(successTimer);
            successTimer = null;
        }
    }

    window.showSuccessNotification = showSuccessNotification;
    window.hideSuccessNotification = hideSuccessNotification;
})();
