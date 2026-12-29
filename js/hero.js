/* 전국 물때 · 날씨 — js/hero.js
 * 히어로 카드 렌더링: 덱 내비 · 2컬럼 헤드(왼쪽 항구명·날짜·일출일몰 / 오른쪽 물때 박스) · 출조 지수 카드 · 물때 곡선 · 해황 타일
 * 대상어 도트 물고기 · 한줄 요약 · 시간대별 해황 · 주간 7일 (+ 준비중 항구 화면)
 */
(function () {
  'use strict';

  var app = window.TideApp = window.TideApp || {};
  var DATA = app.DATA, state = app.state;
  var $ = app.$, E = app.E;

  /* 한 줄 자동 맞춤: 문장 길이에 맞춰 자동으로 글자 크기를 줄여 한 줄에 표시 (최소 minFs, 넘치면 줄바꿈 안전장치) */
  function fitOneLine(el, maxFs, minFs) {
    if (!el || !el.clientWidth) return;
    var fs = maxFs;
    el.style.whiteSpace = 'nowrap';
    el.style.fontSize = fs + 'px';
    while (el.scrollWidth > el.clientWidth + 0.5 && fs > minFs) {
      fs = Math.round((fs - 0.25) * 100) / 100;
      el.style.fontSize = fs + 'px';
    }
    if (el.scrollWidth > el.clientWidth + 0.5) {
      el.style.whiteSpace = 'normal';
    }
  }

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

  /* 항구명 옆 2줄 메타(해역 / 물때식 · 기준 항구) — A안 */
  function buildHarborMeta(h) {
    var meta = E('div', 'harbor-meta');
    var seaTxt = h.sea || '';
    if (h.cho) seaTxt += (seaTxt ? ' / ' : '') + h.cho;
    if (seaTxt) meta.appendChild(E('span', 'hm-sea', seaTxt));
    if (h.ref) meta.appendChild(E('span', 'hm-ref', h.ref));
    return meta;
  }

  /* 항구명 + 옆 2줄 메타 + 별을 한 줄 가로 배치로 (좁으면 메타·별이 자연스럽게 아래 줄로 흐름) */
  function buildNameRow(h) {
    var nameRow = E('div', 'name-row');
    nameRow.appendChild(E('h2', 'harbor', h.name));
    var side = E('div', 'harbor-side');
    side.appendChild(buildHarborMeta(h));
    side.appendChild(buildFavBtn(h));
    nameRow.appendChild(side);
    return nameRow;
  }

  function buildPendingHero(h) {
    var frag = document.createDocumentFragment();
    var head = E('div', 'hero-head');
    var info = E('div', 'hero-info');

    info.appendChild(buildNameRow(h));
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

  function makeMiniSvg(kind) {
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('class', 'sc-ico sc-ico-' + kind);
    svg.setAttribute('aria-hidden', 'true');
    if (kind === 'wave') {
      var p1 = document.createElementNS(ns, 'path');
      p1.setAttribute('d', 'M2 10c2.2 0 2.8-2.5 5-2.5s2.8 2.5 5 2.5 2.8-2.5 5-2.5 2.8 2.5 5 2.5');
      p1.setAttribute('fill', 'none'); p1.setAttribute('stroke', '#5cc3ff');
      p1.setAttribute('stroke-width', '2.4'); p1.setAttribute('stroke-linecap', 'round');
      var p2 = document.createElementNS(ns, 'path');
      p2.setAttribute('d', 'M2 16.5c2.2 0 2.8-2.5 5-2.5s2.8 2.5 5 2.5 2.8-2.5 5-2.5 2.8 2.5 5 2.5');
      p2.setAttribute('fill', 'none'); p2.setAttribute('stroke', '#3899dc');
      p2.setAttribute('stroke-width', '2.4'); p2.setAttribute('stroke-linecap', 'round');
      svg.appendChild(p1); svg.appendChild(p2);
    } else if (kind === 'wind') {
      var w1 = document.createElementNS(ns, 'path');
      w1.setAttribute('d', 'M3 9h12.5a2.5 2.5 0 1 0-2.5-2.5');
      w1.setAttribute('fill', 'none'); w1.setAttribute('stroke', '#7ee0c6');
      w1.setAttribute('stroke-width', '2.3'); w1.setAttribute('stroke-linecap', 'round');
      var w2 = document.createElementNS(ns, 'path');
      w2.setAttribute('d', 'M3 14.5h15.5a2.5 2.5 0 1 1-2.5 2.5');
      w2.setAttribute('fill', 'none'); w2.setAttribute('stroke', '#4cc9b0');
      w2.setAttribute('stroke-width', '2.3'); w2.setAttribute('stroke-linecap', 'round');
      svg.appendChild(w1); svg.appendChild(w2);
    } else if (kind === 'temp') {
      var t1 = document.createElementNS(ns, 'path');
      t1.setAttribute('d', 'M14 14.76V5a2 2 0 0 0-4 0v9.76a4 4 0 1 0 4 0Z');
      t1.setAttribute('fill', 'rgba(255,120,130,.22)'); t1.setAttribute('stroke', '#ff7b86');
      t1.setAttribute('stroke-width', '2');
      var t2 = document.createElementNS(ns, 'circle');
      t2.setAttribute('cx', '12'); t2.setAttribute('cy', '17.5'); t2.setAttribute('r', '2');
      t2.setAttribute('fill', '#ff6472');
      var t3 = document.createElementNS(ns, 'line');
      t3.setAttribute('x1', '12'); t3.setAttribute('y1', '10'); t3.setAttribute('x2', '12'); t3.setAttribute('y2', '17');
      t3.setAttribute('stroke', '#ff6472'); t3.setAttribute('stroke-width', '2'); t3.setAttribute('stroke-linecap', 'round');
      svg.appendChild(t1); svg.appendChild(t2); svg.appendChild(t3);
    }
    return svg;
  }

  function buildScoreDetail(detailStr) {
    var wrap = E('div', 'score-detail');
    var parts = String(detailStr || '').split(/\s*·\s*/);
    for (var i = 0; i < parts.length; i++) {
      var seg = parts[i].trim();
      if (!seg) continue;
      if (i > 0) wrap.appendChild(E('span', 'sc-sep', '·'));
      var item = E('span', 'sc-item');
      if (seg.indexOf('파고') === 0) item.appendChild(makeMiniSvg('wave'));
      else if (seg.indexOf('바람') === 0) item.appendChild(makeMiniSvg('wind'));
      else if (seg.indexOf('최저') === 0 || seg.indexOf('기온') === 0) item.appendChild(makeMiniSvg('temp'));
      item.appendChild(E('span', 'sc-txt', seg));
      wrap.appendChild(item);
    }
    return wrap;
  }

  function buildScoreBadge(h) {
    var sc = h.score || {};
    var badge = E('div', 'score-badge sc-' + (sc.level || 'normal'));
    badge.appendChild(E('span', 'score-k', '출조 지수'));
    badge.appendChild(E('span', 'score-v', sc.label || '보통'));
    return badge;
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
      /* 헤더(v6 2컬럼): 왼쪽 컬럼 [항구명·옆 2줄 메타·☆ → 날짜 → 일출·일몰] · 오른쪽 물때 박스
       * → 물때 박스 높이 때문에 날짜가 아래로 밀리지 않고 항구명 바로 아래(5~6px)에 붙는다 */
      var head = E('div', 'hero-head');
      var left = E('div', 'hero-left');
      left.appendChild(buildNameRow(h));

      /* 항구명 바로 아래: 날짜·음력 */
      var heroDate = E('div', 'hero-date');
      heroDate.appendChild(E('span', 'hd-date', app.dottedDate()));
      var lunarTxt = app.dottedLunar();
      if (lunarTxt) {
        heroDate.appendChild(E('span', 'hd-sep', ' · '));
        heroDate.appendChild(E('span', 'hd-lunar', lunarTxt));
      }
      left.appendChild(heroDate);

      /* 일출·일몰만 (날씨는 오른쪽 물때 박스 아래 줄) — 가운데 점 제거 */
      var sunRow = E('div', 'sun-row');
      sunRow.appendChild(E('span', 'sun-item', '☀️ 일출: ' + h.sunrise));
      sunRow.appendChild(E('span', 'sun-item', '🌙 일몰: ' + h.sunset));
      left.appendChild(sunRow);
      head.appendChild(left);

      /* 물때 박스: 위 '14물'(크게) + 아래 [컬러 SVG 날씨 아이콘 + 구름 많음](작게) — 조차 수치는 곡선 카드 한 줄로 이동 */
      var tideBox = E('div', 'tide-box');
      tideBox.appendChild(E('div', 'tide-mul', app.mulText(h.mul)));
      var tideWx = E('div', 'tide-wx');
      tideWx.appendChild(app.weatherIconSvg(h.weather));
      tideWx.appendChild(E('span', 'tide-wx-txt', h.weather));
      tideBox.appendChild(tideWx);
      head.appendChild(tideBox);
      hero.appendChild(head);

      /* 출조 지수: 왼쪽 [아이콘 상세 + 은은한 기준 2줄] · 오른쪽 14물형 2줄 카드(위 14물 박스 아래 수직 정렬) */
      var scoreBox = E('div', 'score-box');
      var scoreRight = E('div', 'score-right');
      var sc = h.score || {};
      if (sc.detail) scoreRight.appendChild(buildScoreDetail(sc.detail));
      if (DATA.scoreRule) {
        var ruleEl = E('div', 'score-rule');
        var ruleParts = String(DATA.scoreRule).split(' / ');
        for (var ri = 0; ri < ruleParts.length; ri++) {
          var seg = ruleParts[ri], eq = seg.lastIndexOf('='), line;
          if (eq >= 0) {
            var segBody = seg.slice(0, eq).trim().replace(/\s*·\s*/g, ' · ').replace(/℃/g, '°C');
            line = seg.slice(eq + 1).trim() + ': ' + segBody;
          } else {
            line = seg.trim();
          }
          ruleEl.appendChild(E('span', 'rule-v', line));
        }
        scoreRight.appendChild(ruleEl);
      }
      scoreBox.appendChild(scoreRight);
      scoreBox.appendChild(buildScoreBadge(h));
      hero.appendChild(scoreBox);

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
      /* 극값 칩 바로 아래 조차 요약 한 줄: 최대 조차 + 연속 극값 평균 변화 */
      curveWrap.appendChild(app.buildTideRangeRow(h));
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

      /* 겨울 대상어 도트 물고기 pill 3개 — pill 안에는 어종 이름만 (금지체장 숫자 제거) */
      var fishRow = E('div', 'fish-row');
      var sizeParts = [];
      for (var f = 0; f < h.fish.length; f++) {
        var pill = E('div', 'fish-pill');
        pill.appendChild(app.fishIcon(h.fish[f].icon, false));
        /* 표시에서만 금지체장 숫자(23+, 15+ 등) 제거 → 어종 이름만 깔끔하게 (원본 data 는 유지) */
        var rawFish = String(h.fish[f].label || '');
        var fishLabel = rawFish.replace(/\s*\d+\+\s*/g, ' ').trim();
        pill.appendChild(E('span', 'fish-txt', fishLabel));
        fishRow.appendChild(pill);
        var sm = rawFish.match(/(\d+)\+/);
        if (sm) sizeParts.push(fishLabel + ' ' + sm[1] + 'cm');
      }
      hero.appendChild(fishRow);
      /* pill 줄 바로 아래: 금지체장이 있는 어종만 모은 작은 경고 카드 한 줄 (왼쪽 정렬 + 자동 축소) */
      if (sizeParts.length) {
        var szNote = E('div', 'fish-size-note');
        szNote.appendChild(E('span', 'fsn-label', '🚫 금지체장 - '));
        szNote.appendChild(document.createTextNode(sizeParts.join(' · ') + ' 이하 방생 '));
        szNote.appendChild(E('span', 'fsn-sub', '(법정 최소 포획 크기를 지킵시다)'));
        hero.appendChild(szNote);
        fitOneLine(szNote, 10.5, 7.0);
        if (document.fonts && document.fonts.ready) {
          document.fonts.ready.then(function () { if (szNote.isConnected) fitOneLine(szNote, 10.5, 7.0); });
        }
      }

      /* 한줄 요약 - 내용 (길이에 맞춰 자동 축소 → 항상 1줄 유지) */
      var sum = E('div', 'summary');
      sum.appendChild(E('span', 'sum-k', '한줄 요약'));
      sum.appendChild(document.createTextNode(' - ' + h.summary));
      hero.appendChild(sum);
      fitOneLine(sum, 11.5, 8.5);
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () { if (sum.isConnected) fitOneLine(sum, 11.5, 8.5); });
      }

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
  app.buildScoreBadge = buildScoreBadge;
  app.buildScoreDetail = buildScoreDetail;
  app.buildHoursSection = buildHoursSection;
  app.buildWeekSection = buildWeekSection;
  app.renderHero = renderHero;
})();
