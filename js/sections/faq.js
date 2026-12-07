(function () {
  'use strict';

  const { $, $$ } = window.Dent;

  /** Аккордеон: при открытии одного вопроса остальные закрываются */
  function initFaq() {
    const root = $('[data-faq]');
    if (!root) return;
    const items = $$('details', root);

    items.forEach((item) => {
      item.addEventListener('toggle', () => {
        if (!item.open) return;
        items.forEach((other) => { if (other !== item) other.open = false; });
      });
    });
  }

  try { initFaq(); } catch (err) { console.error('[faq]', err); }
})();
