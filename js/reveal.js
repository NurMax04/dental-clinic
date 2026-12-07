(function () {
  'use strict';

  const { $$ } = window.Dent;

  /**
   * Плавное появление блоков .reveal при прокрутке.
   * Внутри [data-stagger] дочерним элементам автоматически задаётся задержка.
   */
  function initReveal() {
    $$('[data-stagger]').forEach((group) => {
      [...group.children].forEach((child, i) => {
        if (child.classList.contains('reveal')) child.style.setProperty('--i', i % 4);
      });
    });

    const items = $$('.reveal');
    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    items.forEach((el) => io.observe(el));
  }

  try { initReveal(); } catch (err) { console.error('[reveal]', err); }
})();
