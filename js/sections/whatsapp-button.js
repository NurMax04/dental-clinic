(function () {
  'use strict';

  const { $, rafThrottle } = window.Dent;

  /** Плавающая кнопка WhatsApp: появляется после первого экрана и прячется у формы записи */
  function initWhatsappButton() {
    const btn = $('[data-wa-float]');
    if (!btn) return;
    const booking = document.getElementById('booking');

    const update = rafThrottle(() => {
      const pastHero = window.scrollY > window.innerHeight * 0.6;
      let nearForm = false;
      if (booking) {
        const r = booking.getBoundingClientRect();
        nearForm = r.top < window.innerHeight * 0.6 && r.bottom > window.innerHeight * 0.4;
      }
      btn.classList.toggle('is-shown', pastHero && !nearForm);
    });

    update();
    window.addEventListener('scroll', update, { passive: true });
  }

  try { initWhatsappButton(); } catch (err) { console.error('[whatsapp-button]', err); }
})();
