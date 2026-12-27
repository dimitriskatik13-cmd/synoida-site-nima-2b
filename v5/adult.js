/* Διάγνωση ενηλίκων: τα έξι σημεία ένα τη φορά. Η σκηνή μένει ακίνητη (sticky) και με την κύλιση φωτίζονται απαλά τα λόγια.
   Καμία αυτόματη κίνηση. Μειωμένη κίνηση, χαμηλή οθόνη ή χωρίς JS: απλή λίστα με όλα τα σημεία. */
(function () {
  var run = document.querySelector('.ad-run'); if (!run) return;
  var stage = run.firstElementChild, li = [].slice.call(run.querySelectorAll('.ad-list>li')), N = li.length, num = run.querySelector('.ad-count b'), bars = [].slice.call(run.querySelectorAll('.ad-count u'));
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
    seg = Math.round(Math.max(380, Math.min(620, room * .72)));
    stage.style.top = top0 + 'px'; stage.style.height = room + 'px'; run.style.height = room + seg * N + 'px'; cur = -1; frame();
  }
  function frame() {
    tick = false; if (!run.classList.contains('on')) return;
    var f = Math.max(0, Math.min(N - .001, (top0 - run.getBoundingClientRect().top) / seg)), k = Math.floor(f), u = f - k;
    li.forEach(function (e, i) {
      var o = i !== k ? 0 : Math.min(k ? u / .1 : 1, k < N - 1 ? (1 - u) / .1 : 1, 1); e.style.opacity = o.toFixed(3);
      var n = words[i].length, lit = i < k ? n : i > k ? 0 : Math.max(0, (u - .05) / .5) * n;
      words[i].forEach(function (s, j) { s.style.opacity = (.24 + .76 * Math.max(0, Math.min(1, (lit - j) / 2 + .0))).toFixed(2); });
    });
    bars.forEach(function (b, i) { b.style.setProperty('--f', i < k ? 1 : i > k ? 0 : Math.min(1, u / .9).toFixed(3)); });
    if (k !== cur) { cur = k; num.textContent = k + 1; }
  }
  addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(frame); } }, { passive: true });
  addEventListener('resize', function () { if (innerWidth !== W || innerWidth > 1000) { W = innerWidth; measure(); } });
  addEventListener('load', measure); if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure); if (rm.addEventListener) rm.addEventListener('change', measure);
  W = innerWidth; measure();
})();
