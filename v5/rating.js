/* Αξιολόγηση: τα τέσσερα βήματα είναι κάρτες που στοιβάζονται με την κύλιση. Η θέση είναι καθαρό position:sticky· εδώ μόνο μετράμε.
   Κάρτα ψηλότερη από την οθόνη κολλά όταν φανεί το κάτω μέρος της, ώστε να διαβάζεται ολόκληρη. */
(function () {
  var ol = document.querySelector('.ax-steps'); if (!ol) return;
  var li = [].slice.call(ol.children), cards = li.map(function (e) { return e.firstElementChild; });
  var rm = matchMedia('(prefers-reduced-motion: reduce)'), tops = [], H = 0, tick = false, W = 0;
  var hdr = document.querySelector('header'), bar = document.querySelector('.mobile-actions,.call-bar,[data-mobile-bar]');
  function off() { ol.classList.remove('on'); ol.style.removeProperty('--h'); cards.forEach(function (c) { c.style.removeProperty('--c'); }); li.forEach(function (e) { e.style.top = ''; }); }
  function measure() {
    if (rm.matches) { off(); return; }
    ol.classList.add('on'); ol.style.setProperty('--h', 'auto');
    H = 0; cards.forEach(function (c) { H = Math.max(H, c.offsetHeight); });
    var vh = document.documentElement.clientHeight, h = hdr ? hdr.offsetHeight : 72, b = barH(), room = vh - h - b;
    if (H > room + 40) { off(); return; }   /* πολύ χαμηλή οθόνη: απλή λίστα, χωρίς στοίβα */
    var gap = innerWidth < 761 ? 10 : 14, want = innerWidth < 761 ? 0 : Math.min(480, room - 28 - gap * 3); H = Math.max(H, want);
    ol.style.setProperty('--h', H + 'px');
    var first = h + Math.max(14, Math.min(60, (room - H - gap * 3) / 2));
    tops = li.map(function (e, i) { var t = Math.round(Math.min(first + i * gap, vh - b - 12 - H)); e.style.top = t + 'px'; return t; });
    frame();
  }
  function barH() { var m = 0; [].forEach.call(document.querySelectorAll('body > *'), function (e) { var s = getComputedStyle(e); if (s.position === 'fixed' && s.display !== 'none' && e.offsetWidth > innerWidth * .9 && e.offsetHeight < 140) { var r = e.getBoundingClientRect(); if (r.top > innerHeight / 2) m = Math.max(m, innerHeight - r.top); } }); return m; }
  function frame() {
    tick = false; if (!ol.classList.contains('on')) return;
    var r = li.map(function (e) { return e.getBoundingClientRect().top; });
    cards.forEach(function (c, i) { var p = i < li.length - 1 ? Math.min(Math.max((r[i] + H - r[i + 1]) / H, 0), 1) : 0; c.style.setProperty('--c', p.toFixed(3)); });
  }
  function on() { if (!tick) { tick = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', on, { passive: true });
  /* στο κινητό η μπάρα διευθύνσεων αλλάζει μόνο το ύψος: δεν ξαναμετράμε, για να μην πηδά η σελίδα */
  addEventListener('resize', function () { if (innerWidth !== W || innerWidth > 1000) { W = innerWidth; measure(); } });
  addEventListener('load', measure); if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  if (rm.addEventListener) rm.addEventListener('change', measure);
  /* πληκτρολόγιο: αν ο σύνδεσμος είναι σε κάρτα που έχει σκεπαστεί, γυρίζουμε σε αυτή */
  ol.addEventListener('focusin', function (e) {
    if (!ol.classList.contains('on') || !e.target.matches(':focus-visible')) return; var i = li.indexOf(e.target.closest('.ax-step')), c = parseFloat(cards[i].style.getPropertyValue('--c')) || 0; if (c < .15) return;
    var y = ol.getBoundingClientRect().top + scrollY - tops[i], k; for (k = 0; k < i; k++) y += H + parseFloat(getComputedStyle(li[k + 1]).marginTop);
    scrollTo({ top: y, behavior: 'instant' });
  });
  W = innerWidth; measure();
})();
