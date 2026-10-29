// Shared helpers: include on every page.

function showLoading() {
    $('#loadingOverlay').removeClass('d-none');
}

function hideLoading() {
    $('#loadingOverlay').addClass('d-none');
}

function hideMiniAlert() {
    $("#miniAlert").removeClass("show");
}

function toggleDrawer() {
    document.body.classList.toggle('kp-drawer-open');
}