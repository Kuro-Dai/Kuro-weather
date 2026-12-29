/* 전국 물때 · 날씨 — js/curve.js
 * 날씨 이모지 · SVG 코사인 물때 곡선 · 도트 물고기 아이콘(아틀라스 크롭)
 */
(function () {
  'use strict';

  var app = window.TideApp = window.TideApp || {};
  var DATA = app.DATA, E = app.E, ATLAS = app.ATLAS;
  var ATLAS_W = app.ATLAS_W, ATLAS_H = app.ATLAS_H, SPRITE_S = app.SPRITE_S;

  /* ---------- 날씨 이모지 ---------- */
  function weatherEmoji(w) {
    var s = String(w || '');
    if (s.indexOf('눈') >= 0) return '🌨️';
    if (s.indexOf('소나기') >= 0) return '🌧️';
    if (s.indexOf('비') >= 0) return '🌧️';
    if (s.indexOf('뇌우') >= 0) return '⛈️';
    if (s.indexOf('안개') >= 0) return '🌫️';
    if (s.indexOf('강풍') >= 0 || s.indexOf('풍랑') >= 0) return '🌬️';
    if (s.indexOf('구름') >= 0) return '⛅';
    if (s.indexOf('흐림') >= 0 || s.indexOf('흐리') >= 0) return '☁️';
    if (s.indexOf('맑') >= 0) return '☀️';
    return '🌤️';
  }
  function emojiCode(code, night) {
    if (code === 0 || code === 1) return night ? '🌙' : '☀️';
    if (code === 2) return night ? '☁️' : '⛅';
    if (code === 3) return '☁️';
    if (code === 45 || code === 48) return '🌫️';
    if (code >= 51 && code <= 67) return '🌧️';
    if (code >= 71 && code <= 77) return '🌨️';
    if (code >= 80 && code <= 82) return '🌧️';
    if (code === 85 || code === 86) return '🌨️';
    if (code >= 95) return '⛈️';
    return '🌤️';
  }

  /* ---------- SVG 코사인 물때 곡선 ---------- */
  var NS = 'http://www.w3.org/2000/svg';

  function svgEl(tag, attrs) {
    var e = document.createElementNS(NS, tag);
    if (attrs) {
      for (var k in attrs) {
        if (Object.prototype.hasOwnProperty.call(attrs, k)) e.setAttribute(k, attrs[k]);
      }
    }
    return e;
  }

  function buildCurveSvg(h) {
    var W = 340, L = 8, R = 332, T = 12, B = 76, BASE = 84;
    var toMin = app.toMin;
    var ex = [];
    for (var i = 0; i < h.extremes.length; i++) {
      ex.push({ m: toMin(h.extremes[i].t), cm: h.extremes[i].cm, type: h.extremes[i].type });
    }
    var mn = ex[0].cm, mx = ex[0].cm;
    for (var j = 1; j < ex.length; j++) {
      if (ex[j].cm < mn) mn = ex[j].cm;
      if (ex[j].cm > mx) mx = ex[j].cm;
    }
    var span = Math.max(mx - mn, 1);
    var yMin = mn - span * 0.24;
    var yMax = mx + span * 0.24;

    function X(m) { return L + (R - L) * (m / 1440); }
    function Y(cm) { return B - (B - T) * (cm - yMin) / (yMax - yMin); }

    var first = ex[0], second = ex[1], last = ex[ex.length - 1], prev = ex[ex.length - 2];
    var ext = [{ m: first.m - (second.m - first.m), cm: second.cm }].concat(ex, [{ m: last.m + (last.m - prev.m), cm: prev.cm }]);

    function tideAt(m) {
      if (m <= ext[0].m) return ext[0].cm;
      for (var k = 0; k < ext.length - 1; k++) {
        var a = ext[k], b = ext[k + 1];
        if (m >= a.m && m <= b.m) {
          var u = (m - a.m) / (b.m - a.m);
          return a.cm + (b.cm - a.cm) * (1 - Math.cos(Math.PI * u)) / 2;
        }
      }
      return ext[ext.length - 1].cm;
    }

    var svg = svgEl('svg', {
      viewBox: '0 0 ' + W + ' ' + (BASE + 2),
      'class': 'curve',
      role: 'img',
      'aria-label': h.name + ' ' + DATA.dateLabel + ' 물때 곡선'
    });

    var defs = svgEl('defs');
    var grad = svgEl('linearGradient', { id: 'tideFill', x1: '0', y1: '0', x2: '0', y2: '1' });
    var st1 = svgEl('stop', { offset: '0' });
    st1.style.stopColor = 'var(--curve-fill-top)';
    var st2 = svgEl('stop', { offset: '1' });
    st2.style.stopColor = 'var(--curve-fill-bot)';
    grad.appendChild(st1);
    grad.appendChild(st2);
    defs.appendChild(grad);
    svg.appendChild(defs);

    var base = svgEl('line', { x1: L, y1: BASE, x2: R, y2: BASE, 'class': 'curve-base' });
    svg.appendChild(base);

    var pts = [];
    for (var m = 0; m <= 1440; m += 6) {
      pts.push(X(m).toFixed(1) + ' ' + Y(tideAt(m)).toFixed(1));
    }
    var dLine = 'M' + pts.join(' L ');

    var fill = svgEl('path', {
      d: dLine + ' L ' + R + ' ' + BASE + ' L ' + L + ' ' + BASE + ' Z',
      'class': 'curve-fill'
    });
    svg.appendChild(fill);

    var line = svgEl('path', { d: dLine, 'class': 'curve-line' });
    svg.appendChild(line);

    for (var d = 0; d < ex.length; d++) {
      svg.appendChild(svgEl('circle', {
        cx: X(ex[d].m).toFixed(1),
        cy: Y(ex[d].cm).toFixed(1),
        r: '4.4',
        'class': 'dot dot-' + ex[d].type
      }));
    }

    var nowLine = null, nowDot = null;
    function syncNow() {
      var now = app.kstNow();
      var same = (now.dateStr === DATA.date);
      if (same) {
        if (!nowLine) {
          nowLine = svgEl('line', { 'class': 'now-line' });
          nowDot = svgEl('circle', { r: '3.6', 'class': 'now-dot' });
          svg.appendChild(nowLine);
          svg.appendChild(nowDot);
        }
        var nx = X(now.minutes).toFixed(1);
        nowLine.setAttribute('x1', nx);
        nowLine.setAttribute('x2', nx);
        nowLine.setAttribute('y1', '3');
        nowLine.setAttribute('y2', BASE);
        nowDot.setAttribute('cx', nx);
        nowDot.setAttribute('cy', Y(tideAt(now.minutes)).toFixed(1));
        nowLine.style.display = '';
        nowDot.style.display = '';
      } else if (nowLine) {
        nowLine.style.display = 'none';
        nowDot.style.display = 'none';
      }
    }
    syncNow();

    app.curveCtx = { sync: syncNow };
    return svg;
  }

  /* ---------- 도트 물고기 아이콘 (아틀라스 크롭) ---------- */
  function fishIcon(key, small) {
    var sp = E('span', 'ficon');
    if (small) sp.style.height = '18px';
    if (key === 'hakkkongchi') {
      var img = E('img', 'ficon-img');
      img.src = 'assets/hakkkongchi.webp';
      img.alt = '';
      img.setAttribute('aria-hidden', 'true');
      img.style.width = '30px';
      img.style.height = '8px';
      sp.appendChild(img);
      return sp;
    }
    var r = ATLAS[key];
    if (!r) { sp.style.display = 'none'; return sp; }
    var x = r[0], y = r[1], w = r[2], hh = r[3];
    var s = SPRITE_S;
    var inner = E('span', 'ficon-i');
    inner.style.width = (w * s).toFixed(1) + 'px';
    inner.style.height = (hh * s).toFixed(1) + 'px';
    inner.style.backgroundSize = (ATLAS_W * s).toFixed(1) + 'px ' + (ATLAS_H * s).toFixed(1) + 'px';
    inner.style.backgroundPosition = (-x * s).toFixed(1) + 'px ' + (-y * s).toFixed(1) + 'px';
    inner.setAttribute('aria-hidden', 'true');
    sp.appendChild(inner);
    return sp;
  }

  app.weatherEmoji = weatherEmoji;
  app.emojiCode = emojiCode;
  app.buildCurveSvg = buildCurveSvg;
  app.fishIcon = fishIcon;
})();
