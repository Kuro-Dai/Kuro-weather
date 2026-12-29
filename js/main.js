/* 전국 물때 · 날씨 — js/main.js
 * 시작(init) · 테마 버튼/해역 탭/검색 이벤트 연결 · 현재 시각 마커 60초 갱신(tick)
 */
(function () {
  'use strict';

  var app = window.TideApp = window.TideApp || {};
  var DATA = app.DATA, state = app.state;
  var $ = app.$;

  /* ---------- 현재 시각 마커 갱신 (60초마다, setTimeout 재귀) ---------- */
  function tick() {
    if (app.curveCtx && app.curveCtx.sync) {
      try { app.curveCtx.sync(); } catch (e) {}
    }
    window.setTimeout(tick, 60000);
  }

  /* ---------- 날짜 캡슐 표기: 2026. 12. 30 (수) · 음 11. 22 ---------- */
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

  /* ---------- 시작 ---------- */
  function init() {
    /* 날짜 캡슐 (도트 폰트 Galmuri11 — CSS) */
    var dTxt = $('dateTxt');
    var lTxt = $('lunarTxt');
    if (dTxt) dTxt.textContent = dottedDate();
    if (lTxt) lTxt.textContent = dottedLunar();

    /* 하단 출처 */
    var foot = $('footNote');
    if (foot) {
      foot.textContent = (DATA.sourceLabel || '국립해양조사원 · 기상청 기준') + ' · ' + (DATA.updatedLabel || '');
    }

    /* 테마 */
    state.theme = app.normTheme(app.lsGet('tide_theme'));
    app.applyTheme();
    if (app.mq) {
      if (app.mq.addEventListener) app.mq.addEventListener('change', app.onSystemThemeChange);
      else if (app.mq.addListener) app.mq.addListener(app.onSystemThemeChange);
    }

    /* 설정 바텀시트 (톱니 버튼 · 딤 · × · Esc 닫기 · 화면 모드 3분할) */
    var sheetRoot = $('sheetRoot');
    var settingsBtn = $('settingsBtn');
    var sheetClose = $('sheetClose');
    var sheetDim = $('sheetDim');
    var sheetInfo = $('sheetInfo');
    if (sheetInfo) sheetInfo.textContent = '현재 ' + DATA.harbors.length + '개 항구 · 섬 | 조석 국립해양조사원 · 기상 Open-Meteo';

    function openSheet() {
      if (!sheetRoot) return;
      sheetRoot.classList.add('is-open');
      sheetRoot.setAttribute('aria-hidden', 'false');
      document.body.classList.add('sheet-open');
      if (settingsBtn) settingsBtn.setAttribute('aria-expanded', 'true');
      if (sheetClose) sheetClose.focus();
    }
    function closeSheet() {
      if (!sheetRoot || !sheetRoot.classList.contains('is-open')) return;
      if (settingsBtn) { settingsBtn.setAttribute('aria-expanded', 'false'); settingsBtn.focus(); }
      sheetRoot.classList.remove('is-open');
      document.body.classList.remove('sheet-open');
      sheetRoot.setAttribute('aria-hidden', 'true');
    }
    if (settingsBtn) settingsBtn.addEventListener('click', function () {
      if (sheetRoot && sheetRoot.classList.contains('is-open')) closeSheet(); else openSheet();
    });
    if (sheetClose) sheetClose.addEventListener('click', closeSheet);
    if (sheetDim) sheetDim.addEventListener('click', closeSheet);
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' || ev.key === 'Esc') closeSheet();
    });
    var themeChoices = document.querySelectorAll('[data-theme-choice]');
    for (var tc = 0; tc < themeChoices.length; tc++) {
      themeChoices[tc].addEventListener('click', function () {
        app.setTheme(this.getAttribute('data-theme-choice'));
      });
    }

    /* 즐겨찾기 · 마지막 선택 · 해역 */
    app.loadFavs();
    var last = app.ssGet('tide_last');
    if (last) {
      for (var i = 0; i < DATA.harbors.length; i++) {
        if (DATA.harbors[i].id === last) { state.currentId = last; break; }
      }
    }
    var sea = app.ssGet('tide_sea');
    if (sea === 'all' || sea === '동해' || sea === '서해' || sea === '남해' || sea === '제주' || sea === 'fav') state.sea = sea;
    /* 저장된 마지막 항구가 현재 덱 밖이면 덱 첫 항구로 맞춤 */
    var initDeck = app.currentDeck();
    var inDeck = false;
    for (var d = 0; d < initDeck.length; d++) if (initDeck[d].id === state.currentId) { inDeck = true; break; }
    if (!inDeck && initDeck.length) state.currentId = initDeck[0].id;

    /* 스와이프 덱 */
    app.bindSwipe();

    /* 해역 탭 */
    var tabs = $('seaTabs');
    if (tabs) {
      tabs.addEventListener('click', function (ev) {
        var t = ev.target;
        while (t && t !== tabs && !t.classList.contains('tab')) t = t.parentNode;
        if (!t || t === tabs) return;
        app.setSea(t.getAttribute('data-sea'));
      });
    }
    app.renderTabs();

    /* 검색 */
    var inp = $('searchInput');
    if (inp) {
      inp.addEventListener('input', app.onSearchInput);
      inp.addEventListener('keydown', app.onSearchKey);
      inp.addEventListener('focus', function () { if (state.query.replace(/\s+/g, '')) app.renderSearchDrop(); });
    }
    var clearBtn = $('searchClear');
    if (clearBtn) clearBtn.addEventListener('click', app.clearSearch);

    /* 바깥 터치 시 드롭다운 닫기 */
    document.addEventListener('click', function (ev) {
      var wrap = $('searchWrap');
      if (wrap && !wrap.contains(ev.target)) app.closeDrop();
    });

    /* 첫 렌더 */
    app.renderHero();
    app.renderCards(app.getHarbor(state.currentId));
    app.renderOthers();

    window.setTimeout(tick, 60000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
