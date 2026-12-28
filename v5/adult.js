/* Διάγνωση ενηλίκων. Πρώτα: το τζάμι με τις ραβδώσεις καθαρίζει, το σκούρο τμήμα ανοίγει σε όλο το πλάτος, η έκθεση γράφεται.
   Μειωμένη κίνηση ή χωρίς JS: καθαρή φωτογραφία, όλα ολοκληρωμένα. */
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var q = function (s) { return document.querySelector(s); }, hdr = q('header'), run = q('.ad-hero-run'), pic = q('.ad-hero-pic'), ribs = [].slice.call(document.querySelectorAll('.ad-glass i')), N = ribs.length,
    signs = q('.ad-signs'), steps = q('.ad-steps'), docs = [].slice.call(document.querySelectorAll('.ad-doc')), tick = false, last = -1, lv = -1;
  var cl = function (x) { return Math.max(0, Math.min(1, x)); }, ez = function (x) { return x * x * (3 - 2 * x); };
  function frame() {
    tick = false; var vh = innerHeight, y = scrollY, pin = getComputedStyle(run.firstElementChild).position === 'sticky', p;
    if (pin) p = cl((y - 10) / (run.offsetHeight - run.firstElementChild.offsetHeight - 40));
    else { var c = pic.getBoundingClientRect(); p = cl(y / Math.max(160, c.top + y + c.height / 2 - (hdr.offsetHeight + vh) * .5)); }
    if (p !== last) { last = p; q('.ad-glass').style.visibility = p === 1 ? 'hidden' : ''; ribs.forEach(function (e, i) { var u = ez(cl(p * 1.9 - i / (N - 1) * .9)); e.style.setProperty('--s', (.3 + .7 * u).toFixed(4)); e.style.setProperty('--o', (1 - u).toFixed(3)); }); }
    var v = cl((vh - signs.getBoundingClientRect().top) / (vh * .75)); if (v !== lv) { lv = v; signs.style.setProperty('--v', ez(v).toFixed(3)); }
    docs.forEach(function (d) {
      if (!d.getClientRects().length) return; var k;
      if (d.closest('.ad-steps')) { var r = d.getBoundingClientRect(); k = cl((vh * .92 - r.top) / (vh * .5)); } else { var s = steps.getBoundingClientRect(); k = cl((vh * .72 - s.top) / s.height); }
      ['a', 'b', 'c', 'd'].forEach(function (g, i) { d.querySelector('.' + g).style.setProperty('--k', cl(k * 4 - i).toFixed(3)); });
    });
  }
  var go = function () { if (!tick) { tick = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', go, { passive: true }); addEventListener('resize', go); addEventListener('load', go); frame();
})();
/* Τα έξι σημεία ένα τη φορά. Η σκηνή μένει ακίνητη (sticky) και με την κύλιση φωτίζονται απαλά τα λόγια.
   Καμία αυτόματη κίνηση. Μειωμένη κίνηση, χαμηλή οθόνη ή χωρίς JS: απλή λίστα με όλα τα σημεία. */
(function () {
  var run = document.querySelector('.ad-run'); if (!run) return;
  var stage = run.firstElementChild, li = [].slice.call(run.querySelectorAll('.ad-list>li')), N = li.length, num = run.querySelector('.ad-count b'), ring = run.querySelector('.ad-count');
  var rm = matchMedia('(prefers-reduced-motion: reduce)'), hdr = document.querySelector('header'), top0 = 72, seg = 500, W = 0, tick = false, cur = -1;
  var words = li.map(function (e) {
    var p = e.querySelector('p'), o = []; p.textContent.trim().split(/\s+/).forEach(function (w, i) { if (!i) p.textContent = ''; else p.appendChild(document.createTextNode(' ')); var s = document.createElement('span'); s.textContent = w; p.appendChild(s); o.push(s); }); return o;
  });
  function barH() { var m = 0; [].forEach.call(document.querySelectorAll('body > *'), function (e) { if (getComputedStyle(e).position === 'fixed' && e.offsetHeight && e.offsetHeight < 140 && e.offsetWidth > innerWidth * .9) { var r = e.getBoundingClientRect(); if (r.top > innerHeight / 2) m = Math.max(m, innerHeight - r.top); } }); return m; }
  function off() { run.classList.remove('on'); run.style.height = stage.style.height = stage.style.top = ''; li.forEach(function (e) { e.style.opacity = ''; }); }
  function measure() {
    off(); if (rm.matches) return; run.classList.add('on');
    top0 = hdr ? hdr.offsetHeight : 72; var room = document.documentElement.clientHeight - top0 - barH();
    if (stage.firstElementChild.offsetHeight > room) { off(); return; }
    seg = Math.round(Math.max(340, Math.min(600, room * .66)));
    stage.style.top = top0 + 'px'; stage.style.height = room + 'px'; run.style.height = room + seg * N + 'px'; cur = -1; frame();
  }
  function frame() {
    tick = false; if (!run.classList.contains('on')) return;
    var f = Math.max(0, Math.min(N - .001, (top0 - run.getBoundingClientRect().top) / seg)), k = Math.floor(f), u = f - k;
    li.forEach(function (e, i) {
      var o = i !== k ? 0 : Math.min(k ? u / .1 : 1, k < N - 1 ? (1 - u) / .1 : 1, 1); e.style.opacity = o.toFixed(3);
      var n = words[i].length, lit = i < k ? n : i > k ? 0 : Math.max(0, (u - .05) / .45) * n;
      words[i].forEach(function (s, j) { s.style.opacity = (.3 + .7 * Math.max(0, Math.min(1, (lit - j) / 2))).toFixed(2); });
    });
    ring.style.setProperty('--on', ((k + Math.min(1, u / .52)) / N).toFixed(4));
    if (k !== cur) { cur = k; num.textContent = k + 1; }
  }
  addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(frame); } }, { passive: true });
  addEventListener('resize', function () { if (innerWidth !== W || innerWidth > 1000) { W = innerWidth; measure(); } });
  addEventListener('load', measure); if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure); if (rm.addEventListener) rm.addEventListener('change', measure);
  W = innerWidth; measure();
})();
