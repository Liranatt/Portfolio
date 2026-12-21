/* The court: three real plays, the widest strip calculated on every frame, and players that can be dragged. */
(function () {
  var $ = function (id) { return document.getElementById(id); }, el = Strip.el;
  // h: whose strip it is. a, d: how many attackers (with him) and defenders are on his side. story: from this second on. pass: [from, to, open?]
  var PLAYS = {
    lillard: { h: 1, a: 2, d: 3, start: 7.0, who: "Lillard's side", story: [
      [0, 'Before the drive the strip is 2 ft wide. If the ball went to CJ McCollum now, he would have almost no shot.'],
      [7.3, 'Damian Lillard rejects a screen and drives. Defenders turn to him, and the strip opens.'],
      [9.0, "Three defenders are on his side. McCollum's shot is now worth 1.18 points, but Lillard cannot pass to him: a defender stands between them.", [1, 3, false]],
      [9.9, "Meyers Leonard has the ball and can reach McCollum, whose shot is worth 1.35 points. He keeps it, takes a hard shot and misses. The box score gives Lillard nothing.", [2, 3, true]]] },
    curry: { h: 2, a: 2, d: 3, start: 3.2, who: "Curry's side", story: [
      [0, "Klay Thompson's defender is 2 ft away. A shot from him is worth 0.71 points."],
      [3.9, 'Stephen Curry has the ball, and two defenders go out to him.'],
      [4.9, "The strip reaches 18 ft. Thompson's defender is 7 ft away, his shot is worth 0.92 points, and the ball goes to him."]] },
    james: { h: 1, a: 1, d: 2, start: 0.2, who: "LeBron's side", story: [
      [0, "Matthew Dellavedova's defender is 4 ft away. A shot from him is worth 0.55 points."],
      [0.9, 'Two defenders go with LeBron James, and he is alone against them.'],
      [2.0, "The strip reaches 14 ft and the others play four on three. Dellavedova's defender is 15 ft away, and his shot is worth 0.94 points."],
      [2.9, 'The defenders come back and the strip starts to close. LeBron still has the ball.']] }
  };
  var c = Strip.court($('court')), pass = el('line', { 'class': 'pass' }, c.svg), men = [], names = [];
  for (var i = 0; i < 10; i++) (function (i) {
    var g = Strip.man(c.svg, i < 5); g.classList.add('man'); el('circle', { 'class': 'hit', r: 2.5 }, g); men.push(g);
    if (i < 5) names.push(el('text', { 'text-anchor': 'middle' }, c.svg));
    g.addEventListener('pointerdown', function (e) { stop(); g.setPointerCapture(e.pointerId); held = i; e.preventDefault(); });
    g.addEventListener('pointermove', function (e) {
      if (held !== i) return;
      var m = c.svg.getScreenCTM().inverse(), x = m.a * e.clientX + m.e, y = m.d * e.clientY + m.f;
      pos[i] = [Math.max(.6, Math.min(46, x)), Math.max(.6, Math.min(49.4, 50 - y))]; moved = true; draw();
    });
    ['pointerup', 'pointercancel'].forEach(function (n) { g.addEventListener(n, function () { held = -1; }); });
  })(i);
  names.forEach(function (n) { n.style.pointerEvents = 'none'; });

  var key, P, D, pos = [], held = -1, moved = false, at = 0, timer = 0, slider = $('t'), row = $('row');
  function choose(k) {
    stop(); key = k; P = PLAYS[k]; D = NBA.plays[k];
    document.querySelectorAll('.tabs button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.play === k)); });
    D.names.forEach(function (n, i) { names[i].textContent = n.split(' ').pop(); });
    slider.max = (D.t.length - 1) * 10; go((P.start - D.t[0]) * 5);
  }
  function go(f) {   // f: a step of the tracking (five a second), with fractions
    at = Math.max(0, Math.min(D.t.length - 1, f)); moved = false;
    var k = Math.min(Math.floor(at), D.t.length - 2), w = at - k; pos = [];
    for (var i = 0; i < 10; i++) pos.push([0, 1].map(function (q) { return D.xy[k][2 * i + q] * (1 - w) + D.xy[k + 1][2 * i + q] * w; }));
    slider.value = Math.round(at * 10); draw();
  }
  function holder() { var k = Math.round(at), h = P.h; for (var i = 0; i <= k; i++) if (D.hand[i] >= 0) h = D.hand[i]; return h; }
  function draw() {
    var s = Strip.split(pos, P.h, P.a, P.d, 360), h = holder(), sec = D.t[0] + at / 5, st = P.story[0];
    P.story.forEach(function (q) { if (sec >= q[0] - 1e-6) st = q; });
    c.strip(s);
    pos.forEach(function (p, i) {
      men[i].setAttribute('transform', 'translate(' + p[0].toFixed(2) + ' ' + c.y(p[1]).toFixed(2) + ')');
      if (i < 5) {
        men[i].firstChild.classList.toggle('ball', i === h);
        var below = p[1] > 47 || pos.slice(0, i).some(function (q) { return p[1] < 47 && Math.abs(q[0] - p[0]) < 7.5 && Math.abs(q[1] - p[1]) < 2.4; }); names[i].setAttribute('x', Math.max(3.4, Math.min(43, p[0])).toFixed(2)); names[i].setAttribute('y', (c.y(p[1]) + (below ? 2.9 : -1.7)).toFixed(2));
      }
    });
    var line = !moved && st[2]; pass.style.display = line ? '' : 'none';
    if (line) { pass.setAttribute('class', 'pass' + (line[2] ? '' : ' no')); [['1', pos[line[0]]], ['2', pos[line[1]]]].forEach(function (q) { pass.setAttribute('x' + q[0], q[1][0]); pass.setAttribute('y' + q[0], c.y(q[1][1])); }); }
    $('w').textContent = Math.round(s.width);
    $('count').textContent = P.who + ': ' + P.a + ' on ' + P.d + '. The other side: ' + (5 - P.a) + ' on ' + (5 - P.d) + '.';
    var text = !moved ? st[1] : s.width > 0 ? 'You moved a player. This is the widest strip that still leaves ' + P.a + ' on ' + P.d + ' on his side.' : 'You moved a player, and now no straight line leaves ' + P.a + ' on ' + P.d + ' on his side.';
    if ($('story').textContent !== text) $('story').textContent = text;
    $('clock').textContent = moved ? '' : sec.toFixed(1) + ' s'; hint(); side(s, h);
  }
  function hint() {
    var n = $('hint'); if (n.dataset.moved === String(moved)) return; n.dataset.moved = String(moved);
    n.textContent = moved ? '' : 'Drag any player and the line is calculated again.';
    if (moved) { var b = document.createElement('button'); b.type = 'button'; b.textContent = 'Put everyone back'; b.onclick = function () { go(at); }; n.append(b); }
  }
  function side(s, h) {   // the players on the direction of the strip, the side of the ball on the left
    row.textContent = ''; el('line', { 'class': 'floor', x1: 0, x2: 100, y1: 13, y2: 13 }, row); if (!s.order) return;
    var lo = s.order[0][0], hi = s.order[9][0], X = function (v) { return 3 + 94 * (v - lo) / (hi - lo); };
    el('rect', { 'class': 'gapbox', x: X(s.lo), y: 1, width: X(s.hi) - X(s.lo), height: 12 }, row);
    s.order.forEach(function (o) {
      if (o[1] < 5) el('circle', { 'class': 'off' + (o[1] === h ? ' ball' : ''), cx: X(o[0]), cy: 7, r: 1.7 }, row);
      else el('path', { 'class': 'def', d: 'M-1.2-1.2L1.2 1.2M-1.2 1.2L1.2-1.2', transform: 'translate(' + X(o[0]) + ' 7)' }, row);
    });
  }
  function stop() { cancelAnimationFrame(timer); timer = 0; $('go').textContent = 'Play'; }
  function play() {
    if (moved || at >= D.t.length - 1.01) go(0);
    var from = at, t0 = performance.now(); $('go').textContent = 'Pause';
    (function step(t) { go(from + Math.max(0, t - t0) / 1000 * 5 * .5); if (at < D.t.length - 1) timer = requestAnimationFrame(step); else stop(); })(t0);   // half speed
  }
  $('go').addEventListener('click', function () { if (timer) stop(); else play(); });
  slider.addEventListener('input', function () { stop(); go(slider.value / 10); });
  document.querySelector('.tabs').addEventListener('click', function (e) { if (e.target.dataset.play) choose(e.target.dataset.play); });
  choose('lillard');
})();
