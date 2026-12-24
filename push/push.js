// Asks permission in a popup, gets this device's token from Firebase, and saves it on the server.
$(function () {
    if (!('serviceWorker' in navigator) || !('Notification' in window) || !window.firebase) return;
    if (Notification.permission === 'denied') return;

    firebase.initializeApp(AP.fcmConfig);
    var messaging = firebase.messaging();
    
    // Page is open and in front: Firebase passes the message here instead of showing it.
    messaging.onMessage(function (payload) {
        var n    = payload.notification || {};
        var link = (payload.data && payload.data.url) || '';
        var note = new Notification(n.title || 'Asset', { body: n.body || '' });

        note.onclick = function () {
            if (link) window.open(link);
            note.close();
        };
    });

    // register() returns before the worker is ready. Wait until it is active.
    function waitUntilActive(registration) {
        return new Promise(function (resolve) {
            var worker = registration.installing || registration.waiting || registration.active;

            if (worker.state === 'activated') {
                resolve(registration);
                return;
            }
            worker.addEventListener('statechange', function () {
                if (worker.state === 'activated') resolve(registration);
            });
        });
    }

    function saveToken() {
        var swUrl = AP.pushSwUrl + '?cfg=' + encodeURIComponent(JSON.stringify(AP.fcmConfig));

        return navigator.serviceWorker.register(swUrl).then(waitUntilActive).then(function (registration) {
            return messaging.getToken({ vapidKey: AP.fcmVapidKey, serviceWorkerRegistration: registration });
        }).then(function (token) {
            if (!token) throw new Error('No token');
            return $.post('push/ajax.php', {
                action: 'saveDevice',
                token: token,
                platform: 'web'
            });
        });
    }

    // Already allowed: quietly save again, in case the token changed.
    if (Notification.permission === 'granted') {
        saveToken();
        return;
    }

    // Ask the user with a standard prompt
    if (confirm('Get notified when a work request is assigned or needs your action. Enable notifications?')) {
        Notification.requestPermission().then(function (permission) {
            if (permission !== 'granted') return;
            saveToken().then(function () {
                if (typeof showSuccessNotification === 'function') {
                    showSuccessNotification('Notifications enabled.');
                }
            }, function () {
                if (typeof showErrorNotification === 'function') {
                    showErrorNotification('Could not enable notifications.');
                }
            });
        });
    }
});