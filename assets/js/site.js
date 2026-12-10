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

  /* 404: show the address that was asked for, and lead with the closest project to it */
  var picks = document.querySelector('.nf-picks');
  if (picks) {
    var asked = location.pathname;
    try { asked = decodeURIComponent(asked); } catch (e) {}
    var code = document.getElementById('nfPath');
    if (code && asked.length > 1) { code.textContent = asked; code.title = asked; code.parentNode.hidden = false; }
    var lev = function (a, b) {
      var row = [], i, j, prev, tmp;
      for (j = 0; j <= b.length; j++) row[j] = j;
      for (i = 1; i <= a.length; i++) {
        prev = row[0]; row[0] = i;
        for (j = 1; j <= b.length; j++) {
          tmp = row[j];
          row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
          prev = tmp;
        }
      }
      return row[b.length];
    };
    var skip = { works: 1, work: 1, projects: 1, project: 1, projeler: 1, case: 1, study: 1, index: 1, html: 1, www: 1 };
    var words = asked.toLowerCase().replace(/\.html?$/, '').split(/[^a-z0-9ğüşıöç]+/).filter(function (w) { return w.length >= 3 && !skip[w]; });
    var whole = words.join('');
    if (whole.length >= 3 && words.indexOf(whole) < 0) words.push(whole);
    var items = Array.prototype.slice.call(picks.children), best = null, bestScore = 0;
    items.forEach(function (li) {
      li.getAttribute('data-nf-keys').split(' ').forEach(function (key) {
        var bare = key.replace(/-/g, '');
        words.forEach(function (w) {
          var score = (w === key || w === bare) ? 1
            : (bare.indexOf(w) === 0 || w.indexOf(bare) === 0) ? 0.9
            : 1 - lev(w, bare) / Math.max(w.length, bare.length);
          if (score > bestScore) { bestScore = score; best = li; }
        });
      });
    });
    if (best && bestScore >= 0.6) {
      picks.insertBefore(best, picks.firstChild);
      best.hidden = false;
      best.querySelector('.nf-badge').hidden = false;
      var shown = items.filter(function (li) { return !li.hidden; });
      if (shown.length > 3) shown.filter(function (li) { return li !== best; }).pop().hidden = true;
      items.filter(function (li) { return li.hidden; }).forEach(function (li) { picks.appendChild(li); });
    }
  }

})();
