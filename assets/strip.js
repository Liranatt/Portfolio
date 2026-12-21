/* The widest empty strip between two groups of players, and a half court to draw it on (/nba/ and its card on the home page). Also the theme button. */
(function () {
  // Ten players, the first five attack. The widest strip that leaves `a` attackers (the man `h` one of them) and `d` defenders on one side.
  // The study checks 48 directions; 360 are used here so that the drawing moves smoothly.
  function split(P, h, a, d, n) {
    var best = { width: 0 }, k = a + d;
    for (var j = 0; j < n; j++) {
      var t = 2 * Math.PI * j / n, ux = Math.cos(t), uy = Math.sin(t);
      var o = P.map(function (p, i) { return [p[0] * ux + p[1] * uy, i]; }).sort(function (x, y) { return x[0] - y[0]; });
      var att = 0, has = false;
      for (var i = 0; i < k; i++) { if (o[i][1] < 5) att++; if (o[i][1] === h) has = true; }
      if (has && att === a && o[k][0] - o[k - 1][0] > best.width)
        best = { width: o[k][0] - o[k - 1][0], u: [ux, uy], lo: o[k - 1][0], hi: o[k][0], order: o };
    }
    return best;
  }
  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, at, parent) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (parent) parent.append(e); return e; }
  // Feet from the corner under the basket, x away from the baseline, y up: the same view as the figures of the paper.
  function court(svg) {
    svg.setAttribute('viewBox', '-1 -1 48 52'); svg.classList.add('court');
    var id = 'clip' + Math.random().toString(36).slice(2), y = function (v) { return 50 - v; };
    var c = el('clipPath', { id: id }, el('defs', {}, svg)); el('rect', { x: 0, y: 0, width: 47, height: 50 }, c);
    var g = el('g', { 'clip-path': 'url(#' + id + ')' }, svg), band = el('polygon', { 'class': 'band' }, g);
    var a = Math.asin(22 / 23.75), arc = 'M0 ' + y(3) + 'H' + (5.25 + 23.75 * Math.cos(a)).toFixed(2) + 'A23.75 23.75 0 0 0 ' + (5.25 + 23.75 * Math.cos(a)).toFixed(2) + ' ' + y(47) + 'H0';
    el('path', { 'class': 'mark', d: 'M0 17H19V33H0' }, svg); el('path', { 'class': 'mark', d: arc }, svg);
    el('circle', { 'class': 'rim', cx: 5.25, cy: 25, r: .75 }, svg);
    el('path', { 'class': 'wall', d: 'M47 0H0V50H47' }, svg);
    var g2 = el('g', { 'clip-path': 'url(#' + id + ')' }, svg), cut = el('line', { 'class': 'cut' }, g2);
    return {
      svg: svg, y: y,
      strip: function (s) {
        var on = s && s.width > 0; band.style.display = cut.style.display = on ? '' : 'none'; if (!on) return;
        var u = s.u, v = [-u[1] * 90, u[0] * 90], at = function (r, sgn) { return (u[0] * r + sgn * v[0]).toFixed(2) + ',' + y(u[1] * r + sgn * v[1]).toFixed(2); };
        band.setAttribute('points', [at(s.lo, -1), at(s.lo, 1), at(s.hi, 1), at(s.hi, -1)].join(' '));
        var m = (s.lo + s.hi) / 2, p = at(m, -1).split(','), q = at(m, 1).split(',');
        cut.setAttribute('x1', p[0]); cut.setAttribute('y1', p[1]); cut.setAttribute('x2', q[0]); cut.setAttribute('y2', q[1]);
      }
    };
  }
  function man(parent, attacks) {
    var g = el('g', {}, parent);
    if (attacks) el('circle', { 'class': 'off', r: 1.05 }, g); else el('path', { 'class': 'def', d: 'M-.75-.75L.75 .75M-.75 .75L.75-.75' }, g);
    return g;
  }
  window.Strip = { split: split, court: court, man: man, el: el };

  // light / dark: follows the system until the button is pressed
  var root = document.documentElement;
  try { var saved = localStorage.getItem('theme'); if (saved) root.dataset.theme = saved; } catch (e) {}
  document.addEventListener('click', function (e) {
    if (!e.target.closest || !e.target.closest('.theme')) return;
    var dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    root.dataset.theme = dark ? 'light' : 'dark'; try { localStorage.setItem('theme', root.dataset.theme); } catch (err) {}
    dispatchEvent(new Event('themechange'));
  });
})();
