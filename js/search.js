/* 전국 물때 · 날씨 — js/search.js
 * 초성 검색 · 해역 탭 덱 · 고정 검색 덱 · 실시간 검색 드롭다운(상위 20건)
 */
(function () {
  'use strict';

  var app = window.TideApp = window.TideApp || {};
  var DATA = app.DATA, state = app.state;
  var $ = app.$, E = app.E, mulText = app.mulText;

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
    var shown = list.slice(0, app.DROP_LIMIT);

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
    if (total > app.DROP_LIMIT) {
      drop.appendChild(E('div', 'sd-more', '총 ' + total + '건 중 상위 ' + app.DROP_LIMIT + '건 표시 — 검색어를 더 입력해 좁혀보세요'));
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
    app.selectHarbor(id, true);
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
      app.renderHero();
      app.renderCards(app.getHarbor(state.currentId));
    } else if (list.length === 1 && list[0].id !== state.currentId) {
      /* 검색 결과가 딱 한 곳이면 바로 그 항구를 보여줌 */
      state.currentId = list[0].id;
      app.ssSet('tide_last', state.currentId);
      state.animate = true;
      app.renderHero();
      app.renderCards(list[0]);
    }
    renderSearchDrop();
    app.renderOthers();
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
      app.ssSet('tide_last', state.currentId);
      state.animate = true;
      app.renderCards(app.getHarbor(state.currentId));
    }
    app.renderHero();
    app.renderOthers();
    var inp = $('searchInput');
    if (inp) { try { inp.focus(); } catch (e) {} }
  }

  app.matchList = matchList;
  app.normQ = normQ;
  app.tabList = tabList;
  app.currentDeck = currentDeck;
  app.deckLabelText = deckLabelText;
  app.closeDrop = closeDrop;
  app.renderSearchDrop = renderSearchDrop;
  app.pickSearchResult = pickSearchResult;
  app.onSearchInput = onSearchInput;
  app.onSearchKey = onSearchKey;
  app.clearSearchState = clearSearchState;
  app.clearSearch = clearSearch;
})();
