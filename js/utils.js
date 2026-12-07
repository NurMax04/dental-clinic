/* Общие помощники для всех секций: window.Dent */
(function () {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  const prefersReducedMotion = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /** Вызывает fn не чаще одного раза за кадр */
  function rafThrottle(fn) {
    let queued = false;
    return (...args) => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        fn(...args);
      });
    };
  }

  /** Один раз вызывает cb, когда элемент появляется в зоне видимости */
  function onceVisible(el, cb, options = { threshold: 0.3 }) {
    if (!('IntersectionObserver' in window)) return cb(el);
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          io.unobserve(entry.target);
          cb(entry.target);
        }
      });
    }, options);
    io.observe(el);
  }

  window.Dent = { $, $$, prefersReducedMotion, rafThrottle, onceVisible };
})();
