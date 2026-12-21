/* The result charts, drawn from data.js (the study's own tables). */
(function () {
  var el = Strip.el, tip = document.getElementById('tip'), f2 = function (v) { return (v < 0 ? '\u2212' : '') + Math.abs(v).toFixed(2); }, f3 = function (v) { return (v < 0 ? '\u2212' : '') + Math.abs(v).toFixed(3); };
  function show(e, title, lines) {
    tip.textContent = ''; var b = document.createElement('b'); b.textContent = title; tip.append(b);
    lines.forEach(function (l) { var d = document.createElement('div'); d.textContent = l; tip.append(d); });
    tip.hidden = false; var r = e.currentTarget.getBoundingClientRect(), x = e.clientX || r.left + r.width / 2, y = e.clientY || r.top;
    tip.style.left = Math.max(8, Math.min(innerWidth - tip.offsetWidth - 8, x + 14)) + 'px'; tip.style.top = Math.max(8, y - tip.offsetHeight - 12) + 'px';
  }
  function hot(node, title, lines) {
    node.setAttribute('tabindex', '0'); node.setAttribute('aria-label', title + '. ' + lines.join('. '));
    ['pointerenter', 'pointermove', 'focus'].forEach(function (n) { node.addEventListener(n, function (e) { show(e, title, lines); }); });
    ['pointerleave', 'blur'].forEach(function (n) { node.addEventListener(n, function () { tip.hidden = true; }); });
  }
  addEventListener('scroll', function () { tip.hidden = true; }, { passive: true });

  var small = innerWidth < 700;   // a phone: a narrower drawing, so the text keeps its size
  function frame(name, o) {
    var W = small ? 350 : 480, H = 280, L = 46, R = 14, T = 32, B = 46, svg = document.querySelector('[data-chart="' + name + '"]');
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    var X = function (v) { return L + (W - L - R) * (v - o.x[0]) / (o.x[1] - o.x[0]); }, Y = function (v) { return H - B - (H - B - T) * (v - o.y[0]) / (o.y[1] - o.y[0]); };
    o.yt.forEach(function (v) { el('line', { 'class': 'ax' + (v === 0 ? ' zero' : ''), x1: L, x2: W - R, y1: Y(v), y2: Y(v) }, svg); el('text', { 'class': 'tick', x: L - 8, y: Y(v) + 4.5, 'text-anchor': 'end' }, svg).textContent = o.fmt(v); });
    o.xt.forEach(function (t) { el('text', { 'class': 'tick', x: X(t[0]), y: H - B + 19, 'text-anchor': 'middle' }, svg).textContent = t[1]; });
    el('text', { 'class': 'axt', x: (L + W - R) / 2, y: H - 6, 'text-anchor': 'middle' }, svg).textContent = o.xl;
    el('text', { 'class': 'axt', x: 0, y: 13 }, svg).textContent = o.yl;
    return { svg: svg, X: X, Y: Y, T: T, bottom: H - B,
      line: function (q, k) {
        q.forEach(function (p) { if (p.lo != null) el('line', { 'class': 'ci c' + k, x1: X(p.x), x2: X(p.x), y1: Y(p.lo), y2: Y(p.hi) }, svg); });
        el('path', { 'class': 'ln c' + k, d: 'M' + q.map(function (p) { return X(p.x).toFixed(1) + ' ' + Y(p.y).toFixed(1); }).join('L') }, svg);
        q.forEach(function (p) { el('circle', { 'class': 'pt f' + k, cx: X(p.x), cy: Y(p.y), r: 5.5 }, svg); });
      },
      label: function (p, text, dy) { el('text', { 'class': 'val', x: X(p.x), y: Y(p.y) + (dy || -13), 'text-anchor': 'middle' }, svg).textContent = text; },
      touch: function (xs, tell) {   // one column per point: easier to hit than the dot
        xs.forEach(function (x, i) { var a = i ? (X(xs[i - 1]) + X(x)) / 2 : X(x) - 26, b = i < xs.length - 1 ? (X(x) + X(xs[i + 1])) / 2 : X(x) + 26; var t = tell(i); hot(el('rect', { 'class': 'hot', x: a, y: T, width: b - a, height: H - B - T }, svg), t[0], t[1]); });
      } };
  }
  var N = NBA, NAMES = ['not behind one', '0 to 2 ft', '2 to 4 ft', '4 to 6 ft', '6 to 8 ft', '8 to 10 ft', 'over 10 ft'];
  var q = N.size.map(function (s, i) { return { x: i, y: s.v, lo: s.lo, hi: s.hi }; });
  var c = frame('size', { x: [-.4, 6.4], y: [0, .15], yt: [0, .05, .1, .15], fmt: f2, xt: [[0, 'none'], [1, '0-2'], [2, '2-4'], [3, '4-6'], [4, '6-8'], [5, '8-10'], [6, '10+']], xl: 'Width of the strip he is behind (ft)', yl: 'Points his shot gains' });
  c.line(q, 1); c.label(q[0], f2(q[0].y), 42); c.label(q[5], f2(q[5].y), -22);
  c.touch([0, 1, 2, 3, 4, 5, 6], function (i) { var s = N.size[i]; return ['Strip: ' + NAMES[i], ['His shot gains ' + f3(s.v) + ' points', '95% interval ' + f3(s.lo) + ' to ' + f3(s.hi), s.n.toLocaleString('en') + ' cases']]; });

  q = N.back.map(function (b) { return { x: b[0], y: b[1] }; });
  c = frame('back', { x: [0, 9.6], y: [0, 2], yt: [0, .5, 1, 1.5, 2], fmt: function (v) { return v.toFixed(1); }, xt: [[0, '0'], [2, '2'], [4, '4'], [6, '6'], [8, '8']], xl: 'Width of the strip when the pass leaves (ft)', yl: 'Seconds, median' });
  c.line(q, 1); c.label(q[0], '0.2 s'); c.label(q[4], '1.8 s');
  c.touch(q.map(function (p) { return p.x; }), function (i) { return ['Strip of ' + q[i].x.toFixed(1) + ' ft', ['A defender is back after ' + q[i].y.toFixed(1) + ' s']]; });

  var z = N.close.map(function (b) { return { x: b[0], y: b[1] }; });
  c = frame('close', { x: [-3.4, 3.4], y: [0, 24], yt: [0, 6, 12, 18, 24], fmt: function (v) { return v + '%'; }, xt: [[-2, '2 farther'], [0, 'as usual'], [2, '2 closer']], xl: 'How close the two nearest defenders are, ft', yl: 'Moments with a wide strip' });
  c.line(z, 1); c.label(z[0], '8%'); c.label(z[4], '20%');
  c.touch(z.map(function (p) { return p.x; }), function (i) { var v = z[i].x; return [Math.abs(v) < .1 ? 'As close as usual' : Math.abs(v).toFixed(1) + ' ft ' + (v > 0 ? 'closer' : 'farther') + ' than usual', ['A wide strip in ' + z[i].y.toFixed(1) + '% of moments']]; });

  var S = N.short; c = frame('short', { x: [-.4, 3.4], y: [-.05, .15], yt: [-.05, 0, .05, .1, .15], fmt: f2, xt: [[0, '0'], [1, '1'], [2, '2'], [3, '3 or more']], xl: 'Men he is short of', yl: 'Points more than without his move' });
  c.line(S.map(function (s) { return { x: s.m + .04, y: s.p, lo: s.plo, hi: s.phi }; }), 2); c.line(S.map(function (s) { return { x: s.m - .04, y: s.c, lo: s.lo, hi: s.hi }; }), 1);
  c.touch([0, 1, 2, 3], function (i) { var s = S[i]; return [['Not outnumbered', 'One man short', 'Two men short', 'Three or more short'][i], ['Created: ' + f3(s.c) + ' (' + f3(s.lo) + ' to ' + f3(s.hi) + ')', 'Really scored: ' + f3(s.p) + ' (' + f3(s.plo) + ' to ' + f3(s.phi) + ')', s.n.toLocaleString('en') + ' strips']]; });

  function table(id, blocks) {
    blocks.forEach(function (b) {
      var t = document.createElement('table'), h = t.createTHead().insertRow(), body = t.createTBody();
      b.head.forEach(function (x, i) { var th = document.createElement('th'); th.scope = 'col'; th.textContent = x; if (i >= b.left) th.className = 'r'; h.append(th); });
      b.rows.forEach(function (r) { var tr = body.insertRow(); r.forEach(function (x, i) { var td = tr.insertCell(); td.textContent = x; if (i >= b.left) td.className = 'r'; }); });
      t.style.marginBottom = '24px'; document.getElementById(id).append(t);
    });
  }
  var iv = function (a, b) { return f3(a) + ' to ' + f3(b); };
  table('tbl-charts', [
    { left: 1, head: ['Strip he is behind', 'Shot gains', '95% interval', 'Cases'], rows: N.size.map(function (s, i) { return [NAMES[i], f3(s.v), iv(s.lo, s.hi), s.n.toLocaleString('en')]; }) },
    { left: 0, head: ['Strip, ft', 'Defender back, s'], rows: N.back.map(function (b) { return [b[0].toFixed(1), b[1].toFixed(1)]; }) },
    { left: 0, head: ['Closer than usual, ft', 'Moments with a wide strip'], rows: N.close.map(function (b) { return [f2(b[0]), b[1].toFixed(1) + '%']; }) },
    { left: 0, head: ['Men short', 'Created', '95% interval', 'Really scored', '95% interval'], rows: S.map(function (s) { return [s.m === 3 ? '3 or more' : s.m, f3(s.c), iv(s.lo, s.hi), f3(s.p), iv(s.plo, s.phi)]; }) }]);

  // points by the count of attackers and defenders (Table 2 of the paper, a strip of 6 ft)
  var G = [[[1.45, 3710], [1.20, 14345], [1.18, 13499], [1.12, 8685], [1.09, 3987]], [[1.60, 396], [1.35, 5781], [1.13, 37189], [1.10, 43383], [1.09, 34193]],
    [[1.74, 35], [1.52, 920], [1.31, 8592], [1.09, 63562], [1.08, 76981]], [null, [1.57, 150], [1.45, 1571], [1.27, 10551], [1.08, 85820]]];
  var heat = document.getElementById('heat'), hr = heat.createTHead().insertRow(), tb = heat.createTBody();
  var top = document.createElement('th'); top.colSpan = 5; top.scope = 'colgroup'; top.textContent = 'Defenders'; hr.append(document.createElement('td'), top); hr = heat.tHead.insertRow();
  ['', '0', '1', '2', '3', '4'].forEach(function (t) { var th = document.createElement('th'); th.scope = 'col'; th.textContent = t; hr.append(th); });
  G.forEach(function (r, i) {
    var tr = tb.insertRow(), th = document.createElement('th'); th.scope = 'row'; th.textContent = i ? (i + 1) + ' attackers' : '1 attacker'; tr.append(th);
    r.forEach(function (v, d) {
      var td = tr.insertCell(); if (!v) return;
      var s = document.createElement('small'), k = Math.round(6 + 94 * Math.min(1, (v[0] - 1.05) / .6)); s.textContent = v[1].toLocaleString('en');
      td.append(v[0].toFixed(2), s); td.style.background = 'color-mix(in oklab, #1d5fb3 ' + k + '%, var(--raise))'; td.style.color = k > 77 ? '#fff' : 'var(--ink)'; if (i + 1 > d) td.className = 'up';
    });
  });

  // the 74 players (Figure 7)
  var W = small ? 350 : 1000, H = small ? 440 : 580, L = small ? 42 : 56, B = 56, T = 34, R = small ? 12 : 20, sv = document.getElementById('players'); sv.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
  var X = function (v) { return L + (W - L - R) * (v - 13) / 28; }, Y = function (v) { return H - B - (H - B - T) * (v - .01) / .165; }, P = N.players;
  [.02, .06, .1, .14].forEach(function (v) { el('line', { 'class': 'ax', x1: L, x2: W - R, y1: Y(v), y2: Y(v) }, sv); el('text', { 'class': 'tick', x: L - 8, y: Y(v) + 4.5, 'text-anchor': 'end' }, sv).textContent = f2(v); });
  [15, 20, 25, 30, 35, 40].forEach(function (v) { el('text', { 'class': 'tick', x: X(v), y: H - B + 22, 'text-anchor': 'middle' }, sv).textContent = v; });
  el('text', { 'class': 'axt', x: (L + W - R) / 2, y: H - 8, 'text-anchor': 'middle' }, sv).textContent = 'Wide strips he opens in 100 touches';
  el('text', { 'class': 'axt', x: 0, y: 13 }, sv).textContent = 'Points each one adds to the best shot behind it';
  var mean = function (k) { return P.reduce(function (s, p) { return s + p[k]; }, 0) / P.length; }, mx = mean(2), my = mean(3);
  el('line', { 'class': 'avg', x1: X(mx), x2: X(mx), y1: T, y2: H - B }, sv); el('line', { 'class': 'avg', x1: L, x2: W - R, y1: Y(my), y2: Y(my) }, sv);
  el('text', { 'class': 'tick', x: W - R, y: Y(my) - 7, 'text-anchor': 'end' }, sv).textContent = 'average ' + f2(my); el('text', { 'class': 'tick', x: X(mx) + 7, y: H - B - 8 }, sv).textContent = 'average ' + mx.toFixed(0);
  // named on the chart: [dx, dy, anchor]
  var NM = { 'DeMar DeRozan': [0, -18, 'middle'], 'Reggie Jackson': [0, 27, 'middle'], 'LeBron James': [0, -16, 'middle'], 'Tony Parker': [13, 5, 'start'], 'Damian Lillard': [-13, -8, 'end'], 'Eric Bledsoe': [12, -8, 'start'], 'CJ McCollum': [13, 9, 'start'], 'James Harden': [12, 5, 'start'], 'John Wall': [-13, 2, 'end'], 'Stephen Curry': [12, 6, 'start'], 'Paul George': [11, 13, 'start'] };
  if (small) ['CJ McCollum', 'John Wall', 'Stephen Curry', 'Paul George', 'Eric Bledsoe'].forEach(function (n) { delete NM[n]; });
  P.slice().sort(function (a, b) { return b[4] - a[4]; }).forEach(function (p) {
    var r = (4 + 3.1 * p[4]) * (small ? .72 : 1), dot = el('circle', { 'class': 'p' + (NM[p[0]] ? ' named' : ''), cx: X(p[2]), cy: Y(p[3]), r: r }, sv), h = el('circle', { 'class': 'hot', cx: X(p[2]), cy: Y(p[3]), r: Math.max(12, r + 3) }, sv);
    hot(h, p[0], [p[4].toFixed(1) + ' points created in a game', p[1].toFixed(1) + ' wide strips in a game, ' + p[2].toFixed(0) + ' in 100 touches', f2(p[3]) + ' points each time']); h.removeAttribute('tabindex');
    h.addEventListener('pointerenter', function () { dot.classList.add('on'); }); h.addEventListener('pointerleave', function () { dot.classList.remove('on'); });
  });
  P.forEach(function (p) { var n = NM[p[0]]; if (n) { var t = el('text', { 'class': 'nm', x: X(p[2]) + n[0], y: Y(p[3]) + n[1], 'text-anchor': n[2] }, sv); t.textContent = p[0].split(' ').pop(); t.style.pointerEvents = 'none'; } });
  table('tbl-players', [{ left: 1, head: ['Player', 'Created in a game', '95% interval', 'Strips in a game', 'In 100 touches', 'Each time'], rows: P.slice().sort(function (a, b) { return b[4] - a[4]; }).map(function (p) { return [p[0], p[4].toFixed(1), p[5].toFixed(1) + ' to ' + p[6].toFixed(1), p[1].toFixed(1), p[2].toFixed(0), f2(p[3])]; }) }]);
})();
