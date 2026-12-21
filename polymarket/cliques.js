/* Draws the contract graph: one circle of dots for every question, always in the same places. Used by /polymarket/ and by its card on the home page. */
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, at, parent) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (parent) parent.append(e); return e; }
  function draw(svg, links) {
    svg.setAttribute('viewBox', '0 0 100 76'); svg.textContent = '';
    var lines = el('g', {}, svg), xy = [], groups = [], dots = [], of = [];
    POLY.q.forEach(function (q, g) {
      var cx = 12.5 + 25 * (g % 4), cy = 12.5 + 25.5 * Math.floor(g / 4), r = 3 + .68 * q[1], G = el('g', {}, svg); groups.push(G);
      for (var i = 0; i < q[1]; i++) {
        var t = 2 * Math.PI * i / q[1] - Math.PI / 2, x = cx + r * Math.cos(t), y = cy + r * Math.sin(t);
        xy.push([x, y]); of.push(g); dots.push(el('circle', { cx: x.toFixed(2), cy: y.toFixed(2), r: 1.45 }, G));
      }
    });
    var edges = links.map(function (e) { var a = xy[e[0]], b = xy[e[1]]; return el('line', { x1: a[0].toFixed(2), y1: a[1].toFixed(2), x2: b[0].toFixed(2), y2: b[1].toFixed(2) }, lines); });
    return { xy: xy, groups: groups, dots: dots, of: of, edges: edges };
  }
  window.Cliques = { draw: draw, el: el };
})();
