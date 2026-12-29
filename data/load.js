/* 전국 물때 · 날씨 — data/load.js
 * 해역별로 나눠진 meta.js · east/west/south/jeju.js 를 meta.order(기존 160곳 순서) 그대로
 * 합쳐 window.TIDE_DATA 하나로 노출한다. 앱 코드는 예전처럼 TIDE_DATA만 읽는다.
 */
(function () {
  'use strict';
  var meta = window.TIDE_META || {};
  var seas = window.TIDE_SEAS || {};
  var keys = ['동해', '서해', '남해', '제주'];
  var byId = {};
  var k, i;

  for (k = 0; k < keys.length; k++) {
    var arr = seas[keys[k]] || [];
    for (i = 0; i < arr.length; i++) {
      if (arr[i] && arr[i].id) byId[arr[i].id] = arr[i];
    }
  }

  var harbors = [];
  var used = {};
  var order = meta.order || [];
  for (i = 0; i < order.length; i++) {
    var h = byId[order[i]];
    if (h && !used[h.id]) { harbors.push(h); used[h.id] = true; }
  }
  /* order에 없는 항구가 새로 생기면 해역 순서대로 뒤에 붙인다 */
  for (k = 0; k < keys.length; k++) {
    var rest = seas[keys[k]] || [];
    for (i = 0; i < rest.length; i++) {
      if (rest[i] && rest[i].id && !used[rest[i].id]) {
        harbors.push(rest[i]);
        used[rest[i].id] = true;
      }
    }
  }

  window.TIDE_DATA = {
    date: meta.date,
    dateLabel: meta.dateLabel,
    weekday: meta.weekday,
    lunar: meta.lunar,
    updatedLabel: meta.updatedLabel,
    generatedAt: meta.generatedAt,
    sourceLabel: meta.sourceLabel,
    scoreRule: meta.scoreRule,
    atlas: meta.atlas,
    harbors: harbors
  };
  try {
    delete window.TIDE_META;
    delete window.TIDE_SEAS;
  } catch (e) {
    window.TIDE_META = undefined;
    window.TIDE_SEAS = undefined;
  }
})();
