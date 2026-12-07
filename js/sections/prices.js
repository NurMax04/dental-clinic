(function () {
  'use strict';

  const { $, $$ } = window.Dent;

  /** Вкладки прайса с поддержкой клавиатуры (стрелки, Home, End) */
  function initPrices() {
    const root = $('[data-tabs]');
    if (!root) return;

    const tabs = $$('[role="tab"]', root);
    const indicator = $('.prices__indicator', root);

    const moveIndicator = (tab) => {
      if (!indicator) return;
      indicator.style.width = `${tab.offsetWidth}px`;
      indicator.style.transform = `translateX(${tab.offsetLeft}px)`;
    };

    const select = (tab, focus = false) => {
      tabs.forEach((t) => {
        const active = t === tab;
        t.setAttribute('aria-selected', String(active));
        t.tabIndex = active ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !active;
      });
      moveIndicator(tab);
      if (focus) tab.focus();
      tab.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
    };

    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(tab));
      tab.addEventListener('keydown', (e) => {
        const map = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 };
        if (!(e.key in map)) return;
        e.preventDefault();
        select(tabs[(map[e.key] + tabs.length) % tabs.length], true);
      });
    });

    const current = () => tabs.find((t) => t.getAttribute('aria-selected') === 'true') || tabs[0];
    moveIndicator(current());
    window.addEventListener('resize', () => moveIndicator(current()));
    document.fonts?.ready.then(() => moveIndicator(current()));
  }

  try { initPrices(); } catch (err) { console.error('[prices]', err); }
})();
