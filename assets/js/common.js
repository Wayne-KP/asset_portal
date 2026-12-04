// Shared helpers: include on every page.

function showLoading() {
    $('#loadingOverlay').removeClass('d-none');
}

function hideLoading() {
    $('#loadingOverlay').addClass('d-none');
}

function hideMiniAlert() {
    const alert = $("#miniAlert");
    alert.addClass("fade-out");
    setTimeout(function() {
        alert.removeClass("show fade-out");
    }, 250);
}

function toggleDrawer() {
    document.body.classList.toggle('kp-drawer-open');
}