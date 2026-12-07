(function () {
  'use strict';

  const { $ } = window.Dent;

  /**
   * Карта подгружается только по клику — так страница не тянет
   * лишние скрипты Google и быстрее открывается (важно для PageSpeed).
   */
  function initContacts() {
    const box = $('[data-map]');
    if (!box) return;
    const btn = $('[data-map-load]', box);

    btn?.addEventListener('click', () => {
      const iframe = document.createElement('iframe');
      iframe.src = box.dataset.src;
      iframe.title = 'Клиника на карте';
      iframe.loading = 'lazy';
      iframe.referrerPolicy = 'no-referrer-when-downgrade';
      box.appendChild(iframe);
      btn.remove();
    }, { once: true });
  }

  try { initContacts(); } catch (err) { console.error('[contacts]', err); }
})();
