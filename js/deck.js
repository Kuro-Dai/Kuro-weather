/* 전국 물때 · 날씨 — js/deck.js
 * 스와이프 덱: 현재 덱(해역 탭 전체 또는 검색 결과 고정)을 좌우 스와이프·‹ › 로 넘김 (양끝 순환)
 * 부드러운 감속: 드래그 최대 72px(손가락 이동의 55%) · 넘어갈 때 64px 슬라이드(바운스 0) · 카운터 반짝
 * 시간대별 해황(.hours-strip) · 주간 7일(.week-strip) 가로 스크롤과 덱 버튼/즐겨찾기/링크는 스와이프 제외
 */
(function () {
  'use strict';

  var app = window.TideApp = window.TideApp || {};
  var state = app.state;
  var $ = app.$;

  /* ---------- 스와이프 덱 내비게이션 바 (‹ · 전체 · 1 / 160 · ›) ---------- */
  function deckPos() {
    var deck = app.currentDeck();
    var idx = -1;
    for (var i = 0; i < deck.length; i++) {
      if (deck[i].id === state.currentId) { idx = i; break; }
    }
    return { deck: deck, idx: idx, len: deck.length };
  }

  function buildDeckNav() {
    var pos = deckPos();
    var E = app.E;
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
    info.appendChild(E('span', 'deck-label', app.deckLabelText()));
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
    app.ssSet('tide_last', state.currentId);
    state.animate = (dir > 0) ? 'next' : 'prev';
    app.renderHero();
    app.renderCards(app.getHarbor(state.currentId));
    return true;
  }

  /* ---------- 히어로 카드 좌우 스와이프 (터치 + PC 마우스 드래그) ----------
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
      swipe.axis = (Math.abs(dx) >= Math.abs(dy) * app.SWIPE_RATIO) ? 'x' : 'y';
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
    var willSwitch = (axis === 'x' && Math.abs(dx) >= app.SWIPE_MIN && Math.abs(dx) > Math.abs(dy) * app.SWIPE_RATIO);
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

  app.deckPos = deckPos;
  app.buildDeckNav = buildDeckNav;
  app.stepDeck = stepDeck;
  app.bindSwipe = bindSwipe;
})();
