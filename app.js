/* 전국 물때 · 날씨 — app.js
 * 검색(한글·해역·초성) · 해역 필터 · 즐겨찾기 ★ · 테마(자동/다크/파스텔)
 * SVG 코사인 물때 곡선 · 날씨 이모지 · localStorage/sessionStorage 저장
 */
(function () {
  'use strict';

  var DATA = window.TIDE_DATA;
  if (!DATA || !DATA.harbors) return;

  var ATLAS = DATA.atlas || {};
  var ATLAS_W = 448, ATLAS_H = 164;
  var SPRITE_S = 0.52;                  /* 아틀라스 → 도트 물고기 표시 배율 (세로 18~20px) */

  var $ = function (id) { return document.getElementById(id); };

  var state = {
    theme: 'auto',
    sea: 'all',
    query: '',
    currentId: DATA.harbors[0].id,
    favs: {},
    animate: false
  };

  /* ---------- 저장소 ---------- */
  function lsGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }
  function lsDel(k) { try { window.localStorage.removeItem(k); } catch (e) {} }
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

  /* ---------- 즐겨찾기 ---------- */
  function loadFavs() {
    for (var i = 0; i < DATA.harbors.length; i++) {
      var id = DATA.harbors[i].id;
      state.favs[id] = (lsGet('tide_fav_' + id) === '1');
    }
  }
  function toggleFav(id) {
    var next = !state.favs[id];
    state.favs[id] = next;
    if (next) lsSet('tide_fav_' + id, '1');
    else lsDel('tide_fav_' + id);
    renderHero();
    renderOthers();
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
    /* 끝의 '항'은 떼고 비교: '포항' 검색이 목포항·후포항에 걸리지 않게 */
    var plainName = h.name.replace(/\s*항$/, '');
    var hay = (plainName + ' ' + h.short + ' ' + (h.region || '') + ' ' + h.sea).toLowerCase().replace(/\s+/g, '');
    if (hay.indexOf(q) >= 0) return true;
    if (isChosungQuery(q)) {
      var parts = (h.name + ' ' + (h.region || '') + ' ' + h.sea).split(/\s+/);
      for (var i = 0; i < parts.length; i++) {
        if (chosungOf(parts[i]).indexOf(q) >= 0) return true;
      }
      if (chosungOf(h.name.replace(/\s+/g, '')).indexOf(q) >= 0) return true;
    }
    return false;
  }
  function filteredHarbors() {
    var q = state.query.toLowerCase().replace(/\s+/g, '');
    var list = [];
    for (var i = 0; i < DATA.harbors.length; i++) {
      var h = DATA.harbors[i];
      /* 검색 중에는 해역 탭과 상관없이 전국 19곳에서 찾는다 */
      if (!q && state.sea !== 'all' && h.sea !== state.sea) continue;
      if (q && !matchHarbor(h, q)) continue;
      list.push(h);
    }
    /* 즐겨찾기 상단 정렬 (원래 순서 유지) */
    var favs = [], rest = [];
    for (var k = 0; k < list.length; k++) {
      if (state.favs[list[k].id]) favs.push(list[k]);
      else rest.push(list[k]);
    }
    return favs.concat(rest);
  }

  /* ---------- 날씨 자동 이모지 ---------- */
  function weatherEmoji(w) {
    var s = String(w || '');
    if (s.indexOf('눈') >= 0) return '🌨️';
    if (s.indexOf('소나기') >= 0) return '🌧️';
    if (s.indexOf('비') >= 0) return '🌧️';
    if (s.indexOf('강풍') >= 0 || s.indexOf('풍랑') >= 0) return '🌬️';
    if (s.indexOf('구름') >= 0) return '⛅';
    if (s.indexOf('흐림') >= 0 || s.indexOf('흐리') >= 0) return '☁️';
    if (s.indexOf('맑') >= 0) return '☀️';
    return '🌤️';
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
    fav.textContent = '★';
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
    badges.appendChild(E('span', 'badge badge-ref', '연동 준비중'));
    info.appendChild(badges);

    var nameRow = E('div', 'name-row');
    nameRow.appendChild(E('h2', 'harbor', h.name));
    nameRow.appendChild(buildFavBtn(h));
    info.appendChild(nameRow);

    info.appendChild(E('div', 'sun-row pending-sub', h.note || '12/30 수치 연동 준비중'));
    head.appendChild(info);
    frag.appendChild(head);

    var box = E('div', 'pending');
    box.appendChild(E('div', 'pending-ico', '🌊'));
    box.appendChild(E('p', 'pending-t', h.name + ' 물때는 아직 연동 전이에요'));
    box.appendChild(E('p', 'pending-s', '가까운 국립해양조사원 관측소 기준으로 12/30 물때·날씨를 조회해 채워 드릴 수 있어요.'));
    var a = E('a', 'ask-btn', '쿠로에게 ' + h.short + ' 물때 조회 요청');
    a.setAttribute('href', 'prompt:전국 물때 · 날씨 미니앱에 ' + h.name + ' 물때도 추가해 줘');
    box.appendChild(a);
    frag.appendChild(box);
    return frag;
  }

  function renderHero() {
    var hero = $('hero');
    var h = getHarbor(state.currentId);
    if (!hero) return;
    hero.textContent = '';
    curveCtx = null;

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
      tideBox.appendChild(E('div', 'tide-mul', h.mul + '물'));
      tideBox.appendChild(E('div', 'tide-cha', '조차 ' + h.cha + 'cm'));
      head.appendChild(tideBox);
      hero.appendChild(head);

      var sun = E('div', 'sun-row',
        '☀️ ' + h.sunrise + ' · 🌙 ' + h.sunset + ' · ' + weatherEmoji(h.weather) + ' ' + h.weather);
      hero.appendChild(sun);

      /* 물때 곡선 + 4칸 극값 칩 */
      var curveWrap = E('div', 'curve-wrap');
      curveWrap.appendChild(buildCurveSvg(h));

      var chips = E('div', 'chips');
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
    }

    if (state.animate) {
      hero.classList.remove('swap');
      void hero.offsetWidth;
      hero.classList.add('swap');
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
      var ws = E('span', 'sub', '(일반 안내)');
      var rs = E('span', 'sub', '(일반 안내)');
      warnTitle.appendChild(ws);
      recTitle.appendChild(rs);
    }

    warnList.textContent = '';
    var warn = h.warn || [];
    for (var i = 0; i < warn.length; i++) warnList.appendChild(E('li', '', warn[i]));

    recList.textContent = '';
    var rec = h.rec || [];
    for (var j = 0; j < rec.length; j++) recList.appendChild(E('li', '', rec[j]));
  }

  /* ---------- 다른 항구 카드 리스트 (가운데 정렬) ---------- */
  function renderOthers() {
    var wrap = $('otherList');
    if (!wrap) return;
    var list = filteredHarbors();
    wrap.textContent = '';
    var searching = !!state.query.replace(/\s+/g, '');
    wrap.classList.toggle('is-searching', searching);

    for (var i = 0; i < list.length; i++) {
      var h = list[i];
      var b = E('button', 'o-card' + (h.id === state.currentId ? ' is-cur' : ''));
      b.type = 'button';
      b.setAttribute('data-id', h.id);
      b.setAttribute('aria-label', h.name + (h.verified ? ' ' + h.mul + '물 조차 ' + h.cha + 'cm' : ' 연동 준비중'));

      var top = E('div', 'o-top');
      top.appendChild(E('span', 'o-sea', h.sea));
      top.appendChild(E('span', 'o-sep', '·'));
      top.appendChild(E('span', 'o-mul' + (h.verified ? '' : ' pending-mul'), h.verified ? h.mul + '물' : '연동전'));
      b.appendChild(top);

      var bot = E('div', 'o-bot');
      if (h.verified && h.fish && h.fish.length) bot.appendChild(fishIcon(h.fish[0].icon, true));
      else bot.appendChild(E('span', 'o-wave', '🌊'));
      bot.appendChild(E('span', 'o-name', (state.favs[h.id] ? '★ ' : '') + h.short));
      b.appendChild(bot);

      var meta = E('div', 'o-meta', h.verified ? ('조차 ' + h.cha + 'cm · ' + h.water) : '연동 준비중');
      b.appendChild(meta);

      (function (id) {
        b.addEventListener('click', function () { selectHarbor(id, true); });
      })(h.id);
      wrap.appendChild(b);
    }

    var noRes = $('noResult');
    if (noRes) noRes.hidden = !(searching && list.length === 0);
  }

  /* ---------- 항구 선택 · 해역 탭 · 검색 ---------- */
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

  function setSea(sea) {
    state.sea = sea;
    ssSet('tide_sea', sea);
    var tabs = $('seaTabs');
    if (tabs) {
      var btns = tabs.getElementsByClassName('tab');
      for (var i = 0; i < btns.length; i++) {
        var on = btns[i].getAttribute('data-sea') === sea;
        btns[i].classList.toggle('is-on', on);
        btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
      }
    }
    var list = filteredHarbors();
    var cur = getHarbor(state.currentId);
    var needHero = false;
    if (sea !== 'all' && cur.sea !== sea && list.length) {
      state.currentId = list[0].id;
      ssSet('tide_last', state.currentId);
      needHero = true;
      state.animate = true;
    }
    renderHero();
    renderCards(getHarbor(state.currentId));
    renderOthers();
    if (needHero) {
      try { window.scrollTo({ top: 0, behavior: 'smooth' }); }
      catch (e) { window.scrollTo(0, 0); }
    }
  }

  function onSearchInput() {
    var inp = $('searchInput');
    var val = inp ? inp.value : '';
    state.query = val;
    var clearBtn = $('searchClear');
    if (clearBtn) clearBtn.hidden = !val;

    var list = filteredHarbors();
    /* 검색 결과가 딱 한 곳이면 바로 그 항구를 보여줌 */
    if (val.replace(/\s+/g, '') && list.length === 1 && list[0].id !== state.currentId) {
      state.currentId = list[0].id;
      ssSet('tide_last', state.currentId);
      state.animate = true;
      renderHero();
      renderCards(list[0]);
    }
    renderOthers();
  }

  function clearSearch() {
    var inp = $('searchInput');
    if (inp) inp.value = '';
    state.query = '';
    var clearBtn = $('searchClear');
    if (clearBtn) clearBtn.hidden = true;
    renderOthers();
    if (inp) { try { inp.focus(); } catch (e) {} }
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
    if (sea === 'all' || sea === '동해' || sea === '서해' || sea === '남해') state.sea = sea;

    /* 해역 탭 */
    var tabs = $('seaTabs');
    if (tabs) {
      tabs.addEventListener('click', function (ev) {
        var t = ev.target;
        while (t && t !== tabs && !t.classList.contains('tab')) t = t.parentNode;
        if (!t || t === tabs) return;
        setSea(t.getAttribute('data-sea'));
      });
      var btns = tabs.getElementsByClassName('tab');
      for (var b = 0; b < btns.length; b++) {
        var on = btns[b].getAttribute('data-sea') === state.sea;
        btns[b].classList.toggle('is-on', on);
        btns[b].setAttribute('aria-pressed', on ? 'true' : 'false');
      }
    }

    /* 검색 */
    var inp = $('searchInput');
    if (inp) inp.addEventListener('input', onSearchInput);
    var clearBtn = $('searchClear');
    if (clearBtn) clearBtn.addEventListener('click', clearSearch);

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
