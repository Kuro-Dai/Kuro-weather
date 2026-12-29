/* 전국 물때 · 날씨 — js/cards.js
 * 주의사항·추천 카드 · 하단 안내/빈 상태 · 해역 탭 · 항구 선택
 */
(function () {
  'use strict';

  var app = window.TideApp = window.TideApp || {};
  var DATA = app.DATA, state = app.state;
  var $ = app.$, E = app.E;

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

  /* ---------- 하단 안내 한 줄 · 빈 상태 안내 ---------- */
  var HINT_DEFAULT = '카드를 좌우로 넘기거나 검색해서 다른 항구를 보세요';

  function renderOthers() {
    var hint = $('hintLine');
    var searching = !!app.normQ(state.query);
    var list = searching ? app.matchList(app.normQ(state.query)) : app.currentDeck();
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

  /* ---------- 항구 선택 · 해역 탭 ---------- */
  function selectHarbor(id, doScroll) {
    if (state.currentId === id && !doScroll) {
      renderOthers();
      return;
    }
    state.currentId = id;
    app.ssSet('tide_last', id);
    state.animate = true;
    app.renderHero();
    renderCards(app.getHarbor(id));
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
    var n = app.favCount();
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
    app.clearSearchState();
    state.sea = sea;
    app.ssSet('tide_sea', sea);
    var list = app.tabList();
    var cur = app.getHarbor(state.currentId);
    var moved = false;
    if (sea === 'fav') {
      if (!state.favs[cur.id] && list.length) {
        state.currentId = list[0].id;
        app.ssSet('tide_last', state.currentId);
        moved = true;
        state.animate = true;
      }
    } else if (sea !== 'all' && cur.sea !== sea && list.length) {
      state.currentId = list[0].id;
      app.ssSet('tide_last', state.currentId);
      moved = true;
      state.animate = true;
    }
    renderTabs();
    app.renderHero();
    renderCards(app.getHarbor(state.currentId));
    renderOthers();
    if (moved) {
      try { window.scrollTo({ top: 0, behavior: 'smooth' }); }
      catch (e) { window.scrollTo(0, 0); }
    }
  }

  app.renderCards = renderCards;
  app.renderOthers = renderOthers;
  app.selectHarbor = selectHarbor;
  app.renderTabs = renderTabs;
  app.setSea = setSea;
})();
