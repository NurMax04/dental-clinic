(function () {
  'use strict';

  const { $ } = window.Dent;

  /** Текущий год в копирайте обновляется сам */
  function initFooter() {
    const year = $('[data-year]');
    if (year) year.textContent = new Date().getFullYear();
  }

  try { initFooter(); } catch (err) { console.error('[footer]', err); }
})();
