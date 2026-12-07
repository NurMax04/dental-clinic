(function () {
  'use strict';

  const { $, $$, rafThrottle } = window.Dent;

  /** Линия этапов заполняется по мере прокрутки, пройденные шаги подсвечиваются */
  function initProcess() {
    const list = $('[data-progress]');
    if (!list) return;
    const steps = $$('.step', list);

    const update = rafThrottle(() => {
      const rect = list.getBoundingClientRect();
      const vh = window.innerHeight;
      const progress = Math.min(Math.max((vh * 0.75 - rect.top) / (rect.height + vh * 0.25), 0), 1);
      list.style.setProperty('--progress', progress.toFixed(3));

      steps.forEach((step, i) => {
        step.classList.toggle('is-active', progress >= i / steps.length + 0.02);
      });
    });

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
  }

  try { initProcess(); } catch (err) { console.error('[process]', err); }
})();
