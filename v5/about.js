/* Σχετικά με μας: α) χρονιές και προσόψεις που αλλάζουν με την κύλιση (sticky), β) 27 κουκκίδες που μαζεύονται ανά ειδικότητα, γ) βήματα με το δάχτυλο στο κινητό.
   Καμία αυτόματη κίνηση. Μειωμένη κίνηση, χαμηλή οθόνη ή χωρίς JS: απλή λίστα, όλα ορατά. */
(function () {
  var rm = matchMedia('(prefers-reduced-motion: reduce)'), $ = function (s, e) { return [].slice.call((e || document).querySelectorAll(s)); }, cl = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var run = document.querySelector('.ab-run'), stage = run.firstElementChild, li = $('.ab-years>li', run), rail = run.querySelector('.ab-rail'), rb = $('b', rail), hdr = document.querySelector('header');
  var Y = li.map(function (e) { return { ph: e.querySelector('.ab-ph'), inn: e.querySelector('.ab-ph>div'), d: $('.ab-yr span', e), pl: e.querySelector('.ab-pl') }; }), top0 = 72, seg = 400, W = innerWidth, tick = false;
  function barH() { var m = 0; $('body > *').forEach(function (e) { if (getComputedStyle(e).position === 'fixed' && e.offsetHeight && e.offsetHeight < 140 && e.offsetWidth > innerWidth * .9) { var r = e.getBoundingClientRect(); if (r.top > innerHeight / 2) m = Math.max(m, innerHeight - r.top); } }); return m; }
  function off() { run.classList.remove('on'); run.style.height = stage.style.height = stage.style.top = ''; Y.forEach(function (y) { [y.ph, y.inn, y.pl].concat(y.d).forEach(function (e) { e.style.transform = e.style.opacity = ''; }); }); }
  function measure() {
    off(); dotsMeasure(); if (!rm.matches) {
      top0 = hdr ? hdr.offsetHeight : 72; var room = document.documentElement.clientHeight - top0 - barH();
      if (room >= 400) { run.classList.add('on'); seg = Math.round(Math.max(300, Math.min(560, room * (innerWidth < 860 ? .5 : .62)))); stage.style.top = top0 + 'px'; stage.style.height = room + 'px'; run.style.height = room + Math.round(seg * 2.3) + 'px'; }
    }
    frame();
  }
  function years() {
    if (!run.classList.contains('on')) return;
    var q = (top0 - run.getBoundingClientRect().top) / seg, t = [1, cl((q - .4) / .5), cl((q - 1.4) / .5), 0];
    Y.forEach(function (y, k) {
      var a = t[k], b = t[k + 1], prev = Y[k - 1], next = Y[k + 1];
      if (k) { var e = 1 - ease(a); y.ph.style.transform = 'translate3d(' + (e * 102).toFixed(2) + '%,0,0)'; y.inn.style.transform = 'translate3d(' + (-e * 70).toFixed(2) + '%,0,0)'; }
      y.d.forEach(function (s, i) {
        var sin = prev && prev.d[i].textContent === s.textContent, sout = next && next.d[i].textContent === s.textContent;
        var u = k ? ease(cl(a * 1.36 - i * .12)) : 1, v = next ? ease(cl(b * 1.36 - i * .12)) : 0;
        if (sin) u = a >= 1 ? 1 : 0; if (sout) v = b >= 1 ? 1 : 0;
        s.style.opacity = (u > 0 && v < 1) ? 1 : 0; s.style.transform = 'translate3d(0,' + (sin && u < 1 || sout && v > 0 ? 0 : (1 - u) * 105 - v * 105).toFixed(1) + '%,0)';
      });
      var pin = k ? cl((a - .55) / .35) : 1, pout = cl(b / .35); y.pl.style.opacity = Math.min(pin, 1 - pout).toFixed(2); y.pl.style.transform = 'translate3d(0,' + ((1 - pin) * 14 - pout * 14).toFixed(1) + 'px,0)';
    });
    rail.style.setProperty('--f', (.04 + .46 * t[1] + .5 * t[2]).toFixed(3)); var n = t[2] > .5 ? 2 : t[1] > .5 ? 1 : 0; rb.forEach(function (e, i) { e.classList.toggle('now', i === n); });
  }

  /* κουκκίδες: η τελική θέση είναι η φυσική τους στη λίστα· ξεκινούν σκόρπιες (σταθερή «τυχαία» διάταξη) */
  var box = document.querySelector('.ab-dots'), dots = $('u', box), words = $('b,span', box), D = [], last = -1;
  function rnd(i) { var x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }
  function dotsMeasure() {
    dots.forEach(function (d) { d.style.transform = ''; }); last = -1; var B = box.getBoundingClientRect(), n = dots.length, cols = B.width > 700 ? 9 : 5, rows = Math.ceil(n / cols);
    D = dots.map(function (d, i) {
      var r = d.getBoundingClientRect(), c = (i * 7) % n, cw = B.width / cols, ch = B.height / rows; // κελιά πλέγματος με μικρή απόκλιση: σκόρπιες, αλλά ποτέ η μία πάνω στην άλλη
      return [(c % cols + .5) * cw + (rnd(i) - .5) * (cw - r.width) * .8 - (r.left - B.left + r.width / 2), (Math.floor(c / cols) + .5) * ch + (rnd(i + 50) - .5) * (ch - r.height) * .8 - (r.top - B.top + r.height / 2)];
    });
  }
  function gather() {
    var r = box.getBoundingClientRect(), vh = innerHeight, p = rm.matches ? 1 : cl((vh * .74 - r.top) / Math.max(200, r.height * .55 + vh * .06)); if (p === last) return; last = p;
    dots.forEach(function (d, i) { var e = 1 - ease(cl(p * 1.5 - i / dots.length * .5)); d.style.transform = e ? 'translate3d(' + (D[i][0] * e).toFixed(1) + 'px,' + (D[i][1] * e).toFixed(1) + 'px,0)' : ''; });
    words.forEach(function (w, i) { w.style.opacity = cl((p - .7 - (i >> 1) * .03) / .16).toFixed(2); });
  }

  function frame() { tick = false; years(); gather(); }
  addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(frame); } }, { passive: true });
  addEventListener('resize', function () { if (innerWidth !== W || innerWidth > 1000) { W = innerWidth; measure(); steps(); } });
  addEventListener('load', measure); if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure); if (rm.addEventListener) rm.addEventListener('change', measure);

  /* βήματα στο κινητό */
  var ol = document.querySelector('.ab-steps'), it = $('li', ol), ctl = document.querySelector('.ab-ctl'), bt = $('button', ctl), bar = ctl.querySelector('i');
  function at() { var w = it[1].offsetLeft - it[0].offsetLeft; return ol.scrollLeft + ol.clientWidth >= ol.scrollWidth - 4 ? it.length - 1 : Math.round(ol.scrollLeft / w); }
  function steps() { var on = ol.scrollWidth > ol.clientWidth + 4; ctl.hidden = !on; if (on) ol.tabIndex = 0; else ol.removeAttribute('tabindex'); sync(); }
  function sync() { if (ctl.hidden) return; var k = at(), m = ol.scrollWidth - ol.clientWidth; bar.style.setProperty('--f', (1 / it.length + (1 - 1 / it.length) * cl(ol.scrollLeft / m)).toFixed(3)); bt[0].disabled = k === 0; bt[1].disabled = k === it.length - 1; }
  bt.forEach(function (b, i) { b.addEventListener('click', function () { var k = Math.max(0, Math.min(it.length - 1, at() + (i ? 1 : -1))); ol.scrollTo({ left: it[k].offsetLeft - it[0].offsetLeft, behavior: rm.matches ? 'auto' : 'smooth' }); }); });
  ol.addEventListener('scroll', sync, { passive: true });
  measure(); steps();
})();
