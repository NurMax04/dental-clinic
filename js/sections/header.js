(function () {
  'use strict';

  const { $, $$, rafThrottle } = window.Dent;

  function initHeader() {
    const header = $('[data-header]');
    if (!header) return;

    const burger = $('[data-burger]', header);
    const nav = $('[data-nav]', header);
    const links = $$('.nav__link', header);

    /* --- фон при прокрутке и скрытие при прокрутке вниз --- */
    let lastY = window.scrollY;
    const onScroll = rafThrottle(() => {
      const y = window.scrollY;
      header.classList.toggle('is-scrolled', y > 24);
      const menuOpen = document.body.classList.contains('menu-open');
      header.classList.toggle('is-hidden', !menuOpen && y > 600 && y > lastY + 4);
      if (y < lastY - 4) header.classList.remove('is-hidden');
      lastY = y;
    });
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    /* --- мобильное меню --- */
    const setMenu = (open) => {
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
      nav.classList.toggle('is-open', open);
      document.body.classList.toggle('menu-open', open);
    };
    burger?.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
    nav?.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
    window.matchMedia('(min-width: 961px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });

    /* --- подсветка активного пункта меню --- */
    if (!('IntersectionObserver' in window)) return;
    const byId = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((a) => a.classList.remove('is-active'));
        byId.get(entry.target.id)?.classList.add('is-active');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    byId.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
  }

  try { initHeader(); } catch (err) { console.error('[header]', err); }
})();
