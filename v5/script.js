/* Έκδοση 2β «Το νήμα, επίσημη». Ένα νήμα σε συντεταγμένες σελίδας: δύο καμβάδες (πίσω και μπροστά από το περιεχόμενο) κυλούν μαζί με τη σελίδα,
   ώστε να μη γλιστρούν ποτέ πάνω στη διάταξη. Οι διαδρομές χτίζονται από τα πραγματικά στοιχεία της σελίδας, μόνο σε αλλαγή μεγέθους. */
(function () {
'use strict';
var M = document.querySelector('.v2m'); if (!M || !window.Path2D) return;
var $ = function (s, r) { return (r || M).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || M).querySelectorAll(s)); };
var red = matchMedia('(prefers-reduced-motion: reduce)').matches, PI = Math.PI, TAU = PI * 2;
var cb = $('.v2-cb'), cf = $('.v2-cf'), gb = cb.getContext('2d'), gf = cf.getContext('2d');
var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; }, lerp = function (a, b, t) { return a + (b - a) * t; };
var ss = function (t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, q5 = function (t) { t = clamp(t, 0, 1); return t * t * t * (t * (6 * t - 15) + 10); };
var GREEN = [141, 198, 63], GREY = [88, 89, 91], SEVEN = [[141, 198, 63], [237, 28, 36], [0, 174, 239], [247, 148, 29], [112, 113, 116], [103, 168, 40], [252, 179, 80]];
var mix = function (a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
var css = function (c, o) { return 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + (o == null ? 1 : o) + ')'; };
var shCache = {};
function shade(c) { var k = (c[0] | 0) + '_' + (c[1] | 0) + '_' + (c[2] | 0); return shCache[k] || (shCache[k] = { d: css(mix(c, [22, 24, 20], .36)), m: css(c), l: css(mix(c, [255, 255, 255], .48)), t: css(mix(c, [18, 20, 16], .17)) }); }

/* ---------- σχοινί: σκιά, σώμα, φως, στρίψιμο ---------- */
function rope(g, X, Y, a, b, w, col, o) {
  if (b - a < 1) return; o = o || {};
  var p = trace(X, Y, a, b), i, s = shade(col), f = o.lift || 1, xa = o.cut ? Math.max(0, a - 1) : a, xb = o.cut ? Math.min(X.length - 1, b + 1) : b, lp = o.cut ? trace(X, Y, xa, xb) : p;
  g.lineJoin = 'round'; g.lineCap = o.cap || 'butt';
  if (o.cut) {
    var h = p, e0 = o.in0 || 0; if (e0 && b - a > 2 * e0) h = trace(X, Y, a + e0, b - e0);
    g.globalCompositeOperation = 'source-atop'; g.strokeStyle = 'rgba(30,32,36,.2)'; g.lineWidth = w * 1.9 + 3; g.stroke(h); g.globalCompositeOperation = 'destination-out'; g.lineWidth = w + o.cut; g.strokeStyle = '#000'; g.stroke(h); g.globalCompositeOperation = 'source-over';
  }
  g.strokeStyle = s.d; g.lineWidth = w; g.stroke(p);
  g.strokeStyle = s.m; g.lineWidth = w * .8; g.stroke(p);
  if (w > 3) {
    var st = w * .92, acc = st - ((((o.s0 || 0) - (xa < a ? Math.hypot(X[a] - X[xa], Y[a] - Y[xa]) : 0)) % st + st) % st), q = new Path2D(), dx, dy, L, u, nx, ny, x, y;
    for (i = xa + 1; i <= xb; i++) {
      dx = X[i] - X[i - 1]; dy = Y[i] - Y[i - 1]; L = Math.sqrt(dx * dx + dy * dy); if (!L) continue; dx /= L; dy /= L; nx = -dy; ny = dx; u = acc;
      while (u <= L) { x = X[i - 1] + dx * u; y = Y[i - 1] + dy * u; q.moveTo(x + (nx - dx) * w * .42, y + (ny - dy) * w * .42); q.quadraticCurveTo(x - dx * w * .04, y - dy * w * .04, x - (nx - dx) * w * .42, y - (ny - dy) * w * .42); u += st; }
      acc = u - L;
    }
    g.lineCap = 'round'; g.strokeStyle = s.t; g.lineWidth = Math.max(.7, w * .13); g.stroke(q);
  }
  g.save(); g.lineCap = o.cap || 'butt'; g.translate(-w * .12, -w * .2); g.strokeStyle = s.l; g.lineWidth = w * .2; g.stroke(lp); g.restore();
  if (o.sh) under(g, p, w, f, o.cap);
}
/* σκιά: μία συνεχής διαδρομή κάτω από ό,τι έχει ήδη σχεδιαστεί, ώστε να μη φαίνονται ενώσεις */
function under(g, p, w, f, cap) { g.save(); g.lineJoin = 'round'; g.lineCap = cap || 'butt'; g.globalCompositeOperation = 'destination-over'; g.translate(w * .28 * f, w * .75 * f); g.strokeStyle = 'rgba(40,42,46,.1)'; g.lineWidth = w * 1.05; g.stroke(p); g.strokeStyle = 'rgba(40,42,46,.045)'; g.lineWidth = w * 1.9; g.stroke(p); g.restore(); }
function ribbon(X, Y, a, b, wa, k, f) {
  var p = new Path2D(), i, j, l = [], r = []; for (i = a; i <= b; i++) { var i0 = Math.max(a, i - 1), i1 = Math.min(b, i + 1), dx = X[i1] - X[i0], dy = Y[i1] - Y[i0], L = Math.hypot(dx, dy) || 1, h = wa[i] * k / 2, x = X[i] + wa[i] * .28 * f, y = Y[i] + wa[i] * .75 * f; l.push(x - dy / L * h, y + dx / L * h); r.push(x + dy / L * h, y - dx / L * h); }
  p.moveTo(l[0], l[1]); for (j = 2; j < l.length; j += 2) p.lineTo(l[j], l[j + 1]); for (j = r.length - 2; j >= 0; j -= 2) p.lineTo(r[j], r[j + 1]); p.closePath(); return p;
}
function trace(X, Y, a, b) { var p = new Path2D(); p.moveTo(X[a], Y[a]); for (var i = a + 1; i <= b; i++) p.lineTo(X[i], Y[i]); return p; }

/* ---------- πένα: διαδρομή με σημεία, θέση κύλισης όπου σχεδιάζεται το καθένα (T), επίπεδο (F) και ιδιότητες (A) ---------- */
function Pen(x, y, t, at) { this.X = [x]; this.Y = [y]; this.T = [t]; this.F = [0]; this.over = []; this.marks = {}; this.at = at || {}; this.A = {}; for (var k in this.at) this.A[k] = [this.at[k]]; }
Pen.prototype = {
  n: function () { return this.X.length - 1; }, x: function () { return this.X[this.n()]; }, y: function () { return this.Y[this.n()]; }, t: function () { return this.T[this.n()]; },
  fin: function (i0, o) {
    var X = this.X, Y = this.Y, n = this.n(), i, L = [0], s = 0, t0 = this.T[i0], k, f; o = o || {};
    for (i = i0 + 1; i <= n; i++) { s += Math.hypot(X[i] - X[i - 1], Y[i] - Y[i - 1]); L.push(s); }
    var t1 = Math.max(t0, o.t != null ? o.t : Math.max(Y[n] + (this.lag || 0), t0 + s * .22));
    for (i = i0 + 1; i <= n; i++) { f = s ? L[i - i0] / s : 1; this.T[i] = lerp(t0, t1, f); this.F[i] = o.f ? 1 : 0; for (k in this.A) this.A[k][i] = lerp(this.at[k], o[k] != null ? o[k] : this.at[k], ss(f)); }
    for (k in this.A) if (o[k] != null) this.at[k] = o[k];
    return this;
  },
  l: function (x, y, o) { var i0 = this.n(), x0 = this.x(), y0 = this.y(), n = Math.max(1, Math.ceil(Math.hypot(x - x0, y - y0) / 5)); for (var i = 1; i <= n; i++) { this.X.push(lerp(x0, x, i / n)); this.Y.push(lerp(y0, y, i / n)); } return this.fin(i0, o); },
  c: function (a, b, c, d, x, y, o) {
    var i0 = this.n(), x0 = this.x(), y0 = this.y(), n = Math.max(6, Math.ceil((Math.hypot(a - x0, b - y0) + Math.hypot(c - a, d - b) + Math.hypot(x - c, y - d)) / 5)), i, t, u;
    for (i = 1; i <= n; i++) { t = i / n; u = 1 - t; this.X.push(u * u * u * x0 + 3 * u * u * t * a + 3 * u * t * t * c + t * t * t * x); this.Y.push(u * u * u * y0 + 3 * u * u * t * b + 3 * u * t * t * d + t * t * t * y); }
    return this.fin(i0, o);
  },
  dir: function () { var n = this.n(), i = Math.max(0, n - 1); return Math.atan2(this.Y[n] - this.Y[i], this.X[n] - this.X[i]); },
  h: function (x, y, ang, o) { o = o || {}; var a = o.a0 != null ? o.a0 : this.dir(), L = Math.hypot(x - this.x(), y - this.y()), k0 = (o.k0 || .4) * L, k1 = (o.k1 || .4) * L; return this.c(this.x() + Math.cos(a) * k0, this.y() + Math.sin(a) * k0, x - Math.cos(ang) * k1, y - Math.sin(ang) * k1, x, y, o); },
  arc: function (cx, cy, r, a0, a1, o) { var i0 = this.n(), n = Math.max(6, Math.ceil(Math.abs(a1 - a0) * r / 5)), i, a; for (i = 1; i <= n; i++) { a = lerp(a0, a1, i / n); this.X.push(cx + r * Math.cos(a)); this.Y.push(cy + r * Math.sin(a)); } return this.fin(i0, o); },
  poly: function (P, r, o) {
    for (var i = 0; i < P.length; i++) {
      var x0 = this.x(), y0 = this.y(), a = P[i], b = P[i + 1]; if (!b) { this.l(a[0], a[1], o); break; }
      var d1x = a[0] - x0, d1y = a[1] - y0, d2x = b[0] - a[0], d2y = b[1] - a[1], L1 = Math.hypot(d1x, d1y) || 1, L2 = Math.hypot(d2x, d2y) || 1; d1x /= L1; d1y /= L1; d2x /= L2; d2y /= L2;
      var th = Math.acos(clamp(d1x * d2x + d1y * d2y, -1, 1)), rr = a[2] || r, tl = Math.min(rr * Math.tan(th / 2), L1 * .98, L2 * (P[i + 2] ? .5 : .98)); rr = tl / Math.tan(th / 2);
      this.l(a[0] - d1x * tl, a[1] - d1y * tl); var s = d1x * d2y - d1y * d2x > 0 ? 1 : -1, cx = this.x() - d1y * s * rr, cy = this.y() + d1x * s * rr, a0 = Math.atan2(this.y() - cy, this.x() - cx); this.arc(cx, cy, rr, a0, a0 + s * th);
    }
    return this;
  },
  /* θηλιά: al = πλευρά του σταυρώματος, s = φορά */
  loop: function (cx, cy, r, al, s, name, o) {
    var D = .46, a0 = al + s * D, tx = -s * Math.sin(a0), ty = s * Math.cos(a0), ox = r / Math.cos(D), X = cx + ox * Math.cos(al), Y = cy + ox * Math.sin(al), sx = cx + r * Math.cos(a0), sy = cy + r * Math.sin(a0); o = o || {};
    this.h(X, Y, Math.atan2(ty, tx), { t: o.t, k0: o.k0, k1: o.k1 || .3 }); var T0 = this.t(); this.l(sx, sy); this.arc(cx, cy, r, a0, a0 + s * (TAU - 2 * D), { t: Math.max(T0, sy) + (o.span || r * 1.1) });
    var e = this.n(), k = Math.ceil(2 * r * Math.tan(D) / 5) + 2; this.over.push([e, e + k]); if (name) this.marks[name] = [T0, this.t()]; this.l(X, Y); return this;
  },
  done: function (o) { var i, s = 0; this.S = [0]; for (i = 1; i < this.X.length; i++) { s += Math.hypot(this.X[i] - this.X[i - 1], this.Y[i] - this.Y[i - 1]); this.S[i] = s; if (this.T[i] < this.T[i - 1]) this.T[i] = this.T[i - 1]; } for (var k in o) this[k] = o[k]; return this; }
};

/* ---------- κατάσταση ---------- */
var W, VH, MT, HH, dpr, CH, top = -1, mob, w0, gut, paths = [], braids = [], hero, peak = {}, marks = [], rowsY = [], headS = 0, raf = 0, last = 0, ready = false;
var elRows = $$('.v2-row'), elSt = $$('.v2-st'), elV = $$('.v2-mt li'), elCe = $$('.v2-ce'), elWay = $$('.v2-way li'), elPe = $$('.v2-pe'), room = $('.v2-room'), idx = $('.v2-idx'), stage = $('.v2-stage'), pk = $('.v2-peak'), pt = $('.v2-pt'), gs = $('.v2-stage canvas').getContext('2d'), vals = {}, ids = 0, hoverRow = -1, elLi = $$('.v2-th li'), elTk = $$('.v2-tk li'), elJn = $('.v2-jn'), twist, clock = 0, run = false;
function R(e) { if (typeof e === 'string') e = $(e); var r = e.getBoundingClientRect(), m = M.getBoundingClientRect(); return { x: r.left - m.left, y: r.top - m.top, w: r.width, h: r.height, r: r.right - m.left, b: r.bottom - m.top, cx: (r.left + r.right) / 2 - m.left, cy: (r.top + r.bottom) / 2 - m.top }; }
function set(el, k, v) { v = Math.round(v * 500) / 500; var kk = (el.v2id || (el.v2id = ++ids)) + k; if (vals[kk] !== v) { vals[kk] = v; el.style.setProperty(k, v); } }

/* ---------- αρχή: η γραμμή περνά από τέσσερις στάσεις και στη «Θεραπεία» ανεβαίνει και σχεδιάζει, με μία μονοκοντυλιά, τα τέσσερα πέταλα του σήματος. Μία φορά, στο άνοιγμα ---------- */
var LEAF = [[.3, .035, .42, .035, .54, .035], [.81, .035, 1, .225, 1, .5], [1, .82, .82, 1, .5, 1], [.225, 1, .035, .81, .035, .54], [.035, .42, .035, .3, 0, 0]], T0 = 1500, TP = 560;
var hv = $('.v2-hero').getAttribute('data-h'), HB = {
  /* πέταλα */
  p: function () {
    var dots = elWay.map(function (e) { return R($('.v2-dot', e)); }), f = R('.v2-fl'), a = f.w / 2, b = f.h / 2, way = new Pen(dots[0].cx, dots[0].cy, 0), segs = [], t = mob ? 0 : T0;
    dots.forEach(function (d, j) { if (j) way.l(d.cx, d.cy); d.i = way.n(); });
    if (!mob) { var y = dots[3].cy, r = Math.max(20, f.cx - dots[3].cx); way.c(dots[3].cx + r * .55, y, f.cx, y - r * .45, f.cx, y - r).l(f.cx, f.cy); }
    way.done({ col: GREEN, t0: mob ? TP * 4 : 0, d: T0, track: 1 }); way.on = dots.map(function (d, j) { return [way.S[d.i] - 5, elWay[j]]; });
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (s, j) {
      var p = new Pen(f.cx, f.cy, 0), v = j % 2 === 0; LEAF.forEach(function (c) { var q = [], k; for (k = 0; k < 6; k += 2) q.push(f.cx + s[0] * a * c[v ? k + 1 : k], f.cy + s[1] * b * c[v ? k : k + 1]); p.c.apply(p, q); });
      p.done({ col: SEVEN[j], t0: t + TP * j, d: TP, track: 1 }); p.on = [[p.S[p.n()] * .3, elPe[j]]]; segs.push(p);
    });
    segs.push(way); return segs;
  },
  /* σκαλοπάτια: η γραμμή ανεβαίνει πάνω από τις τέσσερις φωτογραφίες */
  a: function () {
    var li = $$('.v2-sa li'), b = li.map(function (e) { return R($('.v2-sp', e)); }), g = b[1].x - b[0].r, h = w0 / 2, P = [], p = new Pen(b[0].x + h, b[0].y - h, 0);
    b.forEach(function (q, j) { if (j) { var x = b[j - 1].r + g / 2; P.push([x, b[j - 1].y - h], [x, q.y - h]); } }); P.push([mob ? b[3].r : W + 12, b[3].y - h]);
    p.poly(P, mob ? 7 : 20).done({ col: GREEN, t0: 0, d: 2600, track: 1 }); p.on = b.map(function (q, j) { for (var i = 0; i < p.n() && p.X[i] < q.x + 2; i++); return [j ? p.S[i] : 0, li[j]]; }); return [p];
  },
  /* επτά γραμμές: από το χέρι του παιδιού σε κάθε θεραπεία */
  b: function () {
    var k = R('.v2-kid'), li = $$('.v2-sb li'), z = k.w / 368, hx = k.x + (466 - 176) * z, hy = k.y + 344 * z, w = w0 * (mob ? 1 : 1.5);
    return li.map(function (e, j) {
      var b = R($('i', e)), p = new Pen(hx, hy, 0), o = (j - 3) * w * 1.12, m;
      if (mob) { m = b.x - 14 - (6 - j) * w * 1.7; p.c(hx + 30, hy + 10, m + (6 - j) * 2, hy + 30, m, li[0].getBoundingClientRect().top - M.getBoundingClientRect().top - 8).poly([[m, b.cy, 10], [b.cx, b.cy]], 10); }
      else { m = hx + Math.max(26, k.w * .16); p.c(hx + 12, hy, m - 14, hy + o, m, hy + o); p.c(lerp(m, b.cx, .5), hy + o, lerp(m, b.cx, .42), b.cy, b.cx, b.cy); }
      p.done({ col: SEVEN[j], t0: 200 + j * 190, d: 1500, w: w, ease: 1, track: 1 }); p.on = [[p.S[p.n()] - b.w * .8, e]]; return p;
    });
  },
  /* το παιδί κάθεται πάνω στη γραμμή και κρατά τις επτά θεραπείες */
  e: function () {
    var k = R('.v2-kid'), li = $$('.v2-sb li'), z = k.w / 368, hx = k.x + (468 - 176) * z, hy = k.y + 342 * z, w = w0 * (mob ? 1 : 1.6), S;
    S = li.map(function (e, j) {
      var b = R($('i', e)), p = new Pen(hx, hy, 0), m, iw = $('i', e).offsetWidth, x1 = b.cx - iw * .64;
      if (mob) { w = 3.3; m = k.y + 354 * z + 2 + (6 - j) * 3.6; p = new Pen(-12, m, 0).poly([[b.cx, m, 9 + j * 1.1], [b.cx, b.cy - iw * .6]], 9 + j * 1.1); p.done({ col: SEVEN[j], t0: 60 + (6 - j) * 80, d: 700 + j * 110, w: w, ease: 1, id: j }); p.on = [[p.S[p.n()] - 12, e]]; return p; }
      else { var q = lerp(76, 12, Math.pow(j / 6, .8)) * PI / 180, ds = Math.hypot(x1 - hx, b.cy - hy) * .5; p.c(hx + Math.cos(q) * ds, hy - Math.sin(q) * ds, lerp(x1, hx, .62), b.cy, x1, b.cy); }
      p.done({ col: SEVEN[j], t0: 1900 + j * 120, d: 1150, w: w, ease: 1, id: j }); p.on = [[p.S[p.n()] - iw * .5, e]]; return p;
    });
    if (!mob) { var g = new Pen(-12, k.y + 354 * z, 0).l(W + 12, k.y + 354 * z).done({ col: GREEN, t0: 0, d: 1300, ease: 1, on: [] }); S.unshift(g); }
    return S;
  },
  /* μεγάλη φωτογραφία: η γραμμή κλείνει το λευκό φύλλο του τίτλου */
  c: function () {
    var t = R('.v2-ht'), f = R('.v2-sc'), h = w0 / 2, p = mob ? new Pen(-10, f.b, 0).l(W + 12, f.b) : new Pen(-10, t.y, 0).poly([[t.r, t.y, 44], [t.r, t.b - h, 6], [W + 12, t.b - h]], 44);
    return [p.done({ col: GREEN, t0: 0, d: 2400, ease: 1, on: [] })];
  },
  /* μωσαϊκό: η γραμμή περνά από τους αρμούς */
  d: function () {
    var li = $$('.v2-sd li'), b = li.map(R), p, g;
    if (mob) { g = b[1].y - b[0].b; p = new Pen(-10, b[0].b + g / 2, 0).l(W + 12, b[0].b + g / 2); }
    else { g = b[1].x - b[0].r; p = new Pen(b[0].x - g / 2, -10, 0).poly([[b[0].x - g / 2, b[0].b + g / 2], [b[1].x - g / 2, b[0].b + g / 2], [b[1].x - g / 2, b[1].b + g / 2], [W + 12, b[1].b + g / 2]], 16); }
    p.done({ col: GREEN, t0: 0, d: 2600 }); p.on = [0, 3, 1, 4, 2, 5, 6].map(function (j, k) { return [p.S[p.n()] * k * .13 + 1, li[j]]; }); return [p];
  }
};
function buildHero() { var S = HB[hv](); hero = { segs: S, end: Math.max.apply(0, S.map(function (p) { return p.t0 + p.d; })), bottom: pin ? R(runway).b : R('.v2-hero').b, oy: R('.v2-hero').y }; if (pin) { hero.a = R(runway).y - hdH; hero.len = runway.offsetHeight - sec.offsetHeight; } }
/* η γραμμή που δείχνει ο επισκέπτης δυναμώνει και πάλλεται σαν χορδή, οι άλλες ξεθωριάζουν */
var kid = $('.v2-kb .v2-kid'), items = [], lis = kid ? $$('.v2-kb li') : [], touched = false, says = $$('.v2-say p'), act = -1, H7 = [0, 0, 0, 0, 0, 0, 0], F7 = 0, pl = 0, PX = [], PY = [];
/* κινητό, Β2: η πρώτη οθόνη μένει ακίνητη και η κύλιση ανάβει μία μία τις θεραπείες. Κάθε βήμα: το χρώμα τρέχει στο νήμα (GO), φτάνει στο πέταλο, το παιδί αντιδρά */
var sec = $('.v2-hero'), runway = kid && $('.v2-run'), pin = false, hdH = 0, after, ch, gh, hr = 1, sq = null, UN = 7.35, GO = .3, now, h1 = $('.v2-ht h1'), CTA = ['τη Λογοθεραπεία', 'την Εργοθεραπεία', 'την Ειδική Αγωγή', 'την Ψυχοθεραπεία', 'τη Συμβουλευτική γονέων', 'τις Ομάδες', 'την Παιγνιοθεραπεία'], ARR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>', cue, lit = -1, hov = -1, lq = 0, mpx = -1, mpy = -1;
function makeNow() {
  now = document.createElement('div'); now.className = 'v2-now'; now.setAttribute('aria-hidden', 'true');
  now.innerHTML = lis.map(function (e, i) { var l = $('a', e), n = $('span', l).cloneNode(true), sm = n.querySelector('small'), t = sm ? sm.textContent : ''; if (sm) sm.remove();
    return '<div style="--c:' + e.style.getPropertyValue('--c') + '"><p class="e"><i>' + $('i', l).innerHTML + '</i>Υπηρεσία ' + (i + 1) + ' από 7</p><p class="n">' + n.textContent.trim() + (t ? ' <small>' + t + '</small>' : '') + '</p><p class="d">' + says[i + 1].textContent + '</p><a tabindex="-1" href="' + l.getAttribute('href') + '">Δείτε ' + CTA[i] + ARR + '</a></div>'; }).join('');
  $('.v2-ht').appendChild(now);
}
function setPin() {
  if (!runway) return; var w = M.clientWidth, m = w < 900, bar = document.querySelector('.callbar'), on = !red && !(m && matchMedia('(max-height:480px) and (orientation:landscape)').matches), box, need, k0, k1, hh;
  hdH = document.querySelector('header').offsetHeight; runway.style.setProperty('--hd', hdH + 'px'); runway.style.setProperty('--cb', (bar ? bar.offsetHeight : 0) + 'px'); sec.style.removeProperty('--kw'); h1.style.minHeight = ''; if (on && !now) makeNow();
  if (on && !ch) { after = document.createElement('div'); after.className = 'v2-after'; ch = document.createElement('canvas'); ch.className = 'v2-hcv'; ch.setAttribute('aria-hidden', 'true'); gh = ch.getContext('2d'); cue = document.createElement('p'); cue.className = 'v2-cue'; cue.setAttribute('aria-hidden', 'true'); cue.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M6 13l6 6 6-6"/></svg>Κυλήστε για τις επτά υπηρεσίες μας'; }
  /* στο κινητό το κείμενο κάτω από τον τίτλο πηγαίνει μετά τη σταθερή οθόνη */
  if (on && m && !after.parentNode) { after.appendChild($('.v2-hs')); after.appendChild($('.v2-act')); runway.parentNode.insertBefore(after, runway.nextSibling); }
  if (on && m) {
    runway.classList.add('pin'); h1.style.minHeight = Math.ceil(Math.max.apply(0, $$('.v2-now>div').map(function (e) { return e.offsetHeight; }))) + 'px'; box = sec.clientHeight; k0 = kid.getBoundingClientRect().width; need = $('.v2-kb').getBoundingClientRect().bottom - sec.getBoundingClientRect().top + 10; k1 = k0 + (box - need) / 1.223;
    if (k1 < 88) on = false; else sec.style.setProperty('--kw', Math.round(Math.min(k1, w * .56, 380)) + 'px');
  } else if (on) { hh = sec.offsetHeight; if (hh + 10 > innerHeight - hdH) on = false; else { runway.style.setProperty('--sh', hh + 'px'); runway.classList.add('pin'); } }
  if (!(on && m) && after && after.parentNode) { $('.v2-ht').appendChild($('.v2-hs')); $('.v2-ht').appendChild($('.v2-act')); after.remove(); }
  if (on) now.style.top = h1.offsetTop + 'px';
  if (on) { if (!ch.parentNode) { sec.appendChild(ch); sec.appendChild(cue); } hh = sec.clientHeight + (m ? 0 : 20); hr = Math.min(devicePixelRatio || 1, 2.5, Math.sqrt(9e6 / (w * hh))); ch.width = Math.round(w * hr); ch.height = Math.round(hh * hr); ch.style.height = hh + 'px'; }
  else if (ch) { ch.remove(); cue.remove(); h1.style.minHeight = ''; runway.classList.remove('pin'); lis.forEach(function (e) { e.classList.remove('got'); }); }
  if (pin !== on) { sq = null; lit = hov = -1; if (act >= 0) show(-1); } pin = on;
  if (items[0]) { $('span', items[0]).textContent = pin ? 'Κυλήστε για τις επτά υπηρεσίες μας' : 'Αγγίξτε ένα πέταλο για κάθε θεραπεία.'; items[0].parentNode.setAttribute('aria-live', pin ? 'off' : 'polite'); }
}
function seek(y, dt) {
  var q = clamp((y - hero.a) / hero.len, 0, 1) * UN, d, a; if (sq == null) sq = q; if (clock < hero.end) return run;
  if (Math.abs(q - lq) > .03) { hov = -1; runway.classList.add('mv'); } lq = q;
  d = q - sq; sq = Math.abs(d) < .004 ? q : sq + clamp(d * (1 - Math.pow(.02, dt / 260)), -dt / 130, dt / 130);
  a = Math.min(6, Math.floor(sq - GO)); if (a !== lit) { lit = a; lis.forEach(function (e, j) { e.classList.toggle('got', j <= a); }); cue.classList.toggle('off', a >= 6); }
  if (hov >= 0) a = hov; if (a !== act) show(a); return sq !== q;
}
function show(i) { if (i === act) return; act = i; if (pin && i >= 0) kid.classList.remove('wave'); items.forEach(function (e, j) { e.classList.toggle('on', j === i + 1); if (j) lis[j - 1].classList.toggle('sel', j === i + 1); }); pl = i < 0 ? 0 : 1; if (i < 0) kid.removeAttribute('data-on'); else kid.setAttribute('data-on', i); says.forEach(function (e, j) { e.classList.toggle('on', j === i + 1); }); if (runway) { runway.classList.toggle('act', i >= 0); if (now) $$('.v2-now>div').forEach(function (e, j) { e.classList.toggle('on', j === i); }); if (i < 0) M.style.removeProperty('--tn'); else M.style.setProperty('--tn', css(mix(SEVEN[i], [252, 252, 250], i === 1 || i === 4 ? .88 : .83))); } wake(); }
function live(dt) {
  if (!kid) return false; var k = red ? 1 : 1 - Math.pow(.02, dt / 260), mv = false, j, to; for (j = 0; j < 7; j++) { to = j === act ? 1 : 0; H7[j] += (to - H7[j]) * k; if (Math.abs(to - H7[j]) < .01) H7[j] = to; else mv = true; }
  to = act < 0 ? 0 : 1; F7 += (to - F7) * k; if (Math.abs(to - F7) < .01) F7 = to; else mv = true; if (pl) { pl += dt; if (red || pl > 900) pl = 0; else mv = true; } return mv;
}
function pluck(p, n) { var A = (mob ? 5 : 9) * Math.exp(-pl / 260) * Math.sin(pl * .045), L = p.S[n], i, a, b, dx, dy, l, u; for (i = 0; i <= n; i++) { a = Math.max(0, i - 1); b = Math.min(n, i + 1); dx = p.X[b] - p.X[a]; dy = p.Y[b] - p.Y[a]; l = Math.hypot(dx, dy) || 1; u = A * Math.sin(PI * p.S[i] / L); PX[i] = p.X[i] - dy / l * u; PY[i] = p.Y[i] + dx / l * u; } PX.length = PY.length = n + 1; }
function drawHero(dt, y) {
  var mv = live(dt), g = pin ? gh : gf; if (pin) { mv = seek(y, dt) || mv; gh.setTransform(hr, 0, 0, hr, 0, 0); gh.clearRect(0, 0, W, ch.height); gh.translate(0, -hero.oy); }
  var H = hero; if (red) clock = H.end; else if (run) clock = Math.min(H.end, clock + dt * (y > VH * .15 ? 2.6 : 1));
  gb.save(); gb.lineCap = gb.lineJoin = 'round'; gb.strokeStyle = '#d3d5d2'; gb.lineWidth = Math.max(2, w0 * .5); H.segs.forEach(function (p) { if (p.track && clock < p.t0 + p.d) gb.stroke(trace(p.X, p.Y, 0, p.n())); }); gb.restore();
  H.segs.forEach(function (p) {
    var e = clamp((clock - p.t0) / p.d, 0, 1), n = p.n(), s, i; if (p.ease) e = ss(e); s = e * p.S[n]; for (i = 0; i < n && p.S[i] < s; i++); if (i > 1) {
      var X = p.X, Y = p.Y, ww = p.w || w0, cc = p.col; if (p.id != null && kid) { var hh = H7[p.id]; ww *= 1 + .5 * hh; cc = mix(cc, [214, 215, 212], Math.round(F7 * (1 - hh) * 9) / 9 * (mob ? 0 : .82)); if (pl && p.id === act && i === n) { pluck(p, n); X = PX; Y = PY; } }
      if (pin && p.id != null) {
        var f0 = clamp((sq - p.id) / GO, 0, 1), f = Math.max(f0, H7[p.id]), L = f * p.S[n], wb = mob ? 2.8 : p.w * .55, wd = mob ? 3.6 : p.w * .85, m = 0; while (m < n && p.S[m] < L) m++;
        rope(g, X, Y, 0, i, mob ? 2 : 2.6, mix(p.col, [244, 244, 242], .3), { s0: 0, sh: 1, cap: 'round' });
        if (f > 0 && m > 1) { rope(g, X, Y, 0, m, wb + wd * H7[p.id], p.col, { s0: 0, sh: 1, cap: 'round' }); if (f0 > 0 && f0 < 1 && f === f0) { g.beginPath(); g.arc(X[m], Y[m], mob ? 6.5 : p.w * 1.35, 0, TAU); g.fillStyle = css(p.col); g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#fff'; g.stroke(); } }
      } else rope(g, X, Y, 0, i, ww, cc, { s0: 0, sh: 1, cap: 'round' });
    }
    p.on.forEach(function (o) { var g = e > 0 && s >= o[0]; if (o[1].v2g !== g) { o[1].v2g = g; o[1].classList.toggle('in', g); } });
  });
  if (kid && !kid.v2w && clock >= H.end) { kid.v2w = 1; if (!red) { kid.classList.add('wave'); setTimeout(function () { kid.classList.remove('wave'); if (mob && !pin && act < 0 && !touched) show(0); }, 2300); } }
  return mv || (run && clock < H.end);
}

/* ---------- διαδρομές σελίδας ---------- */
function build() {
  paths = []; braids = []; marks = []; gut = R('.v2-wh').x; var d = parseFloat(getComputedStyle(document.body).getPropertyValue('--d')) || 9, k;
  var ml = mob ? 9 : Math.max(20, gut * .46), mr = W - ml, q0 = R($('.v2-nd', elLi[0])).cy;
  /* α. από τις γραμμές ως τον χώρο */
  var yh = pin && mob ? R(after).b : R('.v2-hero').b, p = mob ? new Pen(ml, yh, yh).l(ml, q0) : new Pen(R('.v2-lf img').x - 30, q0, q0), qy = elLi.map(function (e) { return R($('.v2-nd', e)).cy; }), lf = R('.v2-lf img'), nums = elSt.map(function (e) { return R($('.v2-num', e)); }), rm = R('.v2-rm'), ih = R('.v2-idx h2');
  var ly = lf.y, lc = lf.x - 30, rail = mob ? ml : lc;
  qy.forEach(function (y, j) { if (j) p.l(rail, y); marks.push(['qa' + j, [p.t() - 6, p.t() + 80]]); });
  /* τρία θέματα, τρία νήματα: το πράσινο έρχεται από τις σκέψεις, τα άλλα δύο ξεκινούν από το θέμα τους. Πλέκονται και συνεχίζουν ως ένα */
  var pt3 = mob ? 7 : w0 * 1.95, jn = R(elJn), sd = mob ? 1 : -1, C3 = [GREEN, SEVEN[2], SEVEN[3]], jy = jn.y - (mob ? 14 : 6), je = jn.b + (mob ? 14 : 6), S3;
  p.l(rail, jy); S3 = elTk.map(function (e, j) {
    var y = R($('div', e)).b, c = R($('i', e)).cx, x = rail + sd * pt3 * j, r = mob ? 10 : 18, q = new Pen(c, y, y); marks.push(['tk' + j, [y - 30, y + 26]]);
    q.l(x + sd * r, y, { t: y + Math.abs(c - x) * (mob ? .4 : .26) }); q.arc(x + sd * r, y + r, r, -PI / 2, sd > 0 ? -PI : 0); if (j) q.l(x, jy); paths.push(q.done({ w: w0, col: C3[j] })); return q;
  });
  paths.push(p.done({ w: w0, col: GREEN })); twist = twistBuild(rail + sd * pt3, jy, mob ? 33 : rail, je, sd * pt3, mob ? 14 : Math.max(17, w0 * 4.6), mob ? 1.18 : 1.3, Math.max(p.t(), S3[2].t()), C3); marks.push(['jn0', [lerp(twist.T[0], twist.t1, .15), lerp(twist.T[0], twist.t1, .6)]]);
  p = new Pen(mob ? 33 : rail, je, twist.t1); if (mob) p.h(ml, je + 58, PI / 2, { a0: PI / 2, k0: .5, k1: .5 });
  nums.forEach(function (n, j) {
    var r = n.w / 2;
    if (mob) { p.l(p.x(), Math.max(p.y() + 5, n.y - 40)); p.loop(n.cx, n.cy, r, PI, -1, 'st' + j, { span: VH * .16 }); p.h(ml, n.b + 26, PI / 2, { k0: .4, k1: .5 }); }
    else { p.l(lc, Math.max(p.y() + 5, n.cy - r - 34)); p.loop(n.cx, n.cy, r, PI, -1, 'st' + j, { span: VH * .13 }); p.h(lc, n.b + 30, PI / 2, { k0: .4, k1: .5 }); }
  });
  /* το σχέδιο μέσα στη θηλιά αρχίζει πριν κλείσει ο κύκλος */
  nums.forEach(function (n, j) { var m = p.marks['st' + j]; marks.push(['sc' + j, [lerp(m[0], m[1], .4), m[1] + VH * (mob ? .12 : .14)]]); });
  function span(P, i0, t1) { var n = P.n(), i, a = P.T[i0]; t1 = Math.max(a, t1); for (i = i0 + 1; i <= n; i++) P.T[i] = lerp(a, t1, (i - i0) / (n - i0)); }
  var x0 = gut + 3 * d;
  if (mob) p.l(ml, ih.y - 96).h(x0, ih.y - 24, PI / 2, { k0: .5, k1: .5, t: ih.y + 10 });
  else p.l(lc, rm.y + 40).h(x0, rm.b - 30, PI / 2, { k0: .5, k1: .4 }).l(x0, ih.y - 26);
  paths.push(p.done({ w: w0, col: GREEN })); for (k in p.marks) marks.push([k, p.marks[k]]);
  /* β. επτά κλωστές */
  var ys = p.y(), ts = p.t(), wv = R('.v2-weave'), br = R('.v2-braid'), yR = mob ? Math.round(wv.y + 20) : wv.y + 40, xrC = mob ? W - 7 - 3 * d : W - gut - 3 * d, tb = 0, w1 = mob ? 3 : d * .62, lanes = [];
  rowsY = elRows.map(function (e) { var r = R(e), n; if (!mob) return r.b; n = R($('.v2-nm', e)).b + 13; e.style.setProperty('--ly', Math.round(n - r.y)); return n; });
  SEVEN.forEach(function (c, i) {
    var xl = gut + (6 - i) * d, xr = xrC + (3 - i) * d, y = rowsY[i], q = new Pen(x0, ys, ts), r = mob ? 9 : 18;
    q.h(xl, ys + (mob ? 90 : 130), PI / 2, { a0: PI / 2, k0: .5, k1: .5 }); q.l(xl, y - r); q.arc(xl + r, y - r, r, PI, PI / 2); q.l(xr - r, y, { t: q.t() + (xr - xl) * (mob ? .5 : .26) }); q.arc(xr - r, y + r, r, -PI / 2, 0); q.l(xr, yR, { t: Math.max(q.t(), yR + 90) });
    marks.push(['bd' + i, [y - 30, y + 26]]); tb = Math.max(tb, q.t()); lanes.push(q);
  });
  lanes.forEach(function (q, i) { paths.push(q.done({ w: w1, col: SEVEN[i] })); });
  /* γ. κορδέλα: πλέξη, 29, ένωση */
  var b29 = R('.v2-29'), H = b29.h * .98, u = function (a) { return b29.x + a * H; }, v = function (a) { return b29.y + a * H; }, d9 = H * (mob ? .0262 : .0205), me = R('.v2-means'), mt = R('.v2-mt'), cy = br.cy, rc = 3 * d + (mob ? 14 : 50), off = Math.max(140, W * .1), am = br.h * (mob ? .33 : .37), a = PI / 180;
  var c = new Pen(xrC, yR, tb, { d: d, m: 0, a: 0, w: w1 }); c.lag = 60;
  c.l(xrC, cy - rc); c.arc(xrC - rc, cy - rc, rc, 0, PI / 2, { a: am * .45, t: Math.max(c.t() + 10, cy - VH * .05), w: mob ? 5 : d * .95 }); var i1 = c.n();
  c.l(W * .78, cy, { m: 1, a: am, w: mob ? 7 : Math.max(7, W * .0056), t: Math.max(c.t(), cy + VH * .06) }); c.l(W * .22, cy, { a: am * .62, t: cy + VH * .3 }); c.l(-off, cy, { a: am * .3, t: cy + VH * .42 }); var i2 = c.n();
  c.poly([[-off - 200, cy, 90], [-off - 200, v(.63), 90], [-off, v(.63)]], 90); c.at.m = 0; c.at.d = d9; c.at.w = d9 * (mob ? .74 : .6); c.l(Math.min(u(-.16), -2), v(.63)); span(c, i2, v(0) - VH * .15); var iA = c.n(), t0 = c.t(), tt = function (f, o) { o = o || {}; o.t = lerp(t0, v(0) + VH * (mob ? .3 : .44), f); return o; };
  c.h(u(.34 - .25 * .966), v(.32 + .25 * .259), -PI / 2 - 15 * a, tt(.08, { k0: .62, k1: .42 })); c.arc(u(.34), v(.32), .25 * H, 165 * a, 398 * a, tt(.32));
  c.h(u(.235), v(.755), Math.atan2(.69, -.72), tt(.44, { k0: .3, k1: .3 })); c.poly([[u(.06), v(.925), .078 * H], [u(.78), v(.925)]], .078 * H, tt(.55));
  c.h(u(1.40), v(.32), -PI / 2, tt(.72, { k0: .52, k1: .55 })); c.arc(u(1.14), v(.32), .26 * H, 0, -270 * a, tt(.92)); var x1 = c.n(); c.l(W + off, v(.58), tt(1.06)); var iE = c.n(); span(c, iA, v(0) + VH * (mob ? .32 : .5)); var x2 = x1 + Math.ceil(.42 * H / 5), x1b = x1 + Math.floor(.12 * H / 5);
  var yM = mob ? R('.v2-mf').b + 34 : me.y + (mt.y - me.y) * .5, xj = mob ? W * .3 : W * .4;
  c.poly([[W + off + 200, v(.58), 90], [W + off + 200, yM, 90], [W + off, yM]], 90); c.at.d = d9 * .8; c.at.w = d9 * .6; var i3 = c.n(); span(c, iE, yM - 40);
  c.l(lerp(xj, W, .62), yM, { t: yM + 60 }); c.l(lerp(xj, W, .3), yM, { m: 1, a: d9 * 1.5, w: w0 * .85, d: d9 * .3, t: yM + 130 }); c.l(xj, yM, { a: 1, d: 0, w: w0 * .5, t: yM + 200 }); var i4 = c.n(); c.done(); braidBuild(c, [[i1, i2, mob ? 2.05 : 2.6, 0], [i3, i4, mob ? 3 : 4, 1]], [x1b, x2]);
  /* δ. ένα νήμα ως το παιδί */
  var pr = R(pk); peakBuild(); var e = new Pen(xj + 6, yM, yM + 196), mf = R('.v2-mf img');
  if (mob) e.h(ml, yM + 30, PI / 2, { a0: PI, k0: .6, k1: .5 }).l(ml, R('.v2-mt ul').b - 20).h(peak.ex, pr.y + 2, PI / 2, { k0: .5, k1: .5 });
  else e.h(mf.x + mf.w * .84, mf.y + 30, PI / 2, { a0: PI, k0: .5, k1: .5 }).l(mf.x + mf.w * .84, mf.b + 20).h(peak.ex, pr.y + 2, PI / 2, { k0: .5, k1: .5 });
  paths.push(e.done({ w: w0, col: GREEN }));
  /* ε. τέσσερις στάσεις */
  if (red) { var z = peak.inn, zz = new Pen(z.X[0], z.Y[0] + pr.y, 0); zz.X = z.X.slice(); zz.Y = z.Y.map(function (q) { return q + pr.y; }); zz.T = z.T.slice(); zz.F = z.F.slice(); paths.push(zz.done({ w: w0, col: GREEN, end: 1 })); }
  var f = red ? new Pen(W + 20, pr.b - 30, 0).poly([[ml, pr.b - 28, 34], [ml, pr.b + 20]], 34) : new Pen(ml, pr.b - 2, pr.b - VH * .1), st = elCe.map(function (q) { return R($('.v2-stop', q)); }), lr = mob ? 19 : 18;
  st.forEach(function (s, j) {
    var yy = s.cy - lr * 1.115;
    if (!mob) { if (!j) f.poly([[ml, yy - 6, 34], [s.cx - lr * 1.5, yy - 6]], 34); var t4 = f.t(); f.loop(s.cx, s.cy, lr, -PI / 2, 1, 'ce' + j, { t: t4 + (j ? VH * .055 : 4), span: VH * .02, k0: .12, k1: .06 }); }
    else if (j % 2 === 0) { f.poly([[ml, yy - 4, 14], [s.cx - lr * 1.6, yy - 4]], 14); f.loop(s.cx, s.cy, lr, -PI / 2, 1, 'ce' + j); f.h(s.cx + 80, yy, 0); f.l(mr - 14, yy); f.arc(mr - 14, yy + 14, 14, -PI / 2, 0); }
    else { f.poly([[mr, yy, 14], [s.cx + 80, yy]], 14); f.loop(s.cx, s.cy, lr, -PI / 2, -1, 'ce' + j); if (j < 3) f.h(ml, s.cy + 40, PI / 2, { k0: .5, k1: .5 }); }
  });
  if (mob) f.h(ml + 4, st[3].cy + 34, PI * .5); else { var lx2 = f.x(); f.h(lerp(lx2, W - gut, .75), st[3].cy - 6, .25, { k0: .3, k1: .3 }).h(W - gut - 6, st[3].cy + 26, PI * .62, { k0: .5, k1: .5 }); }
  paths.push(f.done({ w: w0, col: GREEN, end: 1 })); for (k in f.marks) marks.push([k, f.marks[k]]);
}
function twistBuild(x0, y0, x1, y1, off, am, turns, t0, col) {
  var n = Math.round((y1 - y0) / 2.5), B = { n: n, T: [], S: [], L: [], ch: [], y0: y0, y1: y1, t1: Math.max(y1, t0 + (y1 - y0) * .7), col: col }, i, s;
  for (i = 0; i <= n; i++) { B.T[i] = lerp(t0, B.t1, i / n); B.S[i] = i * 2.5; }
  for (s = 0; s < 3; s++) {
    var X = [], Y = [], Z = []; for (i = 0; i <= n; i++) { var u = i / n, a = ss(u / .24), z = ss((1 - u) / .26), ph = TAU * (turns * u + s / 3) + (off > 0 ? 3.5 : .4); X[i] = lerp(x0, x1, ss(u / .5)) + lerp((s - 1) * off, am * Math.sin(ph), a) * z; Y[i] = y0 + (y1 - y0) * u; Z[i] = Math.sin(2 * ph) * a * z; }
    B.L.push({ X: X, Y: Y }); for (i = 0; i < n; i += 4) B.ch.push([s, i, Math.min(n, i + 4), Z[Math.min(n, i + 2)], (i + 2) / n]);
  }
  B.ch.sort(function (a, b) { return a[3] - b[3]; }); return B;
}
function drawTwist(B, y0, y1, hd) {
  if (B.y1 < y0 || B.y0 > y1 || B.T[0] > hd) return; var e = B.n, i; while (e > 0 && B.T[e] > hd) e--; if (e < 2) return;
  B.ch.forEach(function (c) { var b = Math.min(c[2] + 1, e), a = Math.max(0, c[1] - 1), L = B.L[c[0]]; if (b <= c[1]) return; rope(gb, L.X, L.Y, a, b, w0, mix(B.col[c[0]], GREEN, ss((c[4] - .62) / .3)), { cut: c[4] > .1 && c[4] < .86 ? (mob ? 1.6 : 2.4) : 0, in0: 1, s0: B.S[a], cap: b === e && e < B.n ? 'round' : 'butt' }); });
  B.L.forEach(function (L, s) { under(gb, trace(L.X, L.Y, 0, s === 1 ? e : Math.min(e, Math.round(B.n * .86))), w0, 1); });
}
function braidBuild(c, zones, cross) {
  var n = c.X.length, i, s, q, B = { n: n, T: c.T, lanes: [], w: c.A.w, zones: zones, cross: cross, C: c, ch: [] }, TX = [], TY = [];
  for (i = 0; i < n; i++) { var a = Math.max(0, i - 2), b = Math.min(n - 1, i + 2), dx = c.X[b] - c.X[a], dy = c.Y[b] - c.Y[a], L = Math.hypot(dx, dy) || 1; TX[i] = dx / L; TY[i] = dy / L; }
  for (s = 0; s < 7; s++) {
    var X = new Float32Array(n), Y = new Float32Array(n), Z = new Float32Array(n);
    for (i = 0; i < n; i++) {
      var o = (3 - s) * c.A.d[i], m = c.A.m[i], z = 0;
      if (m > .001) for (q = 0; q < zones.length; q++) if (i >= zones[q][0] && i <= zones[q][1]) { var ph = TAU * (zones[q][2] * (i - zones[q][0]) / (zones[q][1] - zones[q][0]) + s / 7) + .5; o = lerp(o, c.A.a[i] * Math.sin(ph), m); z = Math.sin(2 * ph) * m; }
      X[i] = c.X[i] + TY[i] * o; Y[i] = c.Y[i] - TX[i] * o; Z[i] = z;
    }
    B.lanes.push({ X: X, Y: Y, Z: Z });
  }
  zones.forEach(function (z) { for (var s = 0; s < 7; s++) for (var i = z[0]; i < z[1]; i += 5) B.ch.push([s, i, Math.min(z[1], i + 5), B.lanes[s].Z[Math.min(z[1], i + 2)], z[3], (i - z[0]) / (z[1] - z[0])]); });
  B.ch.sort(function (a, b) { return a[3] - b[3]; }); braids.push(B);
}

/* ---------- σχεδίαση ορατού τμήματος ---------- */
function drawPath(p, y0, y1, hd) {
  var X = p.X, Y = p.Y, T = p.T, F = p.F, n = X.length, i = 0, a, e = n - 1; while (e > 0 && T[e] > hd) e--; if (e < 1) return; var tip = e < n - 1 || p.end;
  while (i < e) {
    while (i < e && (Y[i] < y0 || Y[i] > y1)) i++; if (i >= e) break; a = i; var f = F[a + 1]; while (i < e && Y[i] >= y0 && Y[i] <= y1 && F[i + 1] === f) i++;
    var a1 = Math.max(0, a - (f ? 0 : 1)); rope(f ? gf : gb, X, Y, a1, i, p.w, p.col, { s0: p.S[a1], sh: 1, cap: i === e && tip ? 'round' : 'butt', lift: f ? 2 : 1 }); if (i === a) i++;
  }
  p.over.forEach(function (o) { var b = Math.min(o[1], e); if (b <= o[0] || Y[o[0]] < y0 || Y[o[0]] > y1) return; rope(gb, X, Y, o[0], b, p.w, p.col, { cut: 4, in0: 1, s0: p.S[o[0]] }); });
}
function drawBraid(B, y0, y1, hd) {
  var e = B.n - 1, i, s, C = B.C; while (e > 0 && B.T[e] > hd) e--; if (e < 1) return;
  function inZ(i) { for (var q = 0; q < B.zones.length; q++) if (i >= B.zones[q][0] && i < B.zones[q][1]) return B.zones[q][1]; return 0; }
  function plain(a, b) { for (s = 0; s < 7; s++) { var L = B.lanes[s], eb = Math.min(b, e - s * 2); if (eb > a) rope(gb, L.X, L.Y, a, eb, B.w[(a + eb) >> 1], SEVEN[s], { s0: C.S[a], cap: eb < b ? 'round' : 'butt' }); } }
  i = 0;
  while (i < e) {
    var z = inZ(i); if (z) { i = z; continue; } if (C.Y[i] < y0 - 160 || C.Y[i] > y1 + 160 || C.X[i] < -90 || C.X[i] > W + 90) { i++; continue; }
    var a = i; while (i < B.n - 1 && !inZ(i) && i - a < 60 && Math.abs(B.w[i] - B.w[a]) < .5 && C.X[i] > -91 && C.X[i] < W + 91) i++; plain(Math.max(0, a - 1), i); if (i === a) i++;
  }
  var x = B.cross;
  if (e > x[0] && C.Y[x[0]] > y0 - 200 && C.Y[x[0]] < y1 + 200) { var bx = C.X[x[0]], wd = C.A.d[x[0]], bands = [];
    for (s = 0; s < 7; s++) { var eb = Math.min(e - s * 2, x[1]); if (eb > x[0]) bands.push([bx, C.Y[x[0]] - (3.5 - s) * wd, C.X[eb] - bx, wd]); }
    gb.globalCompositeOperation = 'source-atop'; gb.fillStyle = 'rgba(30,32,36,.24)'; bands.forEach(function (q) { gb.fillRect(q[0], q[1] - wd * .2, q[2], wd * 1.75); }); gb.globalCompositeOperation = 'source-over';
    bands.forEach(function (q) { gb.clearRect(q[0], q[1] - .3, q[2], q[3] + .6); }); plain(x[0], x[1]);
    gb.save(); gb.beginPath(); bands.forEach(function (q) { gb.rect(q[0], q[1] - .3, q[2], q[3] + .6); }); gb.clip();
    for (s = 0; s < 7; s++) { var l9 = B.lanes[s], e9 = Math.min(e - s * 2, x[1] + 4); if (e9 > x[0]) under(gb, trace(l9.X, l9.Y, Math.max(0, x[0] - 4), e9), B.w[x[0]], 1.25); }
    gb.globalCompositeOperation = 'destination-over'; gb.fillStyle = '#F4F4F2'; bands.forEach(function (q) { gb.fillRect(q[0], q[1] - .3, q[2], q[3] + .6); }); gb.restore(); gb.globalCompositeOperation = 'source-over'; }
  for (i = 0; i < B.ch.length; i++) {
    var c = B.ch[i], L2 = B.lanes[c[0]], b2 = Math.min(c[2] + 1, e - c[0] * 2, B.n - 1); if (b2 <= c[1]) continue; var yy = L2.Y[c[1]], xx = L2.X[c[1]]; if (yy < y0 || yy > y1 || xx < -40 || xx > W + 40) continue;
    var w = B.w[c[1]], col = SEVEN[c[0]], c0 = Math.max(0, c[1] - 1); if (c[4]) col = mix(col, GREEN, ss((c[5] - .55) / .4));
    rope(gb, L2.X, L2.Y, c0, b2, w * (1 + .08 * c[3]), col, { cut: w > 5 ? 3 : 1, in0: 1, s0: C.S[c0], cap: b2 === e - c[0] * 2 ? 'round' : 'butt' });
  }
  function seen(Q, i) { return Q.Y[i] > y0 && Q.Y[i] < y1 && Q.X[i] > -60 && Q.X[i] < W + 60; }
  for (s = 0; s < 7; s++) {
    var Q = B.lanes[s], es = e - s * 2, A = -1;
    for (i = 0; i <= es; i++) { var ok = i < es && seen(Q, i); if (ok && A < 0) A = i; else if (!ok && A >= 0) { if (i > A) { gb.globalCompositeOperation = 'destination-over'; gb.fillStyle = 'rgba(40,42,46,.1)'; gb.fill(ribbon(Q.X, Q.Y, A, i, B.w, 1.05, 1.25)); gb.fillStyle = 'rgba(40,42,46,.045)'; gb.fill(ribbon(Q.X, Q.Y, A, i, B.w, 1.9, 1.25)); gb.globalCompositeOperation = 'source-over'; } A = -1; } }
  }
}

/* ---------- το παιδί: κάθε γραμμή του σήματος αποκαλύπτεται από την κεντρική της γραμμή, μέσα στο ακριβές της σχήμα ---------- */
var MK = [{"d":"M621.63,300.52h113.31v113.31c0,62.54-50.77,113.31-113.31,113.31h0c-62.54,0-113.31-50.77-113.31-113.31h0c0-62.54,50.77-113.31,113.31-113.31Z","c":"#e2342d","t":"translate(389.28 1123.55) rotate(-105.53)"},{"d":"M376.24,355.85h113.31v113.31c0,62.54-50.77,113.31-113.31,113.31h0c-62.54,0-113.31-50.77-113.31-113.31h0c0-62.54,50.77-113.31,113.31-113.31Z","c":"#029bd4","t":"translate(-111.85 117.83) rotate(-15.53)"},{"d":"M558.03,62.08h113.31v113.31c0,62.54-50.77,113.31-113.31,113.31h0c-62.54,0-113.31-50.77-113.31-113.31h0c0-62.54,50.77-113.31,113.31-113.31Z","c":"#8dbb3e","t":"translate(1142.64 195.02) rotate(164.47)"},{"d":"M323.78,222.95h37.74c3.36,0,6.12,2.67,6.23,6.03l1.5,47.16c.63,19.96-4.91,39.63-15.88,56.32l-8.17,12.43-41.2-.07v-60.9l15.37-52.02,4.41-8.95Z","c":"#e98233"},{"d":"M232.4,120.61c-4.4-.51-7.23-7.29-2.82-9.89,1.86-1.1,4.4-1.1,6.37-2.16,1.81-.98,3.38-2.38,4.66-3.98,2.54-3.17,3.83-7.07,5.15-10.84,1.58-4.52,3.43-8.92,5.61-13.18,8.63-16.78,22.1-31.05,38.5-40.42,4.9-2.8.45-7.38-3.71-5-19.13,10.93-34.79,27.41-44.22,47.39-2.28,4.83-3.81,9.89-5.82,14.82-.8,1.97-1.75,4.31-3.39,5.76-2.04,1.81-5.28,1.7-7.65,3.09-9.76,5.71-6.65,19.28,4.47,20.56,1.92.22,4.63-.62,5.42-2.57s-.71-3.36-2.56-3.57h0Z","c":"#5c5a5b","mid":[[229.6,126.8],[228,122],[223.6,115.2],[228.3,108.1],[236.3,104.3],[240.8,96.1],[243.9,87.7],[247.8,79.3],[252.5,71.2],[257.7,63.9],[263.8,56.8],[270.2,50.5],[277.4,44.6],[284.8,39.5],[291.5,35.9]],"w":12.9},{"d":"M237.28,130.91c6.59,35.15,33.66,63.68,66.46,76.45,36.34,14.14,80.18,11.22,115.02-5.98,16.58-8.18,30.88-20.28,40.46-36.19,8.86-14.7,13.55-31.88,13.88-49.01.68-35.73-18.24-68.72-46.5-89.81C390.85-.31,343.54-5.41,301.02,5.09c-5.21,1.29-3.56,7.41,1.64,6.12,36.2-8.94,76.45-5.85,108.62,14.08,27.64,17.13,48.66,45.51,52.69,78.23,4.09,33.25-9.65,67.3-37.74,86.1-14.84,9.94-32.56,15.68-50.12,18.37-18.51,2.84-37.79,2.3-55.9-2.66-36.44-9.98-67.5-38.74-74.61-76.66-.77-4.11-9.12-1.96-8.33,2.23h0Z","c":"#5c5a5b","mid":[[240.4,126.8],[241.9,132.2],[244.5,141.7],[248.1,150.8],[252.7,159.5],[257.2,166.5],[263.3,174.3],[270.1,181.4],[276.4,186.9],[284.2,192.8],[291.4,197.3],[301.4,202.4],[309.2,205.5],[318.5,208.5],[326.7,210.4],[337.8,212.1],[346.2,212.8],[354.6,213],[364.4,212.6],[372.8,211.8],[383.9,209.9],[392,208],[401.4,205.1],[409.3,202.2],[418.2,198.1],[426.8,193.2],[433.6,188.4],[441.1,182],[447.8,174.8],[453.6,166.9],[457.9,159.6],[461.5,152],[464.8,142.8],[467.1,133.3],[468.5,123.5],[468.9,115.1],[468.4,105.3],[467,95.6],[465,87.5],[461.8,78.2],[458.4,70.5],[452.9,60.7],[448.2,53.7],[442,46.1],[436.2,40],[427.9,32.4],[421.3,27.3],[414.2,22.7],[405.7,17.8],[398.1,14.3],[387.6,10.3],[379.5,7.9],[369.9,5.8],[361.6,4.5],[351.8,3.5],[342,3.2],[333.6,3.4],[323.8,4.2],[314.1,5.6],[304.5,7.5],[297.8,8.6]],"w":9.5},{"d":"M478.29,96.01c18.25-1.14,36.5-2.28,54.75-3.42,1.88-.12,4.37-1.37,4.56-3.48.19-2.13-2.16-3.04-3.9-2.93-18.25,1.14-36.5,2.28-54.75,3.42-1.88.12-4.37,1.37-4.56,3.48s2.16,3.04,3.9,2.93h0Z","c":"#5c5a5b","mid":[[474.4,93.3],[481.1,92.7],[489.4,92.1],[497.7,91.6],[506,91.1],[514.3,90.6],[522.6,90.1],[530.9,89.5],[537.6,88.9]],"w":6.4},{"d":"M462.46,155.42c16.07,8.29,32.15,16.59,48.22,24.88,1.99,1.03,9.67-2.07,6.75-3.58-16.07-8.29-32.15-16.59-48.22-24.88-1.99-1.03-9.67,2.07-6.75,3.58h0Z","c":"#5c5a5b","mid":[[517.3,178.7],[511.2,177],[504.1,173.4],[497,169.7],[489.9,166.1],[482.9,162.4],[475.8,158.8],[468.7,155.1],[462.6,153.5]],"w":6.3},{"d":"M303.52,230.87c-29.95,27.97-55.89,60.09-76.79,95.33-2.97,5.01,9.53,3.82,11.64.27,20.51-34.57,45.8-66.11,75.18-93.54,1.95-1.82,1.32-3.77-1.19-4.42-2.75-.71-6.77.44-8.84,2.37h0Z","c":"#5c5a5b","mid":[[228.5,329.4],[233,325.1],[238,317.4],[243,309.6],[248.2,301.9],[253.3,294.6],[258.8,287.2],[264.2,280.1],[270.2,272.7],[276,265.9],[282.1,258.9],[288.1,252.3],[294.5,245.7],[301,239.1],[307.8,232.8],[313.7,229.1]],"w":10.1},{"d":"M243.44,308.72c5.98,10.7,11.97,21.39,17.95,32.09,1.03,1.84,4.13,1.56,5.7.78,1.76-.88,2.94-2.7,1.9-4.56-5.98-10.7-11.97-21.39-17.95-32.09-1.03-1.84-4.13-1.56-5.7-.78-1.76.88-2.94,2.7-1.9,4.56h0Z","c":"#5c5a5b","mid":[[245.1,304.3],[247.3,307],[250.3,312.4],[253.2,317.6],[256.2,322.9],[259.2,328.2],[262.2,333.6],[265.1,338.8],[266.9,341.7]],"w":8.5},{"d":"M218.35,304.77c9.07,0,17.23-.34,26.1,1.04,1.99.31,4.58-.67,5.41-2.62.84-1.95-.78-3.47-2.61-3.75-9.37-1.46-18.8-1.13-28.25-1.12-1.88,0-4.37,1.46-4.56,3.49-.2,2.21,2.16,2.96,3.91,2.95h0Z","c":"#5c5a5b","mid":[[250,302.6],[246.8,302.6],[241.9,302.1],[237.2,301.7],[232.3,301.6],[227.4,301.5],[222.4,301.5],[217.7,301.6],[214.4,301.9]],"w":6.7},{"d":"M317.97,221.12c-16.41,39.51-25.83,83.85-20.09,126.24.68,4.99,17.45,1.3,16.66-4.47-5.65-41.74.02-84.44,16.17-123.34,1.41-3.39-5.49-3.28-7.06-3.07-3.33.45-4.26,1.19-5.68,4.63h0Z","c":"#5c5a5b","mid":[[306.6,349.2],[306,346.3],[305.3,337.2],[304.6,328.1],[304.4,319],[304.5,309.8],[305,300.7],[305.8,291.6],[307,282.5],[308.5,273.5],[310.3,264.5],[312.5,255.6],[315,246.8],[317.7,238.1],[320.8,229.5],[324.3,221.1],[328.9,216.8]],"w":17},{"d":"M369.29,213.31c21.57,39.56,34.31,90.16,32.16,135.17-.18,3.81,16.39,1.32,16.66-4.47,2.15-45.01-9.42-93.88-30.99-133.44-2.69-4.94-19.84-.94-17.83,2.74h0Z","c":"#5c5a5b","mid":[[373.6,209.5],[376.7,211.9],[381.5,218.3],[385.5,226.6],[389.1,234.7],[392.4,242.8],[395.4,251.1],[398.2,259.8],[400.6,267.9],[402.8,276.8],[404.8,285.8],[406.4,294.1],[407.8,303.1],[408.8,311.9],[409.5,320.7],[409.9,329.4],[410,338.6],[408.9,346.7],[407.2,350.2]],"w":17.7},{"d":"M297.63,350.36c36.88-.7,71.85.59,108.73-.1,3.49-.07,8.87-1.26,11.08-4.25,2.25-3.05-1.95-3.82-4.22-3.78-36.88.7-73.76-.57-110.64.12-3.49.07-6.96,1.24-9.17,4.23-2.25,3.05,1.95,3.82,4.22,3.78h0Z","c":"#5c5a5b","mid":[[292.9,347.6],[300.1,346.5],[309.7,346.2],[318.7,346.2],[327.7,346.1],[336.7,346.2],[346.4,346.2],[355.4,346.3],[364.4,346.4],[374,346.4],[383,346.5],[392,346.4],[401,346.4],[410.7,346],[418,345]],"w":8.1},{"d":"M399.66,246.83c19.68,33.06,39.36,66.12,59.04,99.18,1.12,1.88,8.86-1.34,8.33-2.23-19.68-33.06-39.36-66.12-59.04-99.18-1.12-1.88-8.86,1.34-8.33,2.23h0Z","c":"#5c5a5b","mid":[[402.7,244.9],[405.9,249.2],[410.7,257.2],[415.2,264.7],[419.6,272.3],[424.1,279.8],[428.9,287.8],[433.3,295.3],[437.8,302.8],[442.6,310.9],[447.1,318.4],[451.5,325.9],[456,333.4],[460.8,341.4],[464,345.7]],"w":8.3},{"d":"M459.24,342.44c.03,11.09.06,22.17.1,33.26,0,2.06,8.34.65,8.33-2.23-.03-11.09-.06-22.17-.1-33.26,0-2.06-8.34-.65-8.33,2.23h0Z","c":"#5c5a5b","mid":[[462.5,376.6],[463.3,374.2],[463.5,368.8],[463.5,363.4],[463.5,358],[463.4,352.5],[463.4,347.1],[463.6,341.7],[464.4,339.3]],"w":8.4},{"d":"M462.74,344.06c9.2,5.76,18.4,11.52,27.59,17.29,1.41.88,3.96.04,5.37-.47.44-.16,3.73-1.59,2.48-2.37-9.2-5.76-18.4-11.52-27.59-17.29-1.41-.88-3.96-.04-5.37.47-.44.16-3.73,1.59-2.48,2.37h0Z","c":"#5c5a5b","mid":[[497.8,359.8],[494,359.1],[489.4,356.9],[484.9,354.1],[480.5,351.3],[476,348.5],[471.5,345.7],[466.9,343.4],[463.2,342.8]],"w":6.7},{"d":"M465.72,337.82c7.51-4.23,15.01-8.45,22.52-12.68,1.46-.82,3.22-2.6,1.95-4.35-1.18-1.62-4.09-1.54-5.67-.66-7.51,4.23-15.01,8.45-22.52,12.68-1.46.82-3.22,2.6-1.95,4.35,1.18,1.62,4.09,1.54,5.67.66h0Z","c":"#5c5a5b","mid":[[459.9,337],[462.8,335.7],[467,333.6],[471,331.3],[475.1,329],[479.2,326.7],[483.3,324.4],[487.4,322.2],[490.3,321]],"w":6.2},{"d":"M175.35,377.94c1.04,12.85,6.2,24.85,13.65,35.29,1.76,2.46,3.62,5.23,5.88,7.26,3.1,2.78,7.89,2.68,11.69,1.7,6-1.55,8.4-5.4,11.9-9.83,5.31-6.73,11.93-12.82,18.53-18.64,7.94-7,16.23-13.65,24.83-19.81,4.67-3.34,9.42-6.57,14.29-9.6,2.32-1.45,4.66-2.85,7.04-4.19,1.04-.59,2.09-1.15,3.15-1.72.23-.12,1.41-.72.14-.09.65-.33,1.3-.64,1.95-.95,2.25-1.08,6.77-3.7,4.44-6.7-2.13-2.75-8.57-1.35-11.03-.17-16.99,8.14-32.52,19.43-47.16,31.2-7.2,5.79-14.2,11.85-20.78,18.34-3.03,2.99-5.95,6.08-8.72,9.31-2.13,2.47-3.84,5.26-5.93,7.74.86-.77,1.72-1.53,2.59-2.3,6.44-4.33,10.24,1.32,7.03-2.45-.64-.75-1.27-1.52-1.88-2.29-1.23-1.55-2.4-3.15-3.52-4.78-2.12-3.1-3.98-6.35-5.56-9.75-3.24-6.96-5.26-14.36-5.88-22.01-.44-5.43-17.18-1.91-16.66,4.47h0Z","c":"#5c5a5b","mid":[[181.5,371.8],[183,374.3],[184.7,382.7],[187,391.3],[190.4,399.4],[194.8,407.1],[200.2,414.6],[201.7,418],[204.1,418.4],[210.8,412.2],[216.3,405.9],[222.8,399.3],[228.9,393.6],[236,387.5],[242.8,381.9],[249.4,376.7],[256.9,371.2],[264.2,366.2],[271.6,361.4],[279.3,357],[286.7,353.4],[293.2,351.3]],"w":17.7},{"d":"M240.61,407.5c6.1,16.56,19.04,29.05,32.75,39.57,4.49,3.45,13.88.87,16.07-4.31,13.37-31.53,35.13-59.06,62.45-79.64,2.88-2.17,1.55-5.24-1.59-5.93-4.09-.91-8.55.72-11.78,3.16-28.96,21.82-51.6,51.14-65.74,84.49,5.36-1.44,10.71-2.87,16.07-4.31-13.01-9.98-25.76-21.76-31.56-37.5-2.15-5.84-18.67-.99-16.66,4.47h0Z","c":"#5c5a5b","mid":[[353.3,359.4],[346.4,361.6],[339.6,366.2],[332.5,372.2],[326.1,378.1],[320,384.4],[314.1,390.9],[308.5,397.7],[303.2,404.6],[298,412.3],[293.6,419.3],[289,427.3],[284.8,435.6],[281.3,443.1],[280.3,445.7],[281.3,444],[274.5,438.5],[268,432.7],[261.9,426.3],[256.5,419.4],[251.8,411.5],[247.1,405.3],[243.3,402.8]],"w":17.8},{"d":"M300.77,185.75c11.33-.05,22.85-5.64,29.61-14.79,6.85-9.29,8.65-21.77,4.42-32.55-1.37-3.5-9.65-1.12-8.33,2.23,3.56,9.09,2.75,19.61-2.73,27.79-4.94,7.38-13.32,11.61-22.12,11.65-1.71,0-4.4,1.31-4.63,3.21-.26,2.12,2.28,2.47,3.78,2.46h0Z","c":"#5c5a5b","mid":[[330.9,136.7],[331.7,143],[332.8,151.8],[331.3,161],[327.5,169],[321.2,175.9],[313.5,180.4],[304.5,182.7],[297,184.1]],"w":9.3},{"d":"M53.99,38.67c6.6-.86,8.22-9.29,3.6-13.66-3.01-2.85-7.61-2.82-11.41-2.12-5.69,1.04-11.29,3.11-16.84,4.72-5.53,1.61-11.11,3.12-16.61,4.83-3.66,1.14-7.49,2.63-10.07,5.58-5.94,6.77-.9,14.6,4.92,19.25,3.38,2.7,7.05,4.95,10.24,7.89,3.24,2.99,6.1,6.36,8.5,10.06,4.89,7.51,8.08,16.2,9.02,25.13s-.08,18.41-4.1,26.41c-2.22,4.41-5.57,8.44-10.38,10.07-4.43,1.5-9.6.79-12.52-3.16-5.79-7.81-.62-19.91,3.38-27.26,5.29-9.7,12.84-17.99,21.97-24.19,3.04-2.07.17-7.05-2.9-4.97C16.62,86.87,3.23,102.75.63,120.21c-1.07,7.18.03,15.31,6.19,19.97,6.54,4.96,15.85,3.6,22.03-1.27,13.6-10.73,14.54-33.08,10.46-48.48-2.09-7.91-5.75-15.41-10.71-21.91-2.45-3.21-5.18-6.18-8.26-8.8-3.42-2.92-7.39-5.16-10.7-8.21-3.95-3.65-5.74-8.41-.21-11.59,4.92-2.83,11.26-3.81,16.66-5.37,6.26-1.82,12.51-3.78,18.81-5.45,2.26-.6,6.6-1.94,8.62,0,.45.43,1.8,3.65.45,3.83-3.62.47-3.66,6.23,0,5.75h0Z","c":"#8dbb3e","mid":[[60.2,30.8],[55.8,31.2],[50.1,28.2],[44.5,26.4],[35.9,28.7],[27.2,31.2],[19.2,33.5],[10.7,36.2],[3.5,42.2],[4.9,50],[11.2,56.3],[18.2,61.9],[24.5,68.3],[29.8,75.5],[33.8,83.6],[36.6,92.1],[38.1,100.2],[38.4,109.2],[37.2,118.1],[34.5,126.6],[29.6,134.1],[22.4,139.2],[13.6,140.1],[6.6,136],[3.3,127.1],[4,118.2],[6.6,110.4],[10.6,102.3],[15.8,95],[22.3,87.8],[28.6,82.4],[32.1,76.8]],"w":15.1},{"d":"M86.31,40.65c13.1.78,26.21,1.56,39.31,2.35l-2.03-4.91c-6.1,7.63-12.2,15.25-18.3,22.88-5.26,6.58-12.03,13.25-15.17,21.19-2.64,6.69-.84,13.87,5.47,17.66,7.08,4.26,15.44,2.16,22.8-.08-.74-1.75-1.48-3.5-2.22-5.26-8.79,5.6-18.25,11.88-21.85,22.19-3.16,9.07-.66,18.8,7.57,24.06,3.58,2.29,7.84,3.59,11.14,6.3,4.27,3.5,4.12,9.18.31,13.04-4.09,4.14-10.61,3.95-15.73,2.09-6-2.17-10.79-6.77-15.31-11.09-2.67-2.56-6.75,1.5-4.07,4.07,8.38,8.02,19.24,16.8,31.7,13.31,9.19-2.57,15.75-13.73,9.93-22.41-5.36-7.98-18.68-7.9-20.84-18.31-2.77-13.36,10.45-22.17,20.05-28.29,2.66-1.7,1.01-6.24-2.22-5.26-5.97,1.82-13.63,4.34-19.21.12-6.43-4.86-1.21-12.92,2.46-17.71,8.95-11.65,18.36-22.97,27.53-34.44,1.56-1.95.6-4.75-2.03-4.91-13.1-.78-26.21-1.56-39.31-2.35-3.7-.22-3.68,5.53,0,5.75h0Z","c":"#8dbb3e","mid":[[81,157.8],[83.5,156.7],[90.5,161],[99.2,164.9],[107.9,165.4],[115.7,161.5],[119.1,154.1],[115.7,146.1],[107.7,140.7],[101,135.9],[96.5,128.4],[96.5,119.4],[100.4,111.3],[106.6,104.7],[113.9,99.4],[119.3,98],[111.7,98.5],[102.8,99.2],[94.7,95.5],[92.1,87.2],[95.2,78.9],[100.4,71.4],[106.1,64.4],[111.3,57.9],[117.5,50.3],[123.2,43.2],[125.4,39],[118.1,39.7],[109,39.1],[99.2,38.5],[90.9,38],[83.7,36.6]],"w":16.8},{"d":"M156.47,81.57c-4.62,9.96-9.66,21.07-7.03,32.28,1.95,8.31,8.24,16.14,17.1,17.23,10.69,1.33,19.3-7.16,23.58-16.07,5.06-10.53,7.92-22.45,9.79-33.93,1.99-12.19,2.62-24.59,1.75-36.91-.42-5.95-1.17-11.89-2.24-17.76-.87-4.78-1.57-10.46-4.83-14.31-3.1-3.67-7.94-4.48-12.3-2.66-4.63,1.94-7.38,6.15-9.87,10.3-5.73,9.55-11.57,19.67-12.41,31.02-.76,10.11,3.03,21.94,12.62,26.79,8.45,4.28,19.15,2.83,24.89-5.01,2.19-2.99-2.8-5.86-4.97-2.9-4.1,5.6-12.68,5.69-18.21,2.29-6.69-4.13-8.99-12.69-8.65-20.11.41-8.94,4.7-17.17,9.09-24.76,1.96-3.38,3.79-7.21,6.52-10.04,1.43-1.48,3.44-2.87,5.62-2.82,2.86.08,4.15,2.56,4.96,4.92,2.92,8.42,3.64,18.2,4.15,27.04.55,9.65.23,19.37-1.02,28.95-1.21,9.33-3.32,18.56-6.24,27.5-2.59,7.93-5.88,17.09-13.78,21.19-8.77,4.55-17.05-1.36-19.64-10.04-2.98-9.98,1.95-20.39,6.08-29.28,1.55-3.34-3.41-6.26-4.97-2.9h0Z","c":"#8dbb3e","mid":[[156.5,81.6],[157.1,87.1],[154,95.5],[152.1,104.1],[152.8,113.6],[156.1,120.9],[163.3,126.9],[172,127.9],[179.9,123.9],[185.7,117.2],[189.6,109.1],[192.7,100],[194.8,92],[196.7,82.5],[198.1,73.7],[198.8,65.5],[199.1,55.8],[198.9,46.9],[198.1,37.2],[197.1,29.1],[195.2,20.4],[190.2,12.6],[182.5,12.5],[175.9,19.4],[171.4,27.2],[167.3,35.1],[164.2,43.5],[162.8,52.3],[164,61.9],[167.5,69.2],[174.8,75.3],[183.5,76.7],[191.6,73.9],[197.4,72.7]],"w":12.4},{"d":"M56.48,173.37c-11.57,5.75-21.06,15.55-26.38,27.34-5.06,11.2-8.1,27.18,1.5,36.94,8.46,8.6,23.18,8.27,32.63,1.56,10.16-7.21,14.97-21.16,7.13-31.92-3.8-5.22-9.91-8.12-16.35-7.08-6.32,1.02-11.86,5.49-13.37,11.81-.86,3.6,4.68,5.13,5.55,1.53,1.05-4.39,4.97-7.32,9.4-7.79,4.67-.49,8.75,2.3,11.01,6.24,5.27,9.22-.71,19.71-9.36,24.13-7.73,3.95-19.22,3.09-24.27-4.71-5.67-8.74-2.19-21.34,2.13-29.92,5.07-10.07,13.23-18.16,23.31-23.18,3.31-1.65.4-6.61-2.9-4.97h0Z","c":"#8dbb3e","mid":[[43.2,208.1],[46.6,208.5],[53.7,205.2],[61.4,204.8],[68.4,208.9],[71.8,216.7],[71.2,225.2],[66.9,232.8],[60.1,238.3],[51.8,241.1],[43.1,240.7],[35.2,237],[30,230],[28.2,221.4],[29.1,212.7],[31.7,204.3],[35.6,196.4],[40.8,189.3],[47,183.1],[54.2,177.9],[59.8,173.8]],"w":15.9},{"d":"M146.77,241.85c12.8-4.56,23.78-13.58,30.34-25.54,6.42-11.71,9.22-28.86-2.92-38.07-10.44-7.92-24.52-1.61-30.91,8.39-8.54,13.37-5.53,32.09-4.61,47.01,1.24,20.21,3.28,40.36,5.98,60.42.49,3.65,6.03,2.1,5.55-1.53-2.01-14.89-3.61-29.84-4.79-44.82-1.1-13.98-2.84-28.55-1.75-42.57.85-10.88,6.99-25.14,20.06-24.8,6.01.16,10.55,4.74,12.34,10.23,2.14,6.57.37,13.84-2.45,19.93-5.56,11.98-15.94,21.36-28.36,25.79-3.46,1.23-1.97,6.79,1.53,5.55h0Z","c":"#8dbb3e","mid":[[144.6,241.7],[150.1,237.4],[157.8,233.1],[164.8,227.5],[170.7,220.9],[175.4,213.3],[178.5,205.1],[179.8,196.3],[178,187.7],[172.6,180.7],[164.5,177.5],[155.8,179.2],[148.8,184.4],[144,191.9],[141.3,200.3],[140.5,209.2],[140.4,218],[141,226.9],[141.6,235.8],[142.3,244.7],[143,253.5],[143.8,262.4],[144.7,271.2],[145.7,280.1],[146.8,288.9],[149.6,294.8]],"w":8}];
var ORDER = [[4, -1], [5, 1], [20, -1], [11, -1], [12, 1], [13, 1], [14, 1], [15, -1], [16, -1], [17, 1], [8, -1], [9, 1], [10, 1], [18, -1], [19, 1], [6, 1], [7, -1], [21, 1], [22, -1], [23, -1], [24, 1], [25, 1]];
MK.forEach(function (m) { m.p = new Path2D(); if (m.t) { var a = m.t.match(/-?[\d.]+/g).map(Number); m.p.addPath(new Path2D(m.d), new DOMMatrix().translate(a[0], a[1]).rotate(a[2])); } else m.p.addPath(new Path2D(m.d)); });
function peakBuild() {
  var mr = $('.v2-mark').getBoundingClientRect(), sr = stage.getBoundingClientRect(), r = R(pk), hdr = document.querySelector('header').offsetHeight, c = gs.canvas, dp = Math.min(devicePixelRatio || 1, 2); c.width = Math.round(sr.width * dp); c.height = Math.round(sr.height * dp);
  peak = { dp: dp, w: sr.width, h: sr.height, x: mr.left - sr.left, y: mr.top - sr.top, k: mr.width / 734.97, t0: r.y - hdr, len: Math.max(1, r.h - sr.height), p: -1 };
  var P = [], tot = 0;
  ORDER.forEach(function (o) { var q = MK[o[0]], mid = o[1] < 0 ? q.mid.slice().reverse() : q.mid, L = 0, S = [0]; for (var i = 1; i < mid.length; i++) { L += Math.hypot(mid[i][0] - mid[i - 1][0], mid[i][1] - mid[i - 1][1]); S.push(L); } var dur = Math.pow(L, .72); P.push({ q: q, mid: mid, L: L, S: S, a: tot, b: tot + dur, w: q.w * 2 + 9 }); tot += dur * (o[0] >= 21 ? .55 : .82); });
  var end = Math.max.apply(0, P.map(function (x) { return x.b; })); P.forEach(function (x) { x.a /= end; x.b /= end; }); peak.P = P;
  var m0 = P[0].mid, hx = peak.x + m0[0][0] * peak.k, hy = peak.y + m0[0][1] * peak.k; peak.ex = hx + (mob ? 40 : 96);
  peak.inn = new Pen(peak.ex, -8, 0).h(hx, hy, Math.atan2(m0[2][1] - m0[0][1], m0[2][0] - m0[0][0]), { a0: PI / 2, k0: .45, k1: .5 }).done();
  var ml = mob ? 9 : Math.max(20, gut * .46), gy = Math.min(peak.y + 583 * peak.k + (mob ? 26 : 34), peak.h - 40); peak.gr = new Pen(W + 20, gy, 0).l(W * .5, gy).h(W * .2, gy + 3, PI, { a0: PI }).poly([[ml, gy + 3, 40], [ml, peak.h + 10]], 40).done();
}
function part(p, f0, f1, g, w, col) { var L = p.S[p.S.length - 1], n = p.X.length, a = 0, b = n - 1; while (a < n - 1 && p.S[a] < f0 * L) a++; while (b > 0 && p.S[b] > f1 * L) b--; if (b > a) rope(g, p.X, p.Y, a, b, w, col, { s0: p.S[a], cap: 'round' }); }
function drawPeak(pr) {
  if (Math.abs(pr - peak.p) < .0004) return; peak.p = pr; var g = gs, k = peak.k, j; g.setTransform(peak.dp, 0, 0, peak.dp, 0, 0); g.clearRect(0, 0, peak.w, peak.h);
  var a = clamp((pr + .3) / .24, 0, 1), ln = clamp((pr + .06) / .66, 0, 1), back = ss(clamp((pr - .02) / .2, 0, 1)), pet = clamp((pr - .62) / .2, 0, 1), gr = clamp((pr - .78) / .2, 0, 1), done = pr > .845;
  if (a > 0 && back < 1) part(peak.inn, back, a, g, w0, GREEN); if (gr > 0) part(peak.gr, 0, gr, g, w0, GREEN);
  set(pt, '--pt', ss((pr - (mob ? -.2 : -.34)) / .1)); if (done !== peak.done) { peak.done = done; pk.classList.toggle('done', done); } if (done) return;
  g.save(); g.translate(peak.x, peak.y); g.scale(k, k);
  [[2, 0], [0, .22], [1, .44]].forEach(function (o) { var f = q5((pet - o[1]) / .56); if (f <= 0) return; g.save(); g.clip(MK[o[0]].p); g.beginPath(); g.arc(480, 322, 300 * f, 0, TAU); g.fillStyle = MK[o[0]].c; g.fill(); g.restore(); });
  var tor = q5((ln - .42) / .2); if (tor > 0) { g.save(); g.clip(MK[3].p); g.fillStyle = MK[3].c; g.fillRect(270, 356 - 140 * tor, 110, 145); g.restore(); }
  var nose = q5((ln - .3) / .08); if (nose > 0) { g.fillStyle = '#e2342d'; g.beginPath(); g.arc(358.32, 117.46, 21.68 * nose, 0, TAU); g.fill(); g.fillStyle = '#5c5a5b'; g.beginPath(); g.arc(321.58, 103.81, 5.9 * nose, 0, TAU); g.fill(); }
  peak.P.forEach(function (s, ix) {
    var f = clamp((ln - s.a) / (s.b - s.a), 0, 1); if (f <= 0) return; if (f >= 1) { g.fillStyle = s.q.c; g.fill(s.q.p); if (!ix && back < 1) { g.globalAlpha = 1 - back; g.fillStyle = '#8DC63F'; g.fill(s.q.p); g.globalAlpha = 1; } return; }
    g.save(); g.clip(s.q.p); g.beginPath(); var L = f * (s.L + 6), m = s.mid; g.moveTo(m[0][0], m[0][1]); for (j = 1; j < m.length && s.S[j] < L; j++) g.lineTo(m[j][0], m[j][1]); if (j < m.length) { var u = (L - s.S[j - 1]) / (s.S[j] - s.S[j - 1]); g.lineTo(lerp(m[j - 1][0], m[j][0], u), lerp(m[j - 1][1], m[j][1], u)); }
    g.lineWidth = s.w; g.lineCap = 'butt'; g.lineJoin = 'round'; g.strokeStyle = s.q.c; g.stroke(); g.setLineDash([Math.min(L, 150), 5000]); g.lineDashOffset = -Math.max(0, L - 150); g.strokeStyle = '#8DC63F'; g.stroke(); g.restore();
  });
  g.restore();
}

/* ---------- βρόχος ---------- */
function measure() {
  setPin(); W = M.clientWidth; VH = innerHeight; mob = W < 900; w0 = mob ? 4 : Math.max(3.8, W * .003); MT = M.getBoundingClientRect().top + scrollY; HH = M.offsetHeight; CH = Math.min(HH, Math.round(VH * 1.8)); dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(9e6 / (W * CH)));
  [cb, cf].forEach(function (c) { c.width = Math.round(W * dpr); c.height = Math.round(CH * dpr); c.style.width = W + 'px'; c.style.height = CH + 'px'; });
  /* το συννεφάκι αγκαλιάζει το κείμενο, και όταν σπάει σε δύο σειρές */
  elLi.forEach(function (e) { var q = $('.v2-q', e), sp = $('span', q), g = document.createRange(), z, c; q.style.width = ''; g.selectNodeContents(sp); z = sp.getBoundingClientRect().width / sp.offsetWidth || 1; c = getComputedStyle(sp); q.style.width = Math.ceil(g.getBoundingClientRect().width / z + parseFloat(c.paddingLeft) * 2 + 8) + 'px'; });
  buildHero(); build(); top = -1; vals = {};
  elLi.forEach(function (e) { e.v2y = R(e).y; }); elV.forEach(function (e) { e.v2y = R(e).y; }); var r = R(room); room.v2y = r.y; room.v2h = r.h; elRows.forEach(function (e) { e.v2y = R($('.v2-ph', e)).y; }); frame.on = null; if (!mob) { var ol = R('.v2-idx ol'); idx.o = { y: ol.y, h: ol.h - 36, p: $('.v2-ph').offsetHeight, hd: document.querySelector('header').offsetHeight }; } ready = true; wake();
}
function frame(t) {
  raf = 0; if (!ready) return; var y = scrollY - MT, dt = Math.min(50, t - last || 16), hd = red ? 1e9 : y + VH * .8, near = red ? 1 : 1 - Math.pow(.03, dt / 260), i; last = t;
  if (Math.abs(hd - headS) > VH * 1.6) headS = hd; headS += (hd - headS) * near; if (Math.abs(hd - headS) < .4) headS = hd;
  var want = clamp(Math.round(y - (CH - VH) / 2), 0, HH - CH); if (top < 0 || Math.abs(want - top) > VH * .2 || ((want === 0 || want === HH - CH) && want !== top)) { top = want; cb.style.transform = cf.style.transform = 'translate3d(0,' + top + 'px,0)'; }
  [gb, gf].forEach(function (g) { g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, CH); g.translate(0, -top); });
  var y0 = top - 30, y1 = top + CH + 30, vis = hero.bottom > y0; paths.forEach(function (p) { drawPath(p, y0, y1, headS); }); braids.forEach(function (b) { drawBraid(b, y0, y1, headS); }); drawTwist(twist, y0, y1, headS);
  var opening = vis && drawHero(dt, y); if (!red && !mob) set(M, '--hp', clamp(y / VH, 0, 1));
  marks.forEach(function (m) { var f = clamp((headS - m[1][0]) / Math.max(1, m[1][1] - m[1][0]), 0, 1), j = +m[0].slice(2), k = m[0].slice(0, 2); if (k === 'st') set(elSt[j], '--f', ss(f)); else if (k === 'sc') { set(elSt[j], '--s', f); if (!red && elSt[j].v2ok !== (f >= 1)) { elSt[j].v2ok = f >= 1; elSt[j].classList.toggle('ok', f >= 1); } } else if (k === 'qa') { set(elLi[j], '--an', red ? 1 : ss(f)); } else set(k === 'bd' ? elRows[j] : k === 'tk' ? elTk[j] : k === 'jn' ? elJn : elCe[j], '--b', q5(f)); });
  elLi.forEach(function (e) { set(e, '--q', red ? 1 : clamp((y + VH * (mob ? .9 : .94) - e.v2y) / (VH * .2), 0, 1)); });
  elV.forEach(function (e) { set(e, '--on', red ? 1 : ss((y + VH * .78 - e.v2y) / (VH * .16))); }); set(room, '--rp', red ? .5 : clamp((y + VH - room.v2y) / (VH + room.v2h), 0, 1));
  if (mob) elRows.forEach(function (e) { set(e, '--r', red ? 1 : q5((y + VH * .95 - e.v2y) / (VH * .3))); });
  else { var on = -1, bd = 1e9; elRows.forEach(function (e, i) { var q = Math.abs(rowsY[i] - 50 - (y + VH * .6)); if (q < bd) { bd = q; on = i; } }); if (y + VH < rowsY[0] - 60 || y > rowsY[6] + 200) on = -1; if (hoverRow >= 0) on = hoverRow; if (on !== frame.on) { frame.on = on; elRows.forEach(function (e, i) { e.classList.toggle('on', i === on); }); idx.classList.toggle('live', on >= 0); } var o = idx.o; set(idx, '--py', clamp(y + o.hd + Math.max(16, (VH - o.hd - o.p) / 2) - o.y, 0, Math.max(0, o.h - o.p))); }
  var busy = false;
  if (!red && y > peak.t0 - VH && y < peak.t0 + peak.len + VH) { var pr = mob ? clamp((y - peak.t0 + VH * .74) / (peak.len * .9 + VH * .74), 0, 1) * 1.3 - .3 : clamp((y - peak.t0) / peak.len, -.32, 1); if (peak.s == null || Math.abs(pr - peak.s) > .5) peak.s = pr; peak.s += (pr - peak.s) * near; if (Math.abs(pr - peak.s) < .0006) peak.s = pr; drawPeak(peak.s); busy = peak.s !== pr; }
  if (!red && !document.hidden && (busy || headS !== hd || opening)) wake();
}
function wake() { if (!raf) raf = requestAnimationFrame(frame); }
if (!red) pk.classList.add('live');
elRows.forEach(function (e, i) { var on = function () { hoverRow = i; wake(); }, off = function () { if (hoverRow === i) hoverRow = -1; wake(); }; e.addEventListener('mouseenter', on); e.addEventListener('mouseleave', off); e.addEventListener('focusin', on); e.addEventListener('focusout', off); });
if (kid) {
  /* κινητό: κάρτα κάτω από τα πέταλα. Το άγγιγμα δείχνει τη θεραπεία, η κάρτα ανοίγει τη σελίδα της */
  var card = document.createElement('div'), go = function (i) { touched = true; if (pin) { var t = hero.a + (i + .8) / UN * hero.len + MT, in0 = scrollY - MT <= hero.a + hero.len + 2; if (in0) sq = i + .8; show(i); scrollTo({ top: Math.round(t), behavior: in0 ? 'instant' : 'smooth' }); wake(); return; } show(i); var o = $('span', items[i + 1]).getBoundingClientRect().bottom + 74 - innerHeight; if (o > 0) scrollBy({ top: o, behavior: red ? 'auto' : 'smooth' }); }; card.className = 'v2-pc'; card.setAttribute('aria-live', 'polite');
  card.innerHTML = '<p class="on"><b>' + says[0].textContent + '</b><span>Αγγίξτε ένα πέταλο για κάθε θεραπεία.</span><i aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M6 13l6 6 6-6"/></svg></i></p>' + lis.map(function (e, i) { var l = $('a', e); return '<a href="' + l.getAttribute('href') + '" style="--c:' + css(SEVEN[i]) + '"><b>' + $('span', l).textContent.replace(/\s+/g, ' ') + '</b><span>' + says[i + 1].textContent + '</span><em>Δείτε ' + CTA[i] + '</em><i aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></i></a>'; }).join('');
  $('.v2-kb').appendChild(card); items = $$('.v2-pc>*'); setPin();
  lis.forEach(function (e, i) {
    e.addEventListener('pointerenter', function (v) { if (v.pointerType !== 'touch' && !mob && !pin) show(i); }); e.addEventListener('pointermove', function (v) { if (pin && !mob && v.pointerType !== 'touch' && (v.clientX !== mpx || v.clientY !== mpy)) { mpx = v.clientX; mpy = v.clientY; runway.classList.remove('mv'); if (hov !== i) { hov = i; wake(); } } }); e.addEventListener('focusin', function () { if ($(':focus-visible', e)) { if (pin) go(i); else show(i); } }); e.addEventListener('focusout', function () { if (!mob && !pin) show(-1); });
    e.addEventListener('click', function (v) { if (mob && v.detail) { v.preventDefault(); if (act === i) { kid.removeAttribute('data-on'); kid.getBoundingClientRect(); kid.setAttribute('data-on', i); pl = 1; wake(); } go(i); } });
  });
  $('.v2-kb ul').addEventListener('pointerleave', function () { if (pin) { hov = -1; wake(); } else if (!mob) show(-1); }); kid.addEventListener('click', function () { if (mob || pin) go((act + 1) % 7); else show(act >= 6 ? -1 : act + 1); });
  var sx = null, sy; $('.v2-kb').addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  $('.v2-kb').addEventListener('touchend', function (e) { if (!mob || sx == null) return; var t = e.changedTouches[0], dx = t.clientX - sx; if (Math.abs(dx) > 48 && Math.abs(dx) > 2 * Math.abs(t.clientY - sy)) go(clamp(act + (dx < 0 ? 1 : -1), 0, 6)); sx = null; }, { passive: true });
  if (!red && matchMedia('(hover:hover)').matches) $('.v2-hero').addEventListener('pointermove', function (e) { var r = kid.getBoundingClientRect(), x = clamp((e.clientX - r.left - r.width * .5) / (W * .4), -1, 1), y = clamp((e.clientY - r.top - r.height * .25) / (VH * .5), -1, 1); set(kid, '--lx', x); set(kid, '--ly', y); });
}
addEventListener('scroll', wake, { passive: true }); document.addEventListener('visibilitychange', wake);
var lw = 0, lh = 0, lv = 0, rt;
function resized() { var w = M.clientWidth, h = M.offsetHeight; if (w === lw && Math.abs(h - lh) < 2 && (w < 900 || innerHeight === lv)) return; lw = w; lh = h; lv = innerHeight; clearTimeout(rt); rt = setTimeout(measure, ready ? 120 : 0); }
addEventListener('resize', resized); if (window.ResizeObserver) new ResizeObserver(resized).observe(M);
(document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () { lw = 0; resized(); setTimeout(function () { run = true; if (kid) kid.classList.add('go'); wake(); }, 250); });
})();
