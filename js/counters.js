(function () {
  'use strict';

  const { $$, onceVisible, prefersReducedMotion } = window.Dent;

  /** Счётчики [data-count]: в HTML уже стоит итоговое число, анимация — только украшение */
  function initCounters() {
    if (prefersReducedMotion()) return;

    $$('[data-count]').forEach((el) => {
      const target = parseInt(el.dataset.count, 10);
      if (!Number.isFinite(target)) return;

      onceVisible(el, () => {
        const duration = 1400;
        const start = performance.now();
        const tick = (now) => {
          const p = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - p, 4);
          el.textContent = Math.round(target * eased).toLocaleString('ru-RU');
          if (p < 1) requestAnimationFrame(tick);
        };
        el.textContent = '0';
        requestAnimationFrame(tick);
      }, { threshold: 0.6 });
    });
  }

  try { initCounters(); } catch (err) { console.error('[counters]', err); }
})();
