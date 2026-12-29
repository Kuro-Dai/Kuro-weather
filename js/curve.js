/* 전국 물때 · 날씨 — js/curve.js
 * 날씨 이모지 · SVG 코사인 물때 곡선 · 도트 물고기 아이콘(아틀라스 크롭)
 */
(function () {
  'use strict';

  var app = window.TideApp = window.TideApp || {};
  var DATA = app.DATA, E = app.E, ATLAS = app.ATLAS;
  var ATLAS_W = app.ATLAS_W, ATLAS_H = app.ATLAS_H, SPRITE_S = app.SPRITE_S;

  /* ---------- 날씨 컬러 SVG 아이콘 (흑백 깨진 이모지 대체: OS·브라우저 어디서나 선명) ----------
   * 맑음=노란 해 / 구름 조금=해+구름 / 구름 많음=해+큰 구름 / 흐림=구름
   * 비·이슬비=구름+빗방울 / 눈=구름+눈송이 / 바람=바람결 / 안개=옅은 구름 */
  var WX_COL = {
    sun: '#FFC83C',
    ray: '#FFB300',
    cloud: '#F4FBFF',
    cloudShade: '#BEE3F8',
    rain: '#6ECBFF',
    snow: '#EAF8FF',
    wind: '#D6F0FF'
  };
  function weatherKind(w) {
    var s = String(w || '');
    if (s.indexOf('눈') >= 0) return 'snow';
    if (s.indexOf('뇌우') >= 0 || s.indexOf('소나기') >= 0 || s.indexOf('비') >= 0) return 'rain';
    if (s.indexOf('바람') >= 0 || s.indexOf('강풍') >= 0 || s.indexOf('풍랑') >= 0) return 'wind';
    if (s.indexOf('안개') >= 0 || s.indexOf('흐림') >= 0 || s.indexOf('흐리') >= 0) return 'cloud';
    if (s.indexOf('구름 조금') >= 0) return 'partly';
    if (s.indexOf('구름') >= 0) return 'cloudy';
    if (s.indexOf('맑') >= 0) return 'sun';
    return 'partly';
  }
  function weatherIconSvg(w) {
    var kind = weatherKind(w);
    var svg = svgEl('svg', {
      viewBox: '0 0 24 24',
      'class': 'tide-wx-ico',
      width: '13',
      height: '13',
      'aria-hidden': 'true',
      focusable: 'false',
      'data-wx': kind
    });
    function add(tag, attrs) { var e = svgEl(tag, attrs); svg.appendChild(e); return e; }
    function sunDisc(cx, cy, r, rays, r1, r2) {
      add('circle', { cx: cx, cy: cy, r: r, fill: WX_COL.sun });
      if (!rays) return;
      for (var i = 0; i < rays.length; i++) {
        var a = rays[i] * Math.PI / 180;
        add('line', {
          x1: (cx + Math.cos(a) * r1).toFixed(2), y1: (cy + Math.sin(a) * r1).toFixed(2),
          x2: (cx + Math.cos(a) * r2).toFixed(2), y2: (cy + Math.sin(a) * r2).toFixed(2),
          stroke: WX_COL.ray, 'stroke-width': 2.2, 'stroke-linecap': 'round'
        });
      }
    }
    function cloud(cx, cy, s, shade) {
      var g = svgEl('g', { fill: WX_COL.cloud });
      function c(x, y, r) { g.appendChild(svgEl('circle', { cx: +(cx + x * s).toFixed(2), cy: +(cy + y * s).toFixed(2), r: +(r * s).toFixed(2) })); }
      c(-4.2, 1.2, 3.5);
      c(-0.2, -0.9, 4.5);
      c(4.0, 1.4, 3.2);
      g.appendChild(svgEl('rect', { x: +(cx - 7.0 * s).toFixed(2), y: +(cy + 1.4 * s).toFixed(2), width: +(14.2 * s).toFixed(2), height: +(4.4 * s).toFixed(2), rx: +(2.2 * s).toFixed(2) }));
      if (shade) {
        g.appendChild(svgEl('rect', { x: +(cx - 5.0 * s).toFixed(2), y: +(cy + 3.5 * s).toFixed(2), width: +(10.2 * s).toFixed(2), height: +(1.9 * s).toFixed(2), rx: +(0.95 * s).toFixed(2), fill: WX_COL.cloudShade }));
      }
      svg.appendChild(g);
    }

    if (kind === 'sun') {
      sunDisc(12, 12, 4.7, [0, 45, 90, 135, 180, 225, 270, 315], 7.2, 10.3);
    } else if (kind === 'partly') {
      sunDisc(15.4, 8.4, 3.4, [225, 270, 315, 0, 45], 5.1, 7.4);
      cloud(10.2, 14.4, 0.92, false);
    } else if (kind === 'cloudy') {
      sunDisc(7.8, 8.2, 3.3, [180, 225, 270, 315], 5.0, 7.3);
      cloud(13.2, 13.6, 1.0, true);
    } else if (kind === 'rain') {
      cloud(12, 8.8, 0.86, true);
      var drops = [[8.6, 15.8, 7.8, 19.4], [12.0, 15.8, 11.2, 19.4], [15.4, 15.8, 14.6, 19.4]];
      for (var d = 0; d < drops.length; d++) {
        add('line', { x1: drops[d][0], y1: drops[d][1], x2: drops[d][2], y2: drops[d][3], stroke: WX_COL.rain, 'stroke-width': 2.2, 'stroke-linecap': 'round' });
      }
    } else if (kind === 'snow') {
      cloud(12, 8.8, 0.86, true);
      add('circle', { cx: 8.2, cy: 17.0, r: 1.4, fill: WX_COL.snow });
      add('circle', { cx: 12.0, cy: 18.8, r: 1.4, fill: WX_COL.snow });
      add('circle', { cx: 15.8, cy: 17.0, r: 1.4, fill: WX_COL.snow });
    } else if (kind === 'wind') {
      var wd = ['M9.6 4.6A2 2 0 1 1 11.4 8H2', 'M17.7 7.7A2.5 2.5 0 1 1 19.5 12H2', 'M12.6 19.4A2 2 0 1 0 14.4 16H2'];
      for (var k = 0; k < wd.length; k++) {
        add('path', { d: wd[k], fill: 'none', stroke: WX_COL.wind, 'stroke-width': 2.1, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      }
    } else {
      cloud(12, 12.2, 1.0, true);
    }
    return svg;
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

  /* ---------- 조차 요약 한 줄 ----------
   * 최대 조차: h.cha (예: 강릉 19cm) · 평균 변화: 연속 극값(h.extremes) |diff| 의 평균을 정수 cm 로 반올림
   * 예) 강릉 극값 18→29→10→26cm → |diff| 11·19·16 → 평균 15cm → '조차 19cm (평균 변화 ±15cm)'
   * 극값이 2개 미만이면 평균을 생략하고 '조차 XXcm' 만 표시한다. */
  function tideRangeText(h) {
    var t = '조차 ' + h.cha + 'cm';
    var ex = h.extremes || [];
    if (ex.length >= 2) {
      var sum = 0;
      for (var i = 1; i < ex.length; i++) {
        sum += Math.abs(ex[i].cm - ex[i - 1].cm);
      }
      t += ' (평균 변화 ±' + Math.round(sum / (ex.length - 1)) + 'cm)';
    }
    return t;
  }

  function buildTideRangeRow(h) {
    var row = E('div', 'tide-range-row');
    row.textContent = tideRangeText(h);
    return row;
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

  app.weatherKind = weatherKind;
  app.weatherIconSvg = weatherIconSvg;
  app.emojiCode = emojiCode;
  app.buildCurveSvg = buildCurveSvg;
  app.tideRangeText = tideRangeText;
  app.buildTideRangeRow = buildTideRangeRow;
  app.fishIcon = fishIcon;
})();
