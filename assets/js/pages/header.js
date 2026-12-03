// ---------- Hamburger Menu ----------
document.addEventListener('DOMContentLoaded', function () {

    const byId = (id) => document.getElementById(id);

    const btn = byId('kpMenuBtn');
    const menu = byId('kpMenu');
    const scrim = byId('kpScrim');

    function setMenu(open) {
        menu.classList.toggle('is-open', open);
        scrim.classList.toggle('is-open', open);
        btn.setAttribute('aria-expanded', String(open));
    }
    btn.addEventListener('click', () => {
        const isOpen = menu.classList.contains('is-open');
        setMenu(!isOpen);
    });
    scrim.addEventListener('click', () => setMenu(false));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
});
