(function () {
  'use strict';

  const { $, rafThrottle } = window.Dent;

  /** Горизонтальная лента отзывов: кнопки, перетаскивание мышью, стрелки клавиатуры */
  function initReviews() {
    const viewport = $('[data-slider]');
    if (!viewport) return;

    const prev = $('[data-slider-prev]');
    const next = $('[data-slider-next]');

    const step = () => {
      const card = viewport.querySelector('.review');
      return card ? card.offsetWidth + 24 : viewport.clientWidth * 0.8;
    };

    const updateButtons = rafThrottle(() => {
      const max = viewport.scrollWidth - viewport.clientWidth - 2;
      if (prev) prev.disabled = viewport.scrollLeft <= 2;
      if (next) next.disabled = viewport.scrollLeft >= max;
    });

    prev?.addEventListener('click', () => viewport.scrollBy({ left: -step(), behavior: 'smooth' }));
    next?.addEventListener('click', () => viewport.scrollBy({ left: step(), behavior: 'smooth' }));
    viewport.addEventListener('scroll', updateButtons, { passive: true });
    window.addEventListener('resize', updateButtons);
    updateButtons();

    viewport.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); viewport.scrollBy({ left: step(), behavior: 'smooth' }); }
      if (e.key === 'ArrowLeft')  { e.preventDefault(); viewport.scrollBy({ left: -step(), behavior: 'smooth' }); }
    });

    /* перетаскивание мышью (на тач-устройствах работает нативная прокрутка) */
    let startX = 0;
    let startScroll = 0;
    let dragging = false;

    viewport.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse') return;
      dragging = true;
      startX = e.clientX;
      startScroll = viewport.scrollLeft;
      viewport.classList.add('is-dragging');
      viewport.setPointerCapture(e.pointerId);
    });
    viewport.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      viewport.scrollLeft = startScroll - (e.clientX - startX);
    });
    const stop = () => {
      if (!dragging) return;
      dragging = false;
      viewport.classList.remove('is-dragging');
    };
    viewport.addEventListener('pointerup', stop);
    viewport.addEventListener('pointercancel', stop);
  }

  try { initReviews(); } catch (err) { console.error('[reviews]', err); }
})();
