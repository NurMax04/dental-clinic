(function () {
  'use strict';

  const { $, $$ } = window.Dent;

  const WEEKDAYS = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];

  /* ---------- телефон: +7 (XXX) XXX-XX-XX ---------- */
  function phoneDigits(value) {
    let d = value.replace(/\D/g, '');
    if (d.startsWith('8')) d = '7' + d.slice(1);
    if (d && !d.startsWith('7')) d = '7' + d;
    return d.slice(0, 11);
  }

  function formatPhone(digits) {
    if (!digits) return '';
    const p = digits.slice(1);
    let out = '+7';
    if (p.length) out += ' (' + p.slice(0, 3);
    if (p.length >= 3) out += ')';
    if (p.length > 3) out += ' ' + p.slice(3, 6);
    if (p.length > 6) out += '-' + p.slice(6, 8);
    if (p.length > 8) out += '-' + p.slice(8, 10);
    return out;
  }

  function initPhoneMask(input) {
    input.addEventListener('input', () => {
      input.value = formatPhone(phoneDigits(input.value));
    });
    input.addEventListener('focus', () => { if (!input.value) input.value = '+7 ('; });
    input.addEventListener('blur', () => { if (phoneDigits(input.value).length <= 1) input.value = ''; });
  }

  /* ---------- даты ---------- */
  const toISO = (d) => {
    const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 10);
  };

  function formatDate(iso) {
    const [y, m, d] = iso.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    return `${String(d).padStart(2, '0')}.${String(m).padStart(2, '0')}.${y} (${WEEKDAYS[date.getDay()]})`;
  }

  /* ---------- сообщение ---------- */
  function buildMessage(data, clinic) {
    const lines = [
      `Здравствуйте! Хочу записаться на приём в «${clinic}».`,
      '',
      `*Имя:* ${data.name}`,
      `*Телефон:* ${data.phone}`,
      `*Услуга:* ${data.service}`,
      `*Врач:* ${data.doctor || 'любой свободный'}`,
      `*Дата:* ${formatDate(data.date)}`,
      `*Время:* ${data.time}`,
      `*Визит:* ${data.visit}`,
    ];
    if (data.comment) lines.push(`*Что беспокоит:* ${data.comment}`);
    lines.push('', `Заявка с сайта ${location.hostname || 'клиники'}`);
    return lines.join('\n');
  }

  /* ---------- основная логика ---------- */
  function initBooking() {
    const form = $('[data-booking]');
    if (!form) return;

    const number = form.dataset.whatsapp;
    const clinic = form.dataset.clinic;
    const closedDays = (form.dataset.closedDays || '').split(',').filter(Boolean).map(Number);

    const f = {
      name: form.elements.name,
      phone: form.elements.phone,
      service: form.elements.service,
      doctor: form.elements.doctor,
      date: form.elements.date,
      time: form.elements.time,
      comment: form.elements.comment,
      consent: form.elements.consent,
    };
    const success = $('.booking-form__success', form);
    const fallback = $('[data-wa-fallback]', form);
    const consentError = $('.field__error--consent', form);

    initPhoneMask(f.phone);

    // дата: не раньше сегодняшнего дня, по умолчанию — ближайший рабочий
    const today = new Date();
    f.date.min = toISO(today);
    const max = new Date(today); max.setMonth(max.getMonth() + 3);
    f.date.max = toISO(max);
    const firstOpen = new Date(today);
    while (closedDays.includes(firstOpen.getDay())) firstOpen.setDate(firstOpen.getDate() + 1);
    f.date.value = toISO(firstOpen);

    // кнопки «Записаться» в услугах и у врачей заполняют форму
    $$('[data-book-service], [data-book-doctor]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const { bookService, bookDoctor } = btn.dataset;
        if (bookService) setSelect(f.service, bookService);
        f.doctor.value = '';
        if (bookDoctor) setSelect(f.doctor, bookDoctor);
        clearError(f.service);
        setTimeout(() => f.name.focus({ preventScroll: true }), 700);
      });
    });

    // валидация
    const rules = {
      name: () => f.name.value.trim().length >= 2 || 'Укажите имя',
      phone: () => phoneDigits(f.phone.value).length === 11 || 'Введите номер полностью: +7 (7XX) XXX-XX-XX',
      service: () => !!f.service.value || 'Выберите услугу',
      date: () => {
        const v = f.date.value;
        if (!v) return 'Выберите дату';
        if (v < f.date.min) return 'Эта дата уже прошла';
        const [y, m, d] = v.split('-').map(Number);
        if (closedDays.includes(new Date(y, m - 1, d).getDay())) return 'В этот день клиника не работает';
        return true;
      },
    };

    const validate = (key) => {
      const res = rules[key]();
      if (res === true) { clearError(f[key]); return true; }
      showError(f[key], res);
      return false;
    };

    Object.keys(rules).forEach((key) => {
      f[key].addEventListener('blur', () => { if (f[key].value) validate(key); });
      f[key].addEventListener('change', () => validate(key));
      f[key].addEventListener('input', () => clearError(f[key]));
    });
    f.consent.addEventListener('change', () => { consentError.textContent = ''; });

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const results = Object.keys(rules).map(validate);
      const consentOk = f.consent.checked;
      consentError.textContent = consentOk ? '' : 'Нужно ваше согласие, чтобы мы могли связаться с вами';

      if (results.includes(false) || !consentOk) {
        form.classList.remove('is-shaking');
        void form.offsetWidth;
        form.classList.add('is-shaking');
        form.querySelector('.is-invalid .field__input')?.focus();
        return;
      }

      const data = {
        name: f.name.value.trim(),
        phone: f.phone.value,
        service: f.service.value,
        doctor: f.doctor.value,
        date: f.date.value,
        time: f.time.value,
        visit: form.elements.visit.value,
        comment: f.comment.value.trim().replace(/\s+/g, ' '),
      };

      const url = `https://wa.me/${number}?text=${encodeURIComponent(buildMessage(data, clinic))}`;
      const win = window.open(url, '_blank');
      if (win) win.opener = null;
      else window.location.href = url;

      fallback.href = url;
      success.hidden = false;
      success.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
  }

  function setSelect(select, value) {
    const option = [...select.options].find((o) => o.value === value || o.text === value);
    if (option) select.value = option.value;
  }

  function showError(input, message) {
    const field = input.closest('.field');
    field.classList.add('is-invalid');
    input.setAttribute('aria-invalid', 'true');
    const box = field.querySelector('.field__error');
    if (box) box.textContent = message;
  }

  function clearError(input) {
    const field = input.closest('.field');
    field.classList.remove('is-invalid');
    input.removeAttribute('aria-invalid');
    const box = field.querySelector('.field__error');
    if (box) box.textContent = '';
  }

  try { initBooking(); } catch (err) { console.error('[booking]', err); }
})();
