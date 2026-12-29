/* 전국 물때 · 날씨 — js/hero.js
 * 히어로 카드 렌더링: 덱 내비 · 배지 · 물때 박스 · 출조 지수 · 물때 곡선 · 해황 타일
 * 대상어 도트 물고기 · 한줄 요약 · 시간대별 해황 · 주간 7일 (+ 준비중 항구 화면)
 */
(function () {
  'use strict';

  var app = window.TideApp = window.TideApp || {};
  var DATA = app.DATA, state = app.state;
  var $ = app.$, E = app.E;

  /* ---------- 히어로 카드 ---------- */
  function buildFavBtn(h) {
    var on = !!state.favs[h.id];
    var fav = E('button', 'fav' + (on ? ' is-on' : ''));
    fav.type = 'button';
    fav.textContent = on ? '★' : '☆';
    fav.setAttribute('aria-label', (on ? '즐겨찾기 해제: ' : '즐겨찾기 추가: ') + h.name);
    fav.setAttribute('aria-pressed', on ? 'true' : 'false');
    fav.addEventListener('click', function () { app.toggleFav(h.id); });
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
    var now = app.kstNow();
    var nowHour = Math.floor(now.minutes / 60);
    var isToday = (now.dateStr === DATA.date);
    for (var i = 0; i < hrs.length; i++) {
      var x = hrs[i];
      var hh = parseInt(x.h, 10) || 0;
      var night = app.isNightHour(hh, h.sunrise, h.sunset);
      var it = E('div', 'hr-item');
      if (isToday && ((nowHour >= hh && nowHour < hh + 3) || (hh === 21 && nowHour >= 21))) it.className += ' is-now';
      it.appendChild(E('span', 'hr-h', x.h + '시'));
      it.appendChild(E('span', 'hr-ico', app.emojiCode(x.code, night)));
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
      it.appendChild(E('span', 'dy-ico', app.emojiCode(d.code, false)));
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

  function renderHero() {
    var hero = $('hero');
    var h = app.getHarbor(state.currentId);
    if (!hero) return;
    hero.textContent = '';
    app.curveCtx = null;
    hero.appendChild(app.buildDeckNav());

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
      tideBox.appendChild(E('div', 'tide-mul', app.mulText(h.mul)));
      tideBox.appendChild(E('div', 'tide-cha', '조차 ' + h.cha + 'cm'));
      head.appendChild(tideBox);
      hero.appendChild(head);

      var sun = E('div', 'sun-row',
        '☀️ ' + h.sunrise + ' · 🌙 ' + h.sunset + ' · ' + app.weatherEmoji(h.weather) + ' ' + h.weather);
      hero.appendChild(sun);

      /* 출조 지수 배지 + 기준 한 줄 */
      hero.appendChild(buildScoreRow(h));
      if (DATA.scoreRule) hero.appendChild(E('div', 'score-rule', '기준: ' + DATA.scoreRule));

      /* 물때 곡선 + 극값 칩 */
      var curveWrap = E('div', 'curve-wrap');
      curveWrap.appendChild(app.buildCurveSvg(h));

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
        pill.appendChild(app.fishIcon(h.fish[f].icon, false));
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

  app.buildFavBtn = buildFavBtn;
  app.buildPendingHero = buildPendingHero;
  app.buildScoreRow = buildScoreRow;
  app.buildHoursSection = buildHoursSection;
  app.buildWeekSection = buildWeekSection;
  app.renderHero = renderHero;
})();
