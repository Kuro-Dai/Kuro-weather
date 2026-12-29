/* 전국 물때 · 날씨 — app.js
 * 검색 드롭다운(실시간) · 해역 탭(전체/동해/서해/남해/제주/⭐) · 즐겨찾기 ★ (localStorage 'tide_favs')
 * 출조 지수 · 시간대별 해황(3시간) · 주간 7일 · SVG 코사인 물때 곡선 · 테마(자동/다크/파스텔)
 * 스와이프 덱: 현재 덱(해역 탭 전체 또는 검색 결과 고정)을 좌우 스와이프·‹ › 로 넘김 (양끝 순환)
 */
(function () {
  'use strict';

  var DATA = window.TIDE_DATA;
  if (!DATA || !DATA.harbors) return;

  var ATLAS = DATA.atlas || {};
  var ATLAS_W = 448, ATLAS_H = 164;
  var SPRITE_S = 0.52;                  /* 아틀라스 → 도트 물고기 표시 배율 (세로 18~20px) */
  var FAV_KEY = 'tide_favs';            /* 즐겨찾기: JSON 배열 하나만 저장, 탭할 때만 write */
  var DROP_LIMIT = 20;                  /* 검색 드롭다운 최대 표시 건수 (전국 160곳에서도 매끄럽게) */
  var SWIPE_MIN = 45;                   /* 스와이프 인정 최소 수평 이동(px) */
  var SWIPE_RATIO = 1.3;                /* 수평 > 수직 × 1.3 일 때만 덱 넘김 */

  var $ = function (id) { return document.getElementById(id); };

  var state = {
    theme: 'auto',
    sea: 'all',
    query: '',
    currentId: DATA.harbors[0].id,
    favs: {},
    dropIds: [],
    deckIds: null,                      /* 검색 결과를 고르면 그 결과 리스트가 고정 덱이 된다 */
    deckLabel: '',                      /* 고정 검색 덱 라벨 (예: '거제') */
    animate: false
  };

  /* ---------- 저장소 ---------- */
  function lsGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }
  function ssGet(k) { try { return window.sessionStorage.getItem(k); } catch (e) { return null; } }
  function ssSet(k, v) { try { window.sessionStorage.setItem(k, v); } catch (e) {} }

  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function E(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt !== undefined && txt !== null) e.textContent = txt;
    return e;
  }

  function getHarbor(id) {
    for (var i = 0; i < DATA.harbors.length; i++) {
      if (DATA.harbors[i].id === id) return DATA.harbors[i];
    }
    return DATA.harbors[0];
  }

  function mulText(mul) {
    if (mul === null || mul === undefined || mul === '') return '-';
    return (typeof mul === 'number') ? (mul + '물') : String(mul);
  }

  /* ---------- 테마: 자동(폰 설정) → 다크 → 파스텔 ---------- */
  var mq = (window.matchMedia) ? window.matchMedia('(prefers-color-scheme: light)') : null;
  var THEME_LABEL = { auto: '자동', dark: '다크', pastel: '파스텔' };
  var THEME_NEXT = { auto: 'dark', dark: 'pastel', pastel: 'auto' };

  function normTheme(v) {
    return (v === 'dark' || v === 'pastel' || v === 'auto') ? v : 'auto';
  }
  function resolveTheme(mode) {
    if (mode === 'pastel') return 'pastel';
    if (mode === 'dark') return 'dark';
    return (mq && mq.matches) ? 'pastel' : 'dark';
  }
  function applyTheme() {
    var res = resolveTheme(state.theme);
    var root = document.documentElement;
    root.setAttribute('data-theme', res);
    root.setAttribute('data-theme-mode', state.theme);
    var btn = $('themeBtn');
    if (btn) {
      btn.textContent = THEME_LABEL[state.theme];
      btn.setAttribute('aria-label', '테마: ' + THEME_LABEL[state.theme] +
        (state.theme === 'auto' ? ' (폰 설정 따라감)' : '') +
        ' — 누르면 ' + THEME_LABEL[THEME_NEXT[state.theme]]);
    }
    var meta = $('metaTheme');
    if (meta) meta.setAttribute('content', res === 'pastel' ? '#dcecf9' : '#0a1a2e');
  }
  function onThemeClick() {
    state.theme = THEME_NEXT[state.theme];
    lsSet('tide_theme', state.theme);
    applyTheme();
  }
  function onSystemThemeChange() {
    if (state.theme === 'auto') applyTheme();
  }

  /* ---------- 즐겨찾기 (localStorage['tide_favs'] = JSON 배열) ---------- */
  function loadFavs() {
    var list = [];
    var raw = lsGet(FAV_KEY);
    if (raw) {
      try {
        var parsed = JSON.parse(raw);
        if (Object.prototype.toString.call(parsed) === '[object Array]') list = parsed;
      } catch (e) { list = []; }
    }
    var set = {};
    for (var i = 0; i < list.length; i++) set[String(list[i])] = true;
    for (var j = 0; j < DATA.harbors.length; j++) {
      var id = DATA.harbors[j].id;
      /* 예전 버전 개별 키(tide_fav_<id>)가 남아 있으면 읽기만 해서 합쳐 둔다 (저장은 탭할 때만) */
      if (!set[id] && lsGet('tide_fav_' + id) === '1') set[id] = true;
      state.favs[id] = !!set[id];
    }
  }
  function favIdList() {
    var out = [];
    for (var i = 0; i < DATA.harbors.length; i++) {
      var id = DATA.harbors[i].id;
      if (state.favs[id]) out.push(id);
    }
    return out;
  }
  function saveFavs() {
    lsSet(FAV_KEY, JSON.stringify(favIdList()));
  }
  function favCount() {
    var n = 0;
    for (var i = 0; i < DATA.harbors.length; i++) if (state.favs[DATA.harbors[i].id]) n++;
    return n;
  }
  function toggleFav(id) {
    var next = !state.favs[id];
    state.favs[id] = next;
    saveFavs();
    if (state.sea === 'fav') {
      /* 즐겨찾기 탭에서는 고정 검색 덱을 풀고 즐겨찾기 목록을 다시 덱으로 삼는다 */
      state.deckIds = null;
      state.deckLabel = '';
      var list = tabList();
      if (!next && state.currentId === id && list.length) {
        state.currentId = list[0].id;
        ssSet('tide_last', state.currentId);
      }
    }
    renderHero();
    renderCards(getHarbor(state.currentId));
    renderOthers();
    renderTabs();
  }

  /* ---------- 초성 검색 ---------- */
  var CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  function chosungOf(str) {
    var out = '';
    for (var i = 0; i < str.length; i++) {
      var c = str.charCodeAt(i);
      if (c >= 0xAC00 && c <= 0xD7A3) out += CHO.charAt(Math.floor((c - 0xAC00) / 588));
      else if (c >= 0x3131 && c <= 0x314E) out += str.charAt(i);
    }
    return out;
  }
  function isChosungQuery(q) {
    if (!q.length) return false;
    for (var i = 0; i < q.length; i++) {
      var c = q.charCodeAt(i);
      if (!(c >= 0x3131 && c <= 0x314E)) return false;
    }
    return true;
  }
  function matchHarbor(h, q) {
    if (!q) return true;
    if (q === '항') return true;             /* '항' 한 글자는 전체 항구 */
    /* 끝의 '항'은 떼고 비교: '포항' 검색이 목포항·후포항에 걸리지 않게 */
    var plainName = h.name.replace(/\s*항$/, '');
    var hay = (plainName + ' ' + h.short + ' ' + (h.region || '') + ' ' + h.sea).toLowerCase().replace(/\s+/g, '');
    if (hay.indexOf(q) >= 0) return true;
    /* '대포항'·'속천항'처럼 '항'을 붙여 검색하면 이름의 단어에서 '항'만 뗀 말과 정확히 맞는지 본다
       ('포항'이 목포항·후포항에 걸리지 않도록 단어 단위로만 비교) */
    if (q.length > 1 && q.charAt(q.length - 1) === '항') {
      var q2 = q.slice(0, -1);
      if ((' ' + plainName.toLowerCase() + ' ').indexOf(' ' + q2 + ' ') >= 0) return true;
    }
    if (isChosungQuery(q)) {
      var parts = (h.name + ' ' + (h.region || '') + ' ' + h.sea + ' ' + h.short).split(/\s+/);
      for (var i = 0; i < parts.length; i++) {
        if (chosungOf(parts[i]).indexOf(q) >= 0) return true;
      }
      if (chosungOf(h.name.replace(/\s+/g, '')).indexOf(q) >= 0) return true;
    }
    return false;
  }
  function matchList(q) {
    var res = [];
    for (var i = 0; i < DATA.harbors.length; i++) {
      if (matchHarbor(DATA.harbors[i], q)) res.push(DATA.harbors[i]);
    }
    /* 즐겨찾기 상단 정렬 (원래 순서 유지) */
    var favs = [], rest = [];
    for (var k = 0; k < res.length; k++) {
      if (state.favs[res[k].id]) favs.push(res[k]);
      else rest.push(res[k]);
    }
    return favs.concat(rest);
  }
  function normQ(q) { return String(q || '').toLowerCase().replace(/\s+/g, ''); }

  /* 해역 탭 기본 덱 (검색어 무시, 즐겨찾기 상단 정렬 · 원래 순서 유지) */
  function tabList() {
    var list = [];
    for (var i = 0; i < DATA.harbors.length; i++) {
      var h = DATA.harbors[i];
      if (state.sea === 'fav') {
        if (state.favs[h.id]) list.push(h);
        continue;
      }
      if (state.sea !== 'all' && h.sea !== state.sea) continue;
      list.push(h);
    }
    var favs = [], rest = [];
    for (var k = 0; k < list.length; k++) {
      if (state.favs[list[k].id]) favs.push(list[k]);
      else rest.push(list[k]);
    }
    return favs.concat(rest);
  }

  /* 현재 스와이프 덱: 고정 검색 덱(검색 결과를 골랐을 때) → 해역 탭 전체
     검색어를 입력 중이기만 할 때는 덱을 바꾸지 않는다(고르면 그 결과 리스트로 고정) */
  function currentDeck() {
    if (state.deckIds) {
      var out = [];
      for (var i = 0; i < state.deckIds.length; i++) {
        for (var j = 0; j < DATA.harbors.length; j++) {
          if (DATA.harbors[j].id === state.deckIds[i]) { out.push(DATA.harbors[j]); break; }
        }
      }
      return out;
    }
    return tabList();
  }

  function deckLabelText() {
    if (state.deckIds) return state.deckLabel;
    if (state.sea === 'all') return '전체';
    if (state.sea === 'fav') return '⭐ 즐겨찾기';
    return state.sea;
  }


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
  function hourNum(t) { var p = String(t || '').split(':'); return (parseInt(p[0], 10) || 0) + (parseInt(p[1], 10) || 0) / 60; }
  function isNightHour(hour, sunrise, sunset) {
    var r = hourNum(sunrise), s = hourNum(sunset);
    if (!r || !s) return hour < 6 || hour >= 19;
    return hour < r || hour >= s;
  }

  /* ---------- 서울 시간 ---------- */
  function kstNow() {
    var d = new Date(Date.now() + 9 * 3600 * 1000);
    return {
      dateStr: d.getUTCFullYear() + '-' + pad2(d.getUTCMonth() + 1) + '-' + pad2(d.getUTCDate()),
      minutes: d.getUTCHours() * 60 + d.getUTCMinutes(),
      label: pad2(d.getUTCHours()) + ':' + pad2(d.getUTCMinutes())
    };
  }
  function toMin(t) {
    var p = String(t).split(':');
    return (parseInt(p[0], 10) || 0) * 60 + (parseInt(p[1], 10) || 0);
  }

  /* ---------- SVG 코사인 물때 곡선 ---------- */
  var NS = 'http://www.w3.org/2000/svg';
  var curveCtx = null;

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
      var now = kstNow();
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

    curveCtx = { sync: syncNow };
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

  /* ---------- 히어로 카드 ---------- */
  function buildFavBtn(h) {
    var on = !!state.favs[h.id];
    var fav = E('button', 'fav' + (on ? ' is-on' : ''));
    fav.type = 'button';
    fav.textContent = on ? '★' : '☆';
    fav.setAttribute('aria-label', (on ? '즐겨찾기 해제: ' : '즐겨찾기 추가: ') + h.name);
    fav.setAttribute('aria-pressed', on ? 'true' : 'false');
    fav.addEventListener('click', function () { toggleFav(h.id); });
    return fav;
  }

  function buildPendingHero(h) {
    var frag = document.createDocumentFragment();
    var head = E('div', 'hero-head');
    var info = E('div', 'hero-info');

    var badges = E('div', 'badges');
    badges.appendChild(E('span', 'badge badge-sea', h.sea + ' · ' + h.cho));
    info.appendChild(badges);

    var nameRow = E('div', 'name-row');
    nameRow.appendChild(E('h2', 'harbor', h.name));
    nameRow.appendChild(buildFavBtn(h));
    info.appendChild(nameRow);

    info.appendChild(E('div', 'sun-row pending-sub', h.note || '수치 준비중'));
    head.appendChild(info);
    frag.appendChild(head);

    var box = E('div', 'pending');
    box.appendChild(E('div', 'pending-ico', '🌊'));
    box.appendChild(E('p', 'pending-t', h.name + ' 물때는 아직 준비 중이에요'));
    var a = E('a', 'ask-btn', '쿠로에게 ' + h.short + ' 물때 조회 요청');
    a.setAttribute('href', 'prompt:전국 물때 · 날씨 미니앱에 ' + h.name + ' 물때도 추가해 줘');
    box.appendChild(a);
    frag.appendChild(box);
    return frag;
  }

  function buildScoreRow(h) {
    var sc = h.score || {};
    var row = E('div', 'score-row');
    var badge = E('span', 'score-badge sc-' + (sc.level || 'normal'));
    badge.appendChild(E('span', 'score-k', '출조 지수'));
    badge.appendChild(E('span', 'score-v', sc.label || '보통'));
    row.appendChild(badge);
    if (sc.detail) row.appendChild(E('span', 'score-detail', sc.detail));
    return row;
  }

  function buildHoursSection(h) {
    var sec = E('section', 'sub-sec');
    sec.setAttribute('aria-label', '시간대별 해황');
    var title = E('h3', 'sec-title', '시간대별 해황');
    title.appendChild(E('span', 'sec-sub', ' 3시간 간격 · 기온·파고·풍속·풍향'));
    sec.appendChild(title);

    var strip = E('div', 'hours-strip');
    var hrs = h.hours || [];
    var now = kstNow();
    var nowHour = Math.floor(now.minutes / 60);
    var isToday = (now.dateStr === DATA.date);
    for (var i = 0; i < hrs.length; i++) {
      var x = hrs[i];
      var hh = parseInt(x.h, 10) || 0;
      var night = isNightHour(hh, h.sunrise, h.sunset);
      var it = E('div', 'hr-item');
      if (isToday && ((nowHour >= hh && nowHour < hh + 3) || (hh === 21 && nowHour >= 21))) it.className += ' is-now';
      it.appendChild(E('span', 'hr-h', x.h + '시'));
      it.appendChild(E('span', 'hr-ico', emojiCode(x.code, night)));
      it.appendChild(E('span', 'hr-t', (x.t === null || x.t === undefined ? '-' : x.t + '℃')));
      it.appendChild(E('span', 'hr-wave', (x.wave === null || x.wave === undefined ? '파고 -' : '파고 ' + x.wave.toFixed(1) + 'm')));
      it.appendChild(E('span', 'hr-wind', (x.ws === null || x.ws === undefined ? '풍속 -' : '풍속 ' + Math.round(x.ws) + 'm/s')));
      it.appendChild(E('span', 'hr-dir', x.wd || ''));
      strip.appendChild(it);
    }
    sec.appendChild(strip);
    return sec;
  }

  function buildWeekSection(h) {
    var sec = E('section', 'sub-sec');
    sec.setAttribute('aria-label', '주간 7일');
    var title = E('h3', 'sec-title', '주간 7일');
    title.appendChild(E('span', 'sec-sub', ' 날씨 · 기온 · 파고 · 수온 · 물때'));
    sec.appendChild(title);

    var strip = E('div', 'week-strip');
    var days = h.days || [];
    for (var i = 0; i < days.length; i++) {
      var d = days[i];
      var it = E('div', 'dy-item' + (i === 0 ? ' is-day1' : ''));
      var top = E('span', 'dy-date');
      top.appendChild(E('span', 'dy-d', d.label));
      top.appendChild(E('span', 'dy-wd', d.wd + (i === 0 ? ' · 출조일' : '')));
      it.appendChild(top);
      it.appendChild(E('span', 'dy-ico', emojiCode(d.code, false)));
      it.appendChild(E('span', 'dy-t', d.tmin + '° / ' + d.tmax + '°'));
      it.appendChild(E('span', 'dy-wave', '파고 ' + (d.wave === null || d.wave === undefined ? '-' : d.wave.toFixed(1) + 'm')));
      it.appendChild(E('span', 'dy-wt', '수온 ' + (d.water === null || d.water === undefined ? '-' : d.water.toFixed(1) + '℃')));
      var m = (d.mul !== null && d.mul !== undefined && d.mul !== '') ? String(d.mul) : '-';
      it.appendChild(E('span', 'dy-mul', m));
      strip.appendChild(it);
    }
    sec.appendChild(strip);
    return sec;
  }

  /* ---------- 스와이프 덱 내비게이션 바 (‹ · 전체 · 1 / 160 · ›) ---------- */
  function deckPos() {
    var deck = currentDeck();
    var idx = -1;
    for (var i = 0; i < deck.length; i++) {
      if (deck[i].id === state.currentId) { idx = i; break; }
    }
    return { deck: deck, idx: idx, len: deck.length };
  }

  function buildDeckNav() {
    var pos = deckPos();
    var nav = E('div', 'deck-nav');
    nav.setAttribute('role', 'group');
    nav.setAttribute('aria-label', '항구 넘기기');

    var prev = E('button', 'deck-btn deck-prev', '‹');
    prev.type = 'button';
    prev.setAttribute('aria-label', '이전 항구');
    var next = E('button', 'deck-btn deck-next', '›');
    next.type = 'button';
    next.setAttribute('aria-label', '다음 항구');
    if (pos.len < 1 || (pos.len === 1 && pos.idx >= 0)) { prev.disabled = true; next.disabled = true; }
    prev.addEventListener('click', function (ev) { ev.stopPropagation(); stepDeck(-1); });
    next.addEventListener('click', function (ev) { ev.stopPropagation(); stepDeck(1); });

    var info = E('div', 'deck-info');
    info.appendChild(E('span', 'deck-label', deckLabelText()));
    info.appendChild(E('span', 'deck-dot', '·'));
    var cur = pos.idx >= 0 ? String(pos.idx + 1) : '–';
    info.appendChild(E('span', 'deck-count', cur + ' / ' + pos.len));

    nav.appendChild(prev);
    nav.appendChild(info);
    nav.appendChild(next);
    return nav;
  }

  /* 다음/이전 항구로 이동 (양끝 순환 wrap) */
  function stepDeck(dir) {
    var pos = deckPos();
    if (pos.len < 1) return false;
    var ni;
    if (pos.idx < 0) ni = (dir > 0) ? 0 : pos.len - 1;
    else ni = (pos.idx + dir + pos.len) % pos.len;
    if (ni === pos.idx) return false;
    state.currentId = pos.deck[ni].id;
    ssSet('tide_last', state.currentId);
    state.animate = (dir > 0) ? 'next' : 'prev';
    renderHero();
    renderCards(getHarbor(state.currentId));
    return true;
  }

  function renderHero() {
    var hero = $('hero');
    var h = getHarbor(state.currentId);
    if (!hero) return;
    hero.textContent = '';
    curveCtx = null;
    hero.appendChild(buildDeckNav());

    if (!h.verified) {
      hero.appendChild(buildPendingHero(h));
    } else {
      /* 헤더: 배지 + 항구명 + 일출·일몰·날씨 + 물때 박스 */
      var head = E('div', 'hero-head');
      var info = E('div', 'hero-info');

      var badges = E('div', 'badges');
      badges.appendChild(E('span', 'badge badge-sea', h.sea + ' · ' + h.cho));
      badges.appendChild(E('span', 'badge badge-ref', h.ref));
      info.appendChild(badges);

      var nameRow = E('div', 'name-row');
      nameRow.appendChild(E('h2', 'harbor', h.name));
      nameRow.appendChild(buildFavBtn(h));
      info.appendChild(nameRow);

      head.appendChild(info);

      var tideBox = E('div', 'tide-box');
      tideBox.appendChild(E('div', 'tide-mul', mulText(h.mul)));
      tideBox.appendChild(E('div', 'tide-cha', '조차 ' + h.cha + 'cm'));
      head.appendChild(tideBox);
      hero.appendChild(head);

      var sun = E('div', 'sun-row',
        '☀️ ' + h.sunrise + ' · 🌙 ' + h.sunset + ' · ' + weatherEmoji(h.weather) + ' ' + h.weather);
      hero.appendChild(sun);

      /* 출조 지수 배지 + 기준 한 줄 */
      hero.appendChild(buildScoreRow(h));
      if (DATA.scoreRule) hero.appendChild(E('div', 'score-rule', '기준: ' + DATA.scoreRule));

      /* 물때 곡선 + 극값 칩 */
      var curveWrap = E('div', 'curve-wrap');
      curveWrap.appendChild(buildCurveSvg(h));

      var chips = E('div', 'chips' + (h.extremes.length === 3 ? ' c3' : ''));
      for (var i = 0; i < h.extremes.length; i++) {
        var x = h.extremes[i];
        var chip = E('div', 'chip ' + x.type);
        chip.appendChild(E('span', 'chip-k', x.type === 'low' ? '간조' : '만조'));
        chip.appendChild(E('span', 'chip-t', x.t));
        chip.appendChild(E('span', 'chip-cm', x.cm + 'cm'));
        chips.appendChild(chip);
      }
      curveWrap.appendChild(chips);
      hero.appendChild(curveWrap);

      /* 해황 4칸 타일 */
      var tiles = E('div', 'tiles');
      var tileData = [['수온', h.water], ['파고', h.wave], ['바람', h.wind], ['기온', h.temp]];
      for (var t = 0; t < tileData.length; t++) {
        var tile = E('div', 'tile t' + t);
        tile.appendChild(E('span', 'tile-k', tileData[t][0]));
        tile.appendChild(E('span', 'tile-v', tileData[t][1]));
        tiles.appendChild(tile);
      }
      hero.appendChild(tiles);

      /* 겨울 대상어 도트 물고기 pill 3개 */
      var fishRow = E('div', 'fish-row');
      for (var f = 0; f < h.fish.length; f++) {
        var pill = E('div', 'fish-pill');
        pill.appendChild(fishIcon(h.fish[f].icon, false));
        pill.appendChild(E('span', 'fish-txt', h.fish[f].label));
        fishRow.appendChild(pill);
      }
      hero.appendChild(fishRow);

      /* 한줄 요약 - 내용 */
      var sum = E('div', 'summary');
      sum.appendChild(E('span', 'sum-k', '한줄 요약'));
      sum.appendChild(document.createTextNode(' - ' + h.summary));
      hero.appendChild(sum);

      /* 시간대별 해황 · 주간 7일 */
      hero.appendChild(buildHoursSection(h));
      hero.appendChild(buildWeekSection(h));
    }

    if (state.animate) {
      hero.classList.remove('swap', 'swap-next', 'swap-prev', 'is-dragging', 'is-settling');
      hero.style.removeProperty('--drag-x');
      void hero.offsetWidth;
      if (state.animate === 'next') hero.classList.add('swap-next');
      else if (state.animate === 'prev') hero.classList.add('swap-prev');
      else hero.classList.add('swap');
      if (state.animate === 'next' || state.animate === 'prev') {
        var cnt = hero.querySelector('.deck-count');
        if (cnt) {
          cnt.classList.remove('is-flash');
          void cnt.offsetWidth;
          cnt.classList.add('is-flash');
        }
      }
      state.animate = false;
    }
  }

  /* ---------- 주의사항 · 추천 카드 ---------- */
  function renderCards(h) {
    var warnTitle = $('warnTitle');
    var recTitle = $('recTitle');
    var warnList = $('warnList');
    var recList = $('recList');
    if (!warnList || !recList) return;

    warnTitle.textContent = '오늘 주의사항';
    recTitle.textContent = '오늘 낚시 추천';
    if (!h.verified) {
      warnTitle.appendChild(E('span', 'sub', '(일반 안내)'));
      recTitle.appendChild(E('span', 'sub', '(일반 안내)'));
    }

    warnList.textContent = '';
    var warn = h.warn || [];
    for (var i = 0; i < warn.length; i++) warnList.appendChild(E('li', '', warn[i]));

    recList.textContent = '';
    var rec = h.rec || [];
    for (var j = 0; j < rec.length; j++) recList.appendChild(E('li', '', rec[j]));
  }

  /* ---------- 하단 안내 한 줄 · 빈 상태 안내 (구 '다른 항구' 스트립 대체) ---------- */
  var HINT_DEFAULT = '카드를 좌우로 넘기거나 검색해서 다른 항구를 보세요';

  function renderOthers() {
    var hint = $('hintLine');
    var searching = !!normQ(state.query);
    var list = searching ? matchList(normQ(state.query)) : currentDeck();
    var noRes = $('noResult');
    var noTxt = $('noResultTxt');
    var noAsk = $('noResultAsk');
    var emptyFav = (!searching && state.sea === 'fav' && list.length === 0);
    var noHit = (searching && list.length === 0);
    if (hint) {
      hint.hidden = emptyFav || noHit;
      hint.textContent = (searching && list.length)
        ? ('검색 결과 ' + list.length + '곳 — 목록에서 고르면 그 결과만 카드로 넘겨볼 수 있어요')
        : HINT_DEFAULT;
    }
    if (noRes) noRes.hidden = !(emptyFav || noHit);
    if (emptyFav) {
      if (noTxt) noTxt.textContent = '아직 즐겨찾기한 항구가 없어요. 항구 이름 옆 ☆를 눌러 추가해 보세요.';
      if (noAsk) noAsk.hidden = true;
    } else if (noHit) {
      if (noTxt) noTxt.textContent = '검색 결과가 없어요.';
      if (noAsk) noAsk.hidden = false;
    }
  }

  /* ---------- 검색 드롭다운 ---------- */
  function closeDrop() {
    var drop = $('searchDrop');
    if (drop) { drop.hidden = true; drop.textContent = ''; }
    state.dropIds = [];
    var inp = $('searchInput');
    if (inp) inp.setAttribute('aria-expanded', 'false');
  }

  function renderSearchDrop() {
    var drop = $('searchDrop');
    if (!drop) return;
    var q = state.query.replace(/\s+/g, '');
    drop.textContent = '';
    state.dropIds = [];
    if (!q) { drop.hidden = true; return; }

    var list = matchList(state.query.toLowerCase().replace(/\s+/g, ''));
    if (!list.length) { drop.hidden = true; return; }
    var total = list.length;
    var shown = list.slice(0, DROP_LIMIT);

    for (var i = 0; i < shown.length; i++) {
      var h = shown[i];
      var it = E('button', 'sd-item' + (h.id === state.currentId ? ' is-cur' : ''));
      it.type = 'button';
      it.setAttribute('role', 'option');
      it.setAttribute('data-id', h.id);
      it.appendChild(E('span', 'sd-sea', h.sea));
      var main = E('span', 'sd-main');
      main.appendChild(E('span', 'sd-name', (state.favs[h.id] ? '★ ' : '') + h.name));
      var sub = h.region + ' · ' + mulText(h.mul) + ' · 조차 ' + h.cha + 'cm';
      if (h.score && h.score.label) sub += ' · ' + h.score.label;
      main.appendChild(E('span', 'sd-sub', sub));
      it.appendChild(main);
      it.appendChild(E('span', 'sd-go', '›'));
      (function (id) {
        it.addEventListener('click', function (ev) {
          ev.preventDefault();
          ev.stopPropagation();
          pickSearchResult(id);
        });
      })(h.id);
      drop.appendChild(it);
      state.dropIds.push(h.id);
    }
    if (total > DROP_LIMIT) {
      drop.appendChild(E('div', 'sd-more', '총 ' + total + '건 중 상위 ' + DROP_LIMIT + '건 표시 — 검색어를 더 입력해 좁혀보세요'));
    }
    drop.hidden = false;
    var inp = $('searchInput');
    if (inp) inp.setAttribute('aria-expanded', 'true');
  }

  function pickSearchResult(id) {
    /* 고르기 직전의 검색 결과 리스트를 그대로 고정 덱으로 저장한다 (예: 거제 → 13곳) */
    var label = String(state.query || '').trim();
    var ids = [];
    if (normQ(state.query)) {
      var m = matchList(normQ(state.query));
      for (var i = 0; i < m.length; i++) ids.push(m[i].id);
    }
    var inp = $('searchInput');
    if (inp) { inp.value = ''; inp.blur(); }
    state.query = '';
    var clearBtn = $('searchClear');
    if (clearBtn) clearBtn.hidden = true;
    closeDrop();
    if (ids.length) {
      state.deckIds = ids;
      state.deckLabel = label;
    }
    selectHarbor(id, true);
  }

  function onSearchInput() {
    var inp = $('searchInput');
    var val = inp ? inp.value : '';
    state.query = val;
    var clearBtn = $('searchClear');
    if (clearBtn) clearBtn.hidden = !val;

    var norm = normQ(val);
    var list = norm ? matchList(norm) : currentDeck();
    if (!norm) {
      /* 입력을 모두 지웠으면 고정 검색 덱도 풀고 해역 탭 덱으로 되돌린다 */
      state.deckIds = null;
      state.deckLabel = '';
      state.animate = false;
      renderHero();
      renderCards(getHarbor(state.currentId));
    } else if (list.length === 1 && list[0].id !== state.currentId) {
      /* 검색 결과가 딱 한 곳이면 바로 그 항구를 보여줌 */
      state.currentId = list[0].id;
      ssSet('tide_last', state.currentId);
      state.animate = true;
      renderHero();
      renderCards(list[0]);
    }
    renderSearchDrop();
    renderOthers();
  }

  function onSearchKey(ev) {
    var k = ev.key;
    if (k === 'Enter') {
      if (state.dropIds.length) {
        ev.preventDefault();
        pickSearchResult(state.dropIds[0]);
      }
    } else if (k === 'Escape') {
      closeDrop();
    }
  }

  /* 검색 입력·드롭다운·고정 검색 덱을 모드 초기화 (해역 탭 덱으로 복귀) */
  function clearSearchState() {
    var inp = $('searchInput');
    if (inp) inp.value = '';
    state.query = '';
    var clearBtn = $('searchClear');
    if (clearBtn) clearBtn.hidden = true;
    state.deckIds = null;
    state.deckLabel = '';
    closeDrop();
  }

  function clearSearch() {
    clearSearchState();
    var list = currentDeck();
    var inDeck = false;
    for (var i = 0; i < list.length; i++) if (list[i].id === state.currentId) { inDeck = true; break; }
    if (!inDeck && list.length) {
      state.currentId = list[0].id;
      ssSet('tide_last', state.currentId);
      state.animate = true;
      renderCards(getHarbor(state.currentId));
    }
    renderHero();
    renderOthers();
    var inp = $('searchInput');
    if (inp) { try { inp.focus(); } catch (e) {} }
  }

  /* ---------- 항구 선택 · 해역 탭 ---------- */
  function selectHarbor(id, doScroll) {
    if (state.currentId === id && !doScroll) {
      renderOthers();
      return;
    }
    state.currentId = id;
    ssSet('tide_last', id);
    state.animate = true;
    renderHero();
    renderCards(getHarbor(id));
    renderOthers();
    if (doScroll) {
      try { window.scrollTo({ top: 0, behavior: 'smooth' }); }
      catch (e) { window.scrollTo(0, 0); }
    }
  }

  function renderTabs() {
    var tabs = $('seaTabs');
    if (!tabs) return;
    var btns = tabs.getElementsByClassName('tab');
    var n = favCount();
    for (var i = 0; i < btns.length; i++) {
      var sea = btns[i].getAttribute('data-sea');
      var on = sea === state.sea;
      btns[i].classList.toggle('is-on', on);
      btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
      if (sea === 'fav') {
        btns[i].textContent = '⭐ 즐겨찾기' + (n ? ' ' + n : '');
        btns[i].setAttribute('aria-label', '즐겨찾기한 항구 보기 (' + n + '곳)');
      }
    }
  }

  function setSea(sea) {
    /* 해역 탭을 누르면 검색 입력·고정 검색 덱을 빠져나와 이 탭 전체가 덱이 된다 */
    clearSearchState();
    state.sea = sea;
    ssSet('tide_sea', sea);
    var list = tabList();
    var cur = getHarbor(state.currentId);
    var moved = false;
    if (sea === 'fav') {
      if (!state.favs[cur.id] && list.length) {
        state.currentId = list[0].id;
        ssSet('tide_last', state.currentId);
        moved = true;
        state.animate = true;
      }
    } else if (sea !== 'all' && cur.sea !== sea && list.length) {
      state.currentId = list[0].id;
      ssSet('tide_last', state.currentId);
      moved = true;
      state.animate = true;
    }
    renderTabs();
    renderHero();
    renderCards(getHarbor(state.currentId));
    renderOthers();
    if (moved) {
      try { window.scrollTo({ top: 0, behavior: 'smooth' }); }
      catch (e) { window.scrollTo(0, 0); }
    }
  }

  /* ---------- 히어로 카드 좌우 스와이프 (터치 + PC 마우스 드래그) ----------
     · 시간대별 해황(.hours-strip) · 주간 7일(.week-strip) 가로 스크롤과 덱 버튼/즐겨찾기/링크는 제외
     · 수평 이동 >= 45px & 수평 > 수직 × 1.3 이면 다음/이전 항구로 전환 (양끝 순환) */
  var swipe = null;

  function swipeBlocked(target) {
    if (!target || !target.closest) return false;
    return !!target.closest('.hours-strip, .week-strip, .deck-nav, .fav, a');
  }

  function swipeStart(x, y, id) {
    swipe = { x: x, y: y, id: id, axis: '', dx: 0 };
  }

  function swipeMove(x, y, ev) {
    if (!swipe) return;
    var dx = x - swipe.x, dy = y - swipe.y;
    if (!swipe.axis) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      swipe.axis = (Math.abs(dx) >= Math.abs(dy) * SWIPE_RATIO) ? 'x' : 'y';
      if (swipe.axis === 'x' && ev && ev.cancelable) ev.preventDefault();
    }
    if (swipe.axis !== 'x') return;
    swipe.dx = dx;
    var hero = $('hero');
    if (hero) {
      hero.classList.remove('is-settling', 'swap', 'swap-next', 'swap-prev');
      var off = Math.max(-72, Math.min(72, dx * 0.55));
      hero.style.setProperty('--drag-x', off.toFixed(1) + 'px');
      hero.classList.add('is-dragging');
    }
  }

  function swipeEnd(x, y) {
    if (!swipe) return;
    var dx = x - swipe.x, dy = y - swipe.y;
    var axis = swipe.axis;
    swipe = null;
    var hero = $('hero');
    var willSwitch = (axis === 'x' && Math.abs(dx) >= SWIPE_MIN && Math.abs(dx) > Math.abs(dy) * SWIPE_RATIO);
    if (willSwitch) {
      if (hero) {
        hero.classList.remove('is-dragging', 'is-settling');
        hero.style.removeProperty('--drag-x');
      }
      stepDeck(dx < 0 ? 1 : -1);
      return;
    }
    if (hero && hero.classList.contains('is-dragging')) {
      hero.classList.remove('is-dragging');
      hero.classList.add('is-settling');
      hero.style.removeProperty('--drag-x');
      window.setTimeout(function () {
        if (hero) hero.classList.remove('is-settling');
      }, 240);
    }
  }

  function swipeCancel() {
    swipe = null;
    var hero = $('hero');
    if (hero) {
      hero.classList.remove('is-dragging');
      hero.style.removeProperty('--drag-x');
    }
  }

  function bindSwipe() {
    var hero = $('hero');
    if (!hero) return;
    hero.addEventListener('touchstart', function (ev) {
      if (ev.touches.length !== 1 || swipeBlocked(ev.target)) { swipe = null; return; }
      var t = ev.touches[0];
      swipeStart(t.clientX, t.clientY, 't');
    }, { passive: true });
    hero.addEventListener('touchmove', function (ev) {
      if (!swipe || swipe.id !== 't' || ev.touches.length !== 1) return;
      var t = ev.touches[0];
      swipeMove(t.clientX, t.clientY, ev);
    }, { passive: false });
    hero.addEventListener('touchend', function (ev) {
      if (!swipe || swipe.id !== 't') return;
      var t = ev.changedTouches && ev.changedTouches[0];
      if (!t) { swipeCancel(); return; }
      swipeEnd(t.clientX, t.clientY);
    });
    hero.addEventListener('touchcancel', function () { if (swipe && swipe.id === 't') swipeCancel(); });

    /* PC: 마우스로 좌우로 끌어서 넘기기 */
    hero.addEventListener('mousedown', function (ev) {
      if (ev.button !== 0 || swipeBlocked(ev.target)) return;
      swipeStart(ev.clientX, ev.clientY, 'm');
    });
    document.addEventListener('mousemove', function (ev) {
      if (!swipe || swipe.id !== 'm') return;
      swipeMove(ev.clientX, ev.clientY, ev);
    });
    document.addEventListener('mouseup', function (ev) {
      if (!swipe || swipe.id !== 'm') return;
      swipeEnd(ev.clientX, ev.clientY);
    });
  }

  /* ---------- 현재 시각 마커 갱신 (60초마다, setTimeout 재귀) ---------- */
  function tick() {
    if (curveCtx && curveCtx.sync) {
      try { curveCtx.sync(); } catch (e) {}
    }
    window.setTimeout(tick, 60000);
  }

  /* ---------- 시작 ---------- */
  function init() {
    /* 날짜 배지 */
    var dTxt = $('dateTxt');
    var lTxt = $('lunarTxt');
    if (dTxt) dTxt.textContent = DATA.dateLabel;
    if (lTxt) lTxt.textContent = DATA.lunar;

    /* 하단 출처 */
    var foot = $('footNote');
    if (foot) {
      foot.textContent = (DATA.sourceLabel || '국립해양조사원 · 기상청 기준') + ' · ' + (DATA.updatedLabel || '');
    }

    /* 테마 */
    state.theme = normTheme(lsGet('tide_theme'));
    applyTheme();
    var themeBtn = $('themeBtn');
    if (themeBtn) themeBtn.addEventListener('click', onThemeClick);
    if (mq) {
      if (mq.addEventListener) mq.addEventListener('change', onSystemThemeChange);
      else if (mq.addListener) mq.addListener(onSystemThemeChange);
    }

    /* 즐겨찾기 · 마지막 선택 · 해역 */
    loadFavs();
    var last = ssGet('tide_last');
    if (last) {
      for (var i = 0; i < DATA.harbors.length; i++) {
        if (DATA.harbors[i].id === last) { state.currentId = last; break; }
      }
    }
    var sea = ssGet('tide_sea');
    if (sea === 'all' || sea === '동해' || sea === '서해' || sea === '남해' || sea === '제주' || sea === 'fav') state.sea = sea;
    /* 저장된 마지막 항구가 현재 덱 밖이면 덱 첫 항구로 맞춤 */
    var initDeck = currentDeck();
    var inDeck = false;
    for (var d = 0; d < initDeck.length; d++) if (initDeck[d].id === state.currentId) { inDeck = true; break; }
    if (!inDeck && initDeck.length) state.currentId = initDeck[0].id;

    /* 스와이프 덱 */
    bindSwipe();

    /* 해역 탭 */
    var tabs = $('seaTabs');
    if (tabs) {
      tabs.addEventListener('click', function (ev) {
        var t = ev.target;
        while (t && t !== tabs && !t.classList.contains('tab')) t = t.parentNode;
        if (!t || t === tabs) return;
        setSea(t.getAttribute('data-sea'));
      });
    }
    renderTabs();

    /* 검색 */
    var inp = $('searchInput');
    if (inp) {
      inp.addEventListener('input', onSearchInput);
      inp.addEventListener('keydown', onSearchKey);
      inp.addEventListener('focus', function () { if (state.query.replace(/\s+/g, '')) renderSearchDrop(); });
    }
    var clearBtn = $('searchClear');
    if (clearBtn) clearBtn.addEventListener('click', clearSearch);

    /* 바깥 터치 시 드롭다운 닫기 */
    document.addEventListener('click', function (ev) {
      var wrap = $('searchWrap');
      if (wrap && !wrap.contains(ev.target)) closeDrop();
    });

    /* 첫 렌더 */
    renderHero();
    renderCards(getHarbor(state.currentId));
    renderOthers();

    window.setTimeout(tick, 60000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
