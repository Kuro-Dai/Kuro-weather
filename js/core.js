/* 전국 물때 · 날씨 — js/core.js
 * 네임스페이스(window.TideApp) · 상수 · 상태 · 저장소 접근 · 공통 유틸 · 테마 · 즐겨찾기
 * 검색 드롭다운(실시간) · 해역 탭(전체/동해/서해/남해/제주/⭐) · 출조 지수 · 시간대별 해황(3시간) · 주간 7일
 * SVG 코사인 물때 곡선 · 테마(자동/다크/파스텔) · 스와이프 덱(좌우 스와이프·‹ ›, 양끝 순환)
 */
(function () {
  'use strict';

  var app = window.TideApp = window.TideApp || {};
  var DATA = window.TIDE_DATA;
  if (!DATA || !DATA.harbors) return;

  app.DATA = DATA;
  app.ATLAS = DATA.atlas || {};
  app.ATLAS_W = 448;
  app.ATLAS_H = 164;
  app.SPRITE_S = 0.52;                  /* 아틀라스 → 도트 물고기 표시 배율 (세로 18~20px) */
  app.FAV_KEY = 'tide_favs';            /* 즐겨찾기: JSON 배열 하나만 저장, 탭할 때만 write */
  app.DROP_LIMIT = 20;                  /* 검색 드롭다운 최대 표시 건수 (전국 160곳에서도 매끄럽게) */
  app.SWIPE_MIN = 45;                   /* 스와이프 인정 최소 수평 이동(px) */
  app.SWIPE_RATIO = 1.3;                /* 수평 > 수직 × 1.3 일 때만 덱 넘김 */
  app.curveCtx = null;                  /* 현재 히어로 물때 곡선의 현재시각 마커 갱신 핸들 */

  var state = app.state = {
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

  function $(id) { return document.getElementById(id); }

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

  /* ---------- 시간 ---------- */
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
  function hourNum(t) { var p = String(t || '').split(':'); return (parseInt(p[0], 10) || 0) + (parseInt(p[1], 10) || 0) / 60; }
  function isNightHour(hour, sunrise, sunset) {
    var r = hourNum(sunrise), s = hourNum(sunset);
    if (!r || !s) return hour < 6 || hour >= 19;
    return hour < r || hour >= s;
  }

  /* ---------- 날짜 표기: 2026. 12. 30 (수) · 음 11. 22 (DATA.date/weekday/lunar → 매일 자동 갱신) ---------- */
  function dottedDate() {
    var parts = String(DATA.date || '').split('-');
    if (parts.length === 3) {
      var wd = DATA.weekday ? ' (' + DATA.weekday + ')' : '';
      return parts[0] + '. ' + parseInt(parts[1], 10) + '. ' + parseInt(parts[2], 10) + wd;
    }
    return DATA.dateLabel || '';
  }
  function dottedLunar() {
    var m = String(DATA.lunar || '').match(/^(음|양)\s*(\d+)\s*[\/\.]\s*(\d+)/);
    if (m) return m[1] + ' ' + parseInt(m[2], 10) + '. ' + parseInt(m[3], 10);
    return DATA.lunar || '';
  }

  /* ---------- 테마: 자동(폰 설정) · 다크 · 파스텔 (설정 시트 3분할 버튼) ---------- */
  var mq = app.mq = (window.matchMedia) ? window.matchMedia('(prefers-color-scheme: light)') : null;
  var THEME_LABEL = { auto: '자동', dark: '다크', pastel: '파스텔' };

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
    var segs = document.querySelectorAll('[data-theme-choice]');
    for (var i = 0; i < segs.length; i++) {
      var on = segs[i].getAttribute('data-theme-choice') === state.theme;
      if (on) segs[i].classList.add('is-on'); else segs[i].classList.remove('is-on');
      segs[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    var meta = $('metaTheme');
    if (meta) meta.setAttribute('content', res === 'pastel' ? '#dcecf9' : '#0a1a2e');
    /* 테마별 수채화 배너: 다크=달빛 밤바다 / 파스텔=노을 바다 (자동 모드는 시스템 변경 시 여기서 즉시 교체) */
    var banner = $('bannerImg');
    if (banner) {
      var bSrc = (res === 'pastel') ? 'assets/header_banner_pastel.webp' : 'assets/header_banner_dark.webp';
      if (banner.getAttribute('src') !== bSrc) banner.setAttribute('src', bSrc);
    }
  }
  function setTheme(mode) {
    state.theme = normTheme(mode);
    lsSet('tide_theme', state.theme);
    applyTheme();
  }
  function onSystemThemeChange() {
    if (state.theme === 'auto') applyTheme();
  }

  /* ---------- 즐겨찾기 (localStorage['tide_favs'] = JSON 배열) ---------- */
  function loadFavs() {
    var list = [];
    var raw = lsGet(app.FAV_KEY);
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
    lsSet(app.FAV_KEY, JSON.stringify(favIdList()));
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
      var list = app.tabList();
      if (!next && state.currentId === id && list.length) {
        state.currentId = list[0].id;
        ssSet('tide_last', state.currentId);
      }
    }
    app.renderHero();
    app.renderCards(getHarbor(state.currentId));
    app.renderOthers();
    app.renderTabs();
  }

  /* 내보내기 */
  app.$ = $;
  app.lsGet = lsGet; app.lsSet = lsSet; app.ssGet = ssGet; app.ssSet = ssSet;
  app.pad2 = pad2; app.E = E; app.getHarbor = getHarbor; app.mulText = mulText;
  app.kstNow = kstNow; app.toMin = toMin; app.hourNum = hourNum; app.isNightHour = isNightHour;
  app.dottedDate = dottedDate; app.dottedLunar = dottedLunar;
  app.normTheme = normTheme; app.applyTheme = applyTheme; app.setTheme = setTheme;
  app.onSystemThemeChange = onSystemThemeChange;
  app.loadFavs = loadFavs; app.favIdList = favIdList; app.saveFavs = saveFavs;
  app.favCount = favCount; app.toggleFav = toggleFav;
})();
