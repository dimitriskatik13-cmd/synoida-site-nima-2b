/* Ομάδες Κοινωνικών Δεξιοτήτων: ό,τι κινείται το κινεί μόνο η κύλιση. Μειωμένη κίνηση, χαμηλή οθόνη ή χωρίς JS: όλα τα κείμενα σε λίστα, το τραπέζι γεμάτο. */
(function () {
  var rm = matchMedia('(prefers-reduced-motion: reduce)'), D = document, hdr = D.querySelector('header'), top0 = 72, room = 600, bar = 0, tick = false, W = 0, runs = [];
  var A = function (s, e) { return [].slice.call((e || D).querySelectorAll(s)); }, cl = function (x) { return Math.max(0, Math.min(1, x)); }, ez = function (x) { x = cl(x); return x * x * (3 - 2 * x); }, mix = function (a, b, k) { return a + (b - a) * k; };
  var set = function (e, o) { for (var k in o) { var v = '' + Math.round(o[k] * 1000) / 1000; if (e['_' + k] !== v) { e['_' + k] = v; e.style.setProperty('--' + k, v); } } }, op = function (e, v) { v = v.toFixed(3); if (e._op !== v) { e._op = v; e.style.opacity = v; } };
  function barH() { var m = 0; A('body > *').forEach(function (e) { if (getComputedStyle(e).position === 'fixed' && e.offsetHeight && e.offsetHeight < 140 && e.offsetWidth > innerWidth * .9) { var r = e.getBoundingClientRect(); if (r.top > innerHeight / 2) m = Math.max(m, innerHeight - r.top); } }); return m; }

  /* Αρχή: το πράσινο σκαμνάκι έρχεται στη θέση του */
  var hrun = D.querySelector('.gr-hero-run'), hero = hrun.firstElementChild, hs = D.querySelector('.gr-sc-h'), hg = hs.querySelector('.gr-g');
  function heroFrame() {
    var y = scrollY, p; if (getComputedStyle(hero).position === 'sticky') p = cl((y - 10) / (hrun.offsetHeight - hero.offsetHeight - 60));
    else { var r = hs.getBoundingClientRect(); p = cl(y / Math.max(150, r.top + y + r.height * .5 - (top0 + innerHeight - bar) / 2)); }
    var k = ez(cl(p / .82)); set(hg, { x: mix(89, 79, k) + 5 * Math.sin(k * Math.PI), y: mix(15, 60, k), r: mix(-70, 20, k) }); set(hs, { k: ez((p - .72) / .28) });
  }

  /* Κοινός μηχανισμός: ακίνητη σκηνή, N στάσεις, κείμενο που αλλάζει */
  function Run(el, seg, size, draw) {
    var o = { el: el, st: el.firstElementChild, li: A('.gr-list>li', el), seg: seg, size: size, draw: draw, sc: el.querySelector('.gr-sc'), list: el.querySelector('.gr-list') }; o.N = o.li.length; runs.push(o); return o;
  }
  function measure() {
    top0 = hdr ? hdr.offsetHeight : 72; bar = barH(); room = D.documentElement.clientHeight - top0 - bar;
    runs.forEach(function (o) {
      o.el.classList.remove('on'); o.el.style.height = o.st.style.height = o.st.style.top = ''; o.li.forEach(function (e) { e.style.opacity = e._op = ''; });
      if (rm.matches) return; o.el.classList.add('on'); o.st.style.top = top0 + 'px'; o.st.style.height = room + 'px';
      if (!o.size(o)) { o.el.classList.remove('on'); o.st.style.height = o.st.style.top = ''; return; }
      o.px = Math.round(Math.max(300, Math.min(560, room * o.seg))); o.el.style.height = room + o.px * o.N + 'px'; o.f = -1;
    }); frame();
  }
  function frame() {
    tick = false; if (rm.matches) return; heroFrame();
    runs.forEach(function (o) {
      if (!o.px || !o.el.classList.contains('on')) return; var r = o.el.getBoundingClientRect();
      var f = Math.max(0, Math.min(o.N, (top0 - r.top) / o.px)); if (f === o.f) return; o.f = f;
      var k = Math.min(o.N - 1, Math.floor(f)), u = f - k;
      o.li.forEach(function (e, i) { op(e, i !== k ? 0 : Math.min(k ? cl(u / .1) : 1, k < o.N - 1 ? cl((1 - u) / .1) : 1)); });
      o.draw(o, f, k, u);
    });
  }
  var text = function (o) { return Math.max.apply(0, o.li.map(function (e) { return e.offsetHeight; })); }, narrow = function () { return innerWidth <= 860; };

  /* Τα έξι σημεία: [x, y, στροφή] για πράσινο, μπλε, πορτοκαλί, κόκκινο και [x, y, κλίμακα, ορατό] για το τραπέζι */
  var POS = [
    [[14, 38, -20], [70, 20, 10], [88, 36, 60], [68, 46, -30], [76, 33, .3, 0]],
    [[47, 15, 40], [14, 42, 0], [37.6, 42, 0], [61.2, 42, 0], [76, 33, .3, 0]],
    [[25, 33, 0], [62, 8, 15], [85, 33, 0], [62, 58, -15], [52, 33, .72, 1]],
    [[33, 36, 32], [11.5, 13, -10], [88.5, 13, 20], [67, 36, -38], [52, 33, .3, 0]],
    [[37.5, 41, 0], [12.5, 41, 12], [62.5, 41, 40], [87.5, 41, -12], [50, 33, .3, 0]],
    [[14, 48, -40], [50, 6, 0], [79, 33, 0], [50, 60, 0], [50, 33, .74, 1]]];
  var S = Run(D.querySelector('.gr-signs'), .6, function (o) {
    var c = o.sc.parentElement, w, u, t = text(o);
    if (narrow()) { var h = room - t - 42 - 28 - 12; w = c.clientWidth - 40; u = Math.min(w / 100, h / 72, 5.2); if (u < 1.75) return false; }
    else { u = Math.min(innerWidth * .44, 640, (room - 110) * 1.35) / 100; if (t > room - 90) return false; }
    o.sc.style.setProperty('--u', u + 'px'); return true;
  }, function (o, f, k, u) {
    var n = Math.min(o.N - 1, k + 1), m = ez((u - .74) / .26), a = POS[k], b = POS[n];
    'gbod'.split('').forEach(function (c, i) { set(o.s[i], { x: mix(a[i][0], b[i][0], m), y: mix(a[i][1], b[i][1], m), r: mix(a[i][2], b[i][2], m) }); });
    set(o.t, { x: mix(a[4][0], b[4][0], m), y: mix(a[4][1], b[4][1], m), s: mix(a[4][2], b[4][2], m) }); op(o.t, mix(a[4][3], b[4][3], m));
    o.pr.forEach(function (e, i) { op(e, i === k ? cl((k ? cl(u / .12) : 1) - (k < o.N - 1 ? cl((u - .7) / .1) : 0)) : 0); });
    o.b.forEach(function (e, i) { set(e, { f: cl((f - i) / .8) }); });
  });
  S.s = 'gbod'.split('').map(function (c) { return S.el.querySelector('.gr-' + c); }); S.t = S.el.querySelector('.gr-tb'); S.pr = A('.gr-pr', S.el); S.b = A('.gr-bar i', S.el);

  /* Οι τέσσερις τομείς: το τραπέζι γυρίζει και φέρνει μπροστά ένα σκαμνάκι τη φορά */
  var V = Run(D.querySelector('.gr-wheel'), .6, function (o) {
    var t = text(o), u;
    if (narrow()) { var h = room - t - 36; u = Math.min(innerWidth, 560) / 104; if (h / u > 150) u = h / 150; if (h < 170) return false; if (h / u < 62) u = h / 62; o.g = { cx: 50, cy: 65, R: 46, a: -90, t: 1.12, s: 1.42 }; o.sc.style.setProperty('--h', h / u); o.sc.style.margin = '0 calc(50% - ' + 50 * u + 'px)'; }
    else { if (t > room - 60) return false; u = Math.min(innerWidth * .45, room - 30, 720) / 100; o.g = { cx: 52, cy: 50, R: 33, a: 180, t: .8, s: 1.28 }; o.sc.style.setProperty('--h', 100); o.sc.style.margin = ''; }
    o.sc.style.setProperty('--u', u + 'px'); set(o.t, { x: o.g.cx, y: o.g.cy, s: o.g.t }); set(o.n, { x: o.g.cx, y: o.g.cy }); return true;
  }, function (o, f, k, u) {
    var q = k + (k < o.N - 1 ? ez((u - .72) / .28) : 0);
    o.s.forEach(function (e, i) { var d = Math.abs(i - q), a = (o.g.a + (i - q) * 90) * Math.PI / 180, z = 1 - ez(Math.min(d, 1)); set(e, { x: o.g.cx + o.g.R * Math.cos(a), y: o.g.cy + o.g.R * Math.sin(a), s: mix(.95, o.g.s, z) }); });
    var n = Math.round(q) + 1; if (o.c !== n) { o.c = n; o.n.textContent = n; } o.q.forEach(function (e, i) { e.classList.toggle('y', i < n); });
  });
  V.s = A('.gr-st', V.el); V.t = V.el.querySelector('.gr-tb'); V.n = V.el.querySelector('.gr-num'); V.q = A('.q', V.el);

  /* Το «σπιτάκι»: πλησιάζουμε τον πάγκο, μετά περνάμε από την κίτρινη πόρτα στο καθιστικό */
  var H = Run(D.querySelector('.gr-house'), .74, function (o) {
    if (text(o) + o.cards[0].offsetHeight + (narrow() ? 100 : 150) > room) return false;
    o.sh.style.setProperty('--tt', Math.round(room - text(o) - o.cards[0].offsetHeight - 54) + 'px');
    var w = D.documentElement.clientWidth, h = room, s = Math.max(w / 1.5, h); o.w = s * 1.5; o.h = s; o.vw = w; o.vh = h;
    [o.k, o.l].forEach(function (e) { e.style.width = o.w + 'px'; e.style.height = o.h + 'px'; }); o.lx = narrow() ? .56 : .5; return true;
  }, function (o, f, k, u) {
    var m = narrow(), vis = o.vw / o.w, lo = m ? .86 : 1, K = [[m ? .7 : .5, m ? .56 : .5, m ? 1.12 : 1], [m ? .36 : .3, m ? .64 : .58, m ? 1.42 : 1.22], [.9, .56, Math.max(vis / .13, .3 + o.vh / o.h / .5)]], fy = m ? .3 : .5;
    var a = ez((f - .7) / .55), b = Math.pow(cl((f - 1.72) / .42), 1.7), p = [0, 1, 2].map(function (i) { return mix(mix(K[0][i], K[1][i], a), K[2][i], i < 2 ? ez((f - 1.62) / .4) : b); });
    var z = p[2], x = Math.min(0, Math.max(o.vw - o.w * z, o.vw / 2 - p[0] * o.w * z)), y = Math.min(0, Math.max(o.vh * lo - o.h * z, o.vh * fy - p[1] * o.h * z));
    o.k.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) scale(' + z.toFixed(4) + ')';
    var c = ez((f - 2.08) / .2), q = mix(1.14, 1, ez((f - 2.05) / .6)) * (m ? 1.32 : 1); op(o.l, c); o.k.style.visibility = c === 1 ? 'hidden' : '';
    o.l.style.transform = 'translate3d(' + Math.min(0, Math.max(o.vw - o.w * q, o.vw / 2 - o.lx * o.w * q)).toFixed(1) + 'px,' + (m ? Math.max(o.vh * lo - o.h * q, o.vh * .27 - .62 * o.h * q) : (o.vh - o.h * q) / 2).toFixed(1) + 'px,0) scale(' + q.toFixed(4) + ')';
    o.cards.forEach(function (e, i) { var on = i ? ez((f - i + .1) / .2) : 1, done = ez((f - i - .62) / .16); set(e, { o: mix(.55, 1, on), l: on * (1 - ez((f - i - .95) / .1) * (i < 2 ? 1 : 0)), k: done }); });
  });
  H.sh = H.el.querySelector('.gr-shade'); H.k = H.el.querySelector('.gr-k'); H.l = H.el.querySelector('.gr-l'); H.cards = A('.gr-cards>i', H.el);

  addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(frame); } }, { passive: true });
  addEventListener('resize', function () { if (D.documentElement.clientWidth !== W || W > 1000) { W = D.documentElement.clientWidth; measure(); } });
  addEventListener('load', measure); if (D.fonts && D.fonts.ready) D.fonts.ready.then(measure); if (rm.addEventListener) rm.addEventListener('change', measure);
  W = D.documentElement.clientWidth; measure();
})();
