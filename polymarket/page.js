(function () {
  var el = Cliques.el, $ = function (id) { return document.getElementById(id); }, kind = 'real', me = 0, G, near;

  // the graph: one step and two steps from the chosen contract
  function build() {
    G = Cliques.draw($('graph'), POLY[kind]); near = G.xy.map(function () { return new Set(); });
    POLY[kind].forEach(function (e) { near[e[0]].add(e[1]); near[e[1]].add(e[0]); });
    G.xy.forEach(function (p, i) { var t = el('circle', { 'class': 'tap', cx: p[0], cy: p[1], r: 2.7 }, $('graph')); t.addEventListener('click', function () { me = i; show(); }); });
    show();
  }
  function show() {
    var one = near[me], two = new Set();
    one.forEach(function (i) { near[i].forEach(function (j) { if (j !== me && !one.has(j)) two.add(j); }); });
    G.dots.forEach(function (d, i) { d.setAttribute('class', i === me ? 'me' : one.has(i) ? 'near' : two.has(i) ? 'far' : ''); });
    G.edges.forEach(function (l, k) { var a = POLY[kind][k][0], b = POLY[kind][k][1]; l.setAttribute('class', a === me || b === me ? 'near' : two.size && ((one.has(a) && two.has(b)) || (one.has(b) && two.has(a))) ? 'far' : ''); });
    $('more').textContent = '+' + two.size;
    $('count').textContent = one.size + ' contracts one step away, ' + (two.size || 'nobody') + ' new in the second step.';
    $('story').textContent = kind === 'real' ? 'The question: ' + POLY.q[G.of[me]][0].replace(/\?+/, '') + '. All its contracts are linked to each other, so the second step only comes back to them.'
      : 'Every contract keeps its number of links, but they now go anywhere. In a graph like this a second step does reach new places.';
  }
  document.querySelectorAll('[data-g]').forEach(function (b) { b.onclick = function () { kind = b.dataset.g; document.querySelectorAll('[data-g]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); build(); }; });
  build();

  // charts
  function text(svg, c, x, y, s, a) { var t = el('text', { 'class': c, x: x, y: y, 'text-anchor': a || 'start' }, svg); t.textContent = s; return t; }
  var sv = $('c-top'), X = function (i) { return 74 + i * 92; }, Y = function (v) { return 230 - (v - .22) / .014 * 190; };
  text(sv, 'axt', 0, 13, 'How well it fills in a hidden contract (R\u00b2)');
  [.22, .225, .23].forEach(function (v) { el('line', { 'class': 'ax', x1: 46, x2: 466, y1: Y(v), y2: Y(v) }, sv); text(sv, 'tick', 38, Y(v) + 4, v.toFixed(3), 'end'); });
  el('path', { 'class': 'ln c1', d: 'M' + POLY.topk.map(function (p, i) { return X(i) + ' ' + Y(p[1]).toFixed(1); }).join('L') }, sv);
  POLY.topk.forEach(function (p, i) { el('circle', { 'class': 'pt ' + (i === 4 ? 'f2' : 'f1'), cx: X(i), cy: Y(p[1]), r: i === 4 ? 7 : 5.5 }, sv); text(sv, 'tick', X(i), 250, p[0], 'middle'); if (i === 0 || i === 4) text(sv, 'val', X(i), Y(p[1]) - 13, p[1].toFixed(3), 'middle'); });
  text(sv, 'axt', 256, 274, 'Neighbours it may listen to', 'middle');

  sv = $('c-six'); X = function (v) { return 330 + v / .03 * 110; };
  el('line', { 'class': 'ref', x1: X(0), x2: X(0), y1: 6, y2: 244 }, sv);
  POLY.tries.forEach(function (t, i) {
    var y = 24 + i * 39, s = (t[2] < 0 ? '\u2212' : '+') + Math.abs(t[2]).toFixed(Math.abs(t[2]) < .001 ? 4 : 3);
    text(sv, 'val', 0, y - 1, t[0]); text(sv, 'tick', 0, y + 15, 'against ' + t[1]);
    el('line', { x1: X(0), x2: X(t[2]), y1: y + 3, y2: y + 3, stroke: 'var(--blue)', 'stroke-width': 2 }, sv); el('circle', { 'class': 'pt f1', cx: X(t[2]), cy: y + 3, r: 5.5 }, sv);
    text(sv, 'tick', t[2] < 0 ? X(0) + 10 : X(t[2]) + 11, y + 7, s);
  });
  text(sv, 'axt', X(0), 270, 'Model minus the simple rule', 'middle');

  sv = $('c-lad'); X = function (v) { return 118 + v / .3 * 340; };
  [0, .1, .2, .3].forEach(function (v) { el('line', { 'class': 'ax' + (v ? '' : ' zero'), x1: X(v), x2: X(v), y1: 8, y2: 200 }, sv); text(sv, 'tick', X(v), 220, v.toFixed(1), 'middle'); });
  POLY.ladder.forEach(function (r, i) {
    var y = 30 + i * 48, v = r.slice(2); text(sv, 'val', 0, y + 1, 'Recording ' + r[0]); text(sv, 'tick', 0, y + 17, 'last ' + r[1] + ' minutes');
    el('line', { x1: X(Math.min.apply(0, v)), x2: X(Math.max.apply(0, v)), y1: y + 4, y2: y + 4, stroke: 'var(--line)', 'stroke-width': 4 }, sv);
    [[0, 'var(--ink-3)'], [2, 'var(--blue)'], [1, 'var(--orange)']].forEach(function (q) { el('circle', { 'class': 'pt', cx: X(v[q[0]]), cy: y + 4, r: 7, style: 'fill:' + q[1] }, sv); });
  });
  text(sv, 'axt', 288, 245, 'How well it guesses the hidden change (R\u00b2)', 'middle');

  function table(head, rows, left) { var t = document.createElement('table'), h = t.createTHead().insertRow(), b = t.createTBody(); head.forEach(function (x, i) { var c = document.createElement('th'); c.scope = 'col'; c.textContent = x; if (i >= left) c.className = 'r'; h.append(c); }); rows.forEach(function (r) { var tr = b.insertRow(); r.forEach(function (x, i) { var c = tr.insertCell(); c.textContent = x; if (i >= left) c.className = 'r'; }); }); t.style.marginBottom = '24px'; $('tables').append(t); }
  table(['Neighbours', 'R\u00b2'], POLY.topk.map(function (p) { return [p[0], p[1].toFixed(4)]; }), 1);
  table(['Model', 'Against', 'Difference'], POLY.tries.map(function (p) { return [p[0], p[1], (p[2] < 0 ? '\u2212' : '+') + Math.abs(p[2]).toFixed(4)]; }), 2);
  table(['Recording', 'Minutes', 'Alone', 'With the average', 'With message passing'], POLY.ladder.map(function (r) { return [r[0], r[1], r[2].toFixed(3), r[3].toFixed(3), r[4].toFixed(3)]; }), 1);
})();
