/* Shared behaviour for every page: theme switch, header state, Istanbul clock, current year. */
(function () {
  'use strict';

  /* ---- theme ----
     <html data-theme> is "dark" in the markup; a stored choice of "light" is applied by a
     one-line script in <head> before first paint. Here we only wire the switches.
     Pages marked data-theme-lock (the UX Map) are dark only and are left alone. */
  var root = document.documentElement;
  if (!root.hasAttribute('data-theme-lock')) {
    var switches = document.querySelectorAll('[data-theme-toggle]');
    var meta = document.querySelector('meta[name="theme-color"]');
    var paint = function () {
      var dark = root.getAttribute('data-theme') !== 'light';
      switches.forEach(function (el) { el.setAttribute('aria-pressed', String(dark)); });
      if (meta) meta.setAttribute('content', dark ? '#131210' : '#F4F2EC');
    };
    var setTheme = function (theme) {
      root.setAttribute('data-theme', theme);
      try { localStorage.setItem('vbk-theme', theme); } catch (_) {}
      paint();
      document.dispatchEvent(new CustomEvent('site:themechange', { detail: { theme: theme } }));
    };
    switches.forEach(function (el) {
      el.addEventListener('click', function () {
        setTheme(root.getAttribute('data-theme') === 'light' ? 'dark' : 'light');
      });
    });
    paint();
    /* keep several open tabs in step */
    window.addEventListener('storage', function (e) {
      if (e.key !== 'vbk-theme' || (e.newValue !== 'light' && e.newValue !== 'dark')) return;
      root.setAttribute('data-theme', e.newValue);
      paint();
      document.dispatchEvent(new CustomEvent('site:themechange', { detail: { theme: e.newValue } }));
    });
  }

  var head = document.getElementById('head');
  if (head) {
    var onScroll = function () { head.classList.toggle('scrolled', window.scrollY > 20); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  var clocks = document.querySelectorAll('[data-clock]');
  if (clocks.length) {
    var fmt;
    try { fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Istanbul', hour: '2-digit', minute: '2-digit', hour12: false }); } catch (_) {}
    var tick = function () {
      var now = new Date();
      var text = fmt ? fmt.format(now) : now.toISOString().slice(11, 16);
      clocks.forEach(function (el) { if (el.textContent !== text) el.textContent = text; });
    };
    tick();
    setInterval(tick, 15000);
  }

  var year = String(new Date().getFullYear());
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = year; });

  /* case studies: the contents list follows the reading position */
  var toc = document.querySelector('.dt-toc');
  if (toc) {
    var links = Array.prototype.slice.call(toc.querySelectorAll('li li a'));
    var targets = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
    var chapters = Array.prototype.slice.call(toc.querySelectorAll('.dt-toc-ch'));
    var current = -1;
    var update = function () {
      var line = window.innerHeight * 0.3, idx = 0;
      targets.forEach(function (el, i) { if (el && el.getBoundingClientRect().top <= line) idx = i; });
      if (idx === current) return;
      current = idx;
      links.forEach(function (a, i) {
        if (i === idx) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
      chapters.forEach(function (li) { li.classList.toggle('is-active', li.contains(links[idx])); });
    };
    var queued = false;
    window.addEventListener('scroll', function () {
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () { queued = false; update(); });
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }
})();
